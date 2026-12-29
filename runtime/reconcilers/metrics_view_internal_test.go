package reconcilers

import (
	"testing"
	"time"

	runtimev1 "github.com/staticlabs/statsparrot/proto/gen/statsparrot/runtime/v1"
	"github.com/stretchr/testify/require"
)

func TestMetricsViewSpecHashIsStableAndChanges(t *testing.T) {
	spec := &runtimev1.MetricsViewSpec{Table: "events", DisplayName: "Events"}

	first, err := metricsViewSpecHash(spec)
	require.NoError(t, err)
	second, err := metricsViewSpecHash(spec)
	require.NoError(t, err)
	require.Equal(t, first, second)

	spec.DisplayName = "Renamed"
	third, err := metricsViewSpecHash(spec)
	require.NoError(t, err)
	require.NotEqual(t, first, third)
}

func TestMetricsViewValidationCache(t *testing.T) {
	r := &MetricsViewReconciler{
		validationCache: make(map[string]metricsViewValidationCacheEntry),
	}

	r.validationCacheSet("events", "key-1")
	require.True(t, r.validationCacheGet("events", "key-1"))
	require.False(t, r.validationCacheGet("events", "key-2"))
	require.False(t, r.validationCacheGet("other", "key-1"))

	r.validationCache["events"] = metricsViewValidationCacheEntry{
		key:         "key-1",
		validatedAt: time.Now().Add(-metricsViewValidationCacheTTL - time.Second),
	}
	require.False(t, r.validationCacheGet("events", "key-1"))

	r.validationCacheDelete("events")
	require.False(t, r.validationCacheGet("events", "key-1"))
}
