package reconcilers

import (
	"context"
	"crypto/sha256"
	"encoding/hex"
	"errors"
	"fmt"
	"sync"
	"time"

	runtimev1 "github.com/staticlabs/statsparrot/proto/gen/statsparrot/runtime/v1"
	"github.com/staticlabs/statsparrot/runtime"
	"github.com/staticlabs/statsparrot/runtime/metricsview/executor"
	"github.com/staticlabs/statsparrot/runtime/pkg/observability"
	"go.uber.org/zap"
	"google.golang.org/protobuf/proto"
	"google.golang.org/protobuf/types/known/timestamppb"
)

func init() {
	runtime.RegisterReconcilerInitializer(runtime.ResourceKindMetricsView, newMetricsViewReconciler)
}

type MetricsViewReconciler struct {
	C               *runtime.Controller
	validationMu    sync.Mutex
	validationCache map[string]metricsViewValidationCacheEntry
}

// metricsViewValidationCacheTTL bounds how long an unchanged metrics view is
// trusted without revalidating it. Validation is cheap for most connectors but
// expensive for Athena, where every EXPLAIN, LIMIT 0 and information_schema
// lookup turns into S3 requests.
const metricsViewValidationCacheTTL = 6 * time.Hour

type metricsViewValidationCacheEntry struct {
	key         string
	validatedAt time.Time
}

func newMetricsViewReconciler(ctx context.Context, c *runtime.Controller) (runtime.Reconciler, error) {
	return &MetricsViewReconciler{
		C:               c,
		validationCache: make(map[string]metricsViewValidationCacheEntry),
	}, nil
}

func metricsViewSpecHash(spec *runtimev1.MetricsViewSpec) (string, error) {
	data, err := proto.MarshalOptions{Deterministic: true}.Marshal(spec)
	if err != nil {
		return "", err
	}
	sum := sha256.Sum256(data)
	return hex.EncodeToString(sum[:]), nil
}

func (r *MetricsViewReconciler) validationCacheGet(name, key string) bool {
	r.validationMu.Lock()
	defer r.validationMu.Unlock()

	entry, ok := r.validationCache[name]
	return ok &&
		entry.key == key &&
		time.Since(entry.validatedAt) < metricsViewValidationCacheTTL
}

func (r *MetricsViewReconciler) validationCacheSet(name, key string) {
	r.validationMu.Lock()
	defer r.validationMu.Unlock()

	r.validationCache[name] = metricsViewValidationCacheEntry{
		key:         key,
		validatedAt: time.Now(),
	}
}

func (r *MetricsViewReconciler) validationCacheDelete(name string) {
	r.validationMu.Lock()
	defer r.validationMu.Unlock()

	delete(r.validationCache, name)
}

func (r *MetricsViewReconciler) Close(ctx context.Context) error {
	return nil
}

func (r *MetricsViewReconciler) AssignSpec(from, to *runtimev1.Resource) error {
	a := from.GetMetricsView()
	b := to.GetMetricsView()
	if a == nil || b == nil {
		return fmt.Errorf("cannot assign spec from %T to %T", from.Resource, to.Resource)
	}
	b.Spec = a.Spec
	return nil
}

func (r *MetricsViewReconciler) AssignState(from, to *runtimev1.Resource) error {
	a := from.GetMetricsView()
	b := to.GetMetricsView()
	if a == nil || b == nil {
		return fmt.Errorf("cannot assign state from %T to %T", from.Resource, to.Resource)
	}
	b.State = a.State
	return nil
}

func (r *MetricsViewReconciler) ResetState(res *runtimev1.Resource) error {
	res.GetMetricsView().State = &runtimev1.MetricsViewState{}
	return nil
}

