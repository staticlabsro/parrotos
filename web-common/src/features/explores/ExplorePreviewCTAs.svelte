<script lang="ts">
  import GlobalDimensionSearch from "@statsparrot/web-common/features/dashboards/dimension-search/GlobalDimensionSearch.svelte";
  import { useExplore } from "@statsparrot/web-common/features/explores/selectors";
  import { useRuntimeClient } from "../../runtime-client/v2";
  import ViewAsButton from "../dashboards/granular-access-policies/ViewAsButton.svelte";
  import {
    useDashboardPolicyCheck,
    useParrotYamlPolicyCheck,
  } from "../dashboards/granular-access-policies/useSecurityPolicyCheck";
  import StateManagersProvider from "../dashboards/state-managers/StateManagersProvider.svelte";
  import { featureFlags } from "../feature-flags";
  import ExploreEditDropdown from "./ExploreEditDropdown.svelte";

  export let exploreName: string;

  const runtimeClient = useRuntimeClient();

  $: exploreQuery = useExplore(runtimeClient, exploreName);
  $: exploreFilePath = $exploreQuery.data?.explore?.meta?.filePaths?.[0] ?? "";
  $: metricsViewFilePath =
    $exploreQuery.data?.metricsView?.meta?.filePaths?.[0] ?? "";
  $: metricsViewName = $exploreQuery.data?.metricsView?.meta?.name?.name ?? "";

  $: explorePolicyCheck = useDashboardPolicyCheck(
    runtimeClient,
    exploreFilePath,
  );
  $: metricsPolicyCheck = useDashboardPolicyCheck(
    runtimeClient,
    metricsViewFilePath,
  );
  $: statsparrotYamlPolicyCheck = useParrotYamlPolicyCheck(runtimeClient);

  const { readOnly } = featureFlags;
</script>

<div class="flex gap-2 flex-shrink-0 ml-auto">
  {#if $explorePolicyCheck.data || $metricsPolicyCheck.data || $statsparrotYamlPolicyCheck.data}
    <ViewAsButton />
  {/if}
  <StateManagersProvider {metricsViewName} {exploreName} let:ready>
    {#if ready}
      <GlobalDimensionSearch />
    {/if}
  </StateManagersProvider>
  {#if !$readOnly}
    <ExploreEditDropdown {exploreName} />
  {/if}
</div>
