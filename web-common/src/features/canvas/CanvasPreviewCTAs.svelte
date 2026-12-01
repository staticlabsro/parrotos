<script lang="ts">
  import { useCanvas } from "@statsparrot/web-common/features/canvas/selector";
  import { useRuntimeClient } from "../../runtime-client/v2";
  import { featureFlags } from "../feature-flags";
  import ViewAsButton from "../dashboards/granular-access-policies/ViewAsButton.svelte";
  import {
    useDashboardPolicyCheck,
    useParrotYamlPolicyCheck,
  } from "../dashboards/granular-access-policies/useSecurityPolicyCheck";
  import CanvasEditButton from "@statsparrot/web-common/features/canvas/CanvasEditButton.svelte";

  const client = useRuntimeClient();

  export let canvasName: string;

  $: canvasQuery = useCanvas(client, canvasName);
  $: canvasFilePath = $canvasQuery.data?.filePath ?? "";

  $: canvasPolicyCheck = useDashboardPolicyCheck(client, canvasFilePath);
  $: statsparrotYamlPolicyCheck = useParrotYamlPolicyCheck(client);

  // Check if any metrics view referenced by this canvas has security rules
  $: referencedMetricsViewsHavePolicy = Object.values(
    $canvasQuery.data?.metricsViews ?? {},
  ).some((mv) => (mv?.state?.validSpec?.securityRules?.length ?? 0) > 0);

  $: hasSecurityPolicy =
    $canvasPolicyCheck.data ||
    $statsparrotYamlPolicyCheck.data ||
    referencedMetricsViewsHavePolicy;

  const { readOnly } = featureFlags;

  $: hasAnyContent = hasSecurityPolicy || !$readOnly;
</script>

{#if hasAnyContent}
  <div class="flex gap-2 flex-shrink-0 ml-auto">
    {#if hasSecurityPolicy}
      <ViewAsButton />
    {/if}
    {#if !$readOnly}
      <CanvasEditButton {canvasName} />
    {/if}
  </div>
{/if}