func (r *MetricsViewReconciler) Reconcile(ctx context.Context, n *runtimev1.ResourceName) runtime.ReconcileResult {
	self, err := r.C.Get(ctx, n, true)
	if err != nil {
		return runtime.ReconcileResult{Err: err}
	}
	mv := self.GetMetricsView()
	if mv == nil {
		return runtime.ReconcileResult{Err: errors.New("not a metrics view")}
	}

	// Exit early for deletion
	if self.Meta.DeletedOn != nil {
		return runtime.ReconcileResult{}
	}

	// Hash the spec before validation normalizes it in place, so an unchanged
	// file keeps the same key across reconciles.
	specHash, err := metricsViewSpecHash(mv.Spec)
	if err != nil {
		return runtime.ReconcileResult{Err: fmt.Errorf("failed to hash metrics view spec: %w", err)}
	}

	// Get instance config
	cfg, err := r.C.Runtime.InstanceConfig(ctx, r.C.InstanceID)
	if err != nil {
		return runtime.ReconcileResult{Err: err}
	}

	// If the spec references a model, try resolving it to a table before validating it.
	// For backwards compatibility, the model may actually be a source or external table.
	// So if a model is not found, we optimistically use the model name as the table and proceed to validation
	var dataRefreshedOn *timestamppb.Timestamp
	if mv.Spec.Model != "" {
		res, err := r.C.Get(ctx, &runtimev1.ResourceName{Name: mv.Spec.Model, Kind: runtime.ResourceKindModel}, false)
		if err == nil && res.GetModel().State.ResultTable != "" {
			mv.Spec.Table = res.GetModel().State.ResultTable
			mv.Spec.Connector = res.GetModel().State.ResultConnector
			dataRefreshedOn = res.GetModel().State.RefreshedOn
		} else {
			mv.Spec.Table = mv.Spec.Model
		}
	}

	// Resolve rollup model names to table names (same pattern as main model resolution above)
	for _, rollup := range mv.Spec.Rollups {
		if rollup.Model != "" {
			res, err := r.C.Get(ctx, &runtimev1.ResourceName{Name: rollup.Model, Kind: runtime.ResourceKindModel}, false)
			if err == nil && res.GetModel().State.ResultTable != "" {
				rollup.Table = res.GetModel().State.ResultTable
			} else {
				rollup.Table = rollup.Model
			}
		}
	}

	refsForHasInternalRefCheck := self.Meta.Refs
	parentModel := ""
	parentTable := ""
	if mv.Spec.Parent != "" {
		parent, err := r.C.Get(ctx, &runtimev1.ResourceName{
			Name: mv.Spec.Parent,
			Kind: runtime.ResourceKindMetricsView,
		}, false)
		if err != nil {
			return runtime.ReconcileResult{Err: fmt.Errorf("failed to get parent metrics view %q: %w", mv.Spec.Parent, err)}
		}
		refsForHasInternalRefCheck = parent.Meta.Refs
		if parent.GetMetricsView().State.ValidSpec == nil {
			return runtime.ReconcileResult{Err: fmt.Errorf("parent metrics view %q deos not have a valid state", parent.Meta.Name.Name)}
		}
		parentModel = parent.GetMetricsView().State.ValidSpec.Model
		parentTable = parent.GetMetricsView().State.ValidSpec.Table
		if dataRefreshedOn == nil {
			dataRefreshedOn = parent.GetMetricsView().State.DataRefreshedOn
		}
	}

	// Find out if the metrics view has a ref to a source or model in the same project.
	hasInternalRef := false
	for _, ref := range refsForHasInternalRefCheck {
		// Check that the name matches the metrics view's table. This is to avoid false positive for annotation's model.
		if (ref.Name == mv.Spec.Table || ref.Name == mv.Spec.Model || ref.Name == parentTable || ref.Name == parentModel) &&
			(ref.Kind == runtime.ResourceKindSource || ref.Kind == runtime.ResourceKindModel) {
			hasInternalRef = true
		}
	}

	// NOTE: Not checking refs for errors since they may still be valid even if they have errors. Instead, we just validate the metrics view against the table name.

	// Validation is cheap for most connectors, but Athena turns every EXPLAIN,
	// LIMIT 0 and information_schema lookup into S3 requests. The controller can
	// re-reconcile unchanged metrics views periodically, so reuse a successful
	// validation while the spec, resolved model data and connector shape are
	// unchanged. Derived metrics views depend on their parent's state, which is
	// not in this key, so they always validate.
	cacheKey := specHash
	if dataRefreshedOn != nil {
		cacheKey += "|" + dataRefreshedOn.AsTime().UTC().Format(time.RFC3339Nano)
	}
	if hasInternalRef {
		cacheKey += "|internal"
	}
	if mv.Spec.Parent == "" && mv.State.ValidSpec != nil && r.validationCacheGet(n.Name, cacheKey) {
		r.C.Logger.Debug(
			"Skipping unchanged metrics view validation",
			zap.String("name", n.Name),
			observability.ZapCtx(ctx),
		)
		return runtime.ReconcileResult{}
	}
	// A cache miss means the spec, data or TTL changed. Drop the old entry so a
	// failed validation cannot later match an obsolete successful result.
	r.validationCacheDelete(n.Name)

	// Validate the metrics view and update ValidSpec
	e, err := executor.New(ctx, r.C.Runtime, r.C.InstanceID, mv.Spec, !hasInternalRef, runtime.ResolvedSecurityOpen, 0, nil)
	if err != nil {
		return runtime.ReconcileResult{Err: fmt.Errorf("failed to create metrics view executor: %w", err)}
	}
	defer e.Close()

	validateResult, validateErr := e.ValidateAndNormalizeMetricsView(ctx)
	if validateErr == nil {
		validateErr = validateResult.Error()
	}
	if ctx.Err() != nil { // May not be handled in all validation implementations
		return runtime.ReconcileResult{Err: ctx.Err()}
	}
	if validateErr != nil {
		// When not staging changes, clear the previously valid spec.
		// Otherwise, we keep serving the previously valid spec.
		if !cfg.StageChanges {
			mv.State.ValidSpec = nil
			mv.State.Streaming = false
			mv.State.DataRefreshedOn = nil
			err = r.C.UpdateState(ctx, self.Meta.Name, self)
			if err != nil {
				return runtime.ReconcileResult{Err: err}
			}
		}

		// Return the validation error
		return runtime.ReconcileResult{Err: validateErr}
	}

	// Capture the spec, which we now know to be valid.
	mv.State.ValidSpec = mv.Spec
	// If there's no internal ref, we assume the metrics view is based on an externally managed table and set the streaming state to true.
	mv.State.Streaming = !hasInternalRef
	// We copy the underlying model's refreshed_on timestamp to the metrics view state since dashboard users may not have access to the underlying model resource.
	mv.State.DataRefreshedOn = dataRefreshedOn
	// Update the state. Even if the validation result is unchanged, we always update the state to ensure the state version is incremented.
	err = r.C.UpdateState(ctx, self.Meta.Name, self)
	if err != nil {
		return runtime.ReconcileResult{Err: err}
	}
	r.validationCacheSet(n.Name, cacheKey)

	return runtime.ReconcileResult{}
}

func (r *MetricsViewReconciler) ResolveTransitiveAccess(ctx context.Context, claims *runtime.SecurityClaims, res *runtimev1.Resource) ([]*runtimev1.SecurityRule, error) {
	if res.GetMetricsView() == nil {
		return nil, fmt.Errorf("not a metrics view resource")
	}
	return []*runtimev1.SecurityRule{{Rule: runtime.SelfAllowRuleAccess(res)}}, nil
}
