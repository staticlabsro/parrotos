<script lang="ts">
  import { page } from "$app/stores";
  import CanvasBookmarks from "web-admin/src/features/bookmarks/CanvasBookmarks.svelte";
  import ExploreBookmarks from "web-admin/src/features/bookmarks/ExploreBookmarks.svelte";
  import { extractBranchFromPath } from "web-admin/src/features/branches/branch-utils";
  import ShareDashboardPopover from "web-admin/src/features/dashboards/share/ShareDashboardPopover.svelte";
  import Breadcrumbs from "web-common/src/components/navigation/breadcrumbs/Breadcrumbs.svelte";
  import type {
    BreadcrumbItemDropdownProps,
    PathOption,
  } from "web-common/src/components/navigation/breadcrumbs/types";
  import { ResourceKind } from "web-common/src/features/entity-management/resource-selectors";
  import { useCanvas } from "web-common/src/features/canvas/selector";
  import GlobalDimensionSearch from "web-common/src/features/dashboards/dimension-search/GlobalDimensionSearch.svelte";
  import StateManagersProvider from "web-common/src/features/dashboards/state-managers/StateManagersProvider.svelte";
  import { useExplore } from "web-common/src/features/explores/selectors";
  import { featureFlags } from "web-common/src/features/feature-flags";
  import Header from "web-common/src/layout/header/Header.svelte";
  import HeaderLogo from "web-common/src/layout/header/HeaderLogo.svelte";
  import { useRuntimeClient } from "web-common/src/runtime-client/v2";
  import type { V1ProjectPermissions } from "../../../client";
  import CreateAlert from "../../alerts/CreateAlert.svelte";
  import { createAdminServiceGetCurrentUser } from "../../../client";
  import ProjectTopbarActions from "../../shell/ProjectTopbarActions.svelte";
  import { useAlerts } from "../../alerts/selectors";
  import { useDashboards } from "../../dashboards/listing/selectors";
  import LastRefreshedDate from "../../dashboards/listing/LastRefreshedDate.svelte";
  import {
    useBreadcrumbOrgPaths,
    useBreadcrumbProjectPaths,
  } from "../../navigation/breadcrumb-selectors";
  import {
    isCanvasDashboardPage,
    isEditDashboardPreviewPage,
    isMetricsExplorerPage,
    isPersonalFilePage,
    isProjectPage,
    isPublicURLPage,
  } from "../../navigation/nav-utils";

  import PageTitle from "../../public-urls/PageTitle.svelte";
  import { useReports } from "../../scheduled-reports/selectors";
  import SharePersonalFile from "web-admin/src/features/personal-files/SharePersonalFile.svelte";
  import VisualizationsBreadcrumbDropdown from "./VisualizationsBreadcrumbDropdown.svelte";

  export let organization: string;
  export let project: string;
  export let projectPermissions: V1ProjectPermissions;
  export let manageOrgAdmins: boolean;
  export let manageOrgMembers: boolean;
  export let readProjects: boolean;
  export let primaryBranch: string | undefined = undefined;
  export let planDisplayName: string | undefined;
  export let organizationLogoUrl: string | undefined;
  export let editContext: boolean = false;
  // "classic" is the standalone header with logo and breadcrumbs, used by the
  // project viewer (public URLs and launched projects). "shell" is the same
  // controls inside the app shell, used by the edit workspace.
  export let chrome: "classic" | "shell" = "classic";

  const user = createAdminServiceGetCurrentUser();
  const runtimeClient = useRuntimeClient();
  const {
    alerts: alertsFlag,
    dimensionSearch,
    stickyDashboardState,
  } = featureFlags;

  $: ({
    params: { dashboard, alert, report, name },
  } = $page);

  $: onAlertPage = !!alert;
  $: onReportPage = !!report;
  $: onProjectPage = isProjectPage($page);
  $: onMetricsExplorerPage = isMetricsExplorerPage($page);
  $: onCanvasDashboardPage = isCanvasDashboardPage($page);
  $: onPersonalFilePage = isPersonalFilePage($page);
  $: onAgentPage = !!$page.route.id?.includes("/-/ai");
  $: onPublicURLPage = isPublicURLPage($page);

  $: onEditDashboardPreview = isEditDashboardPreviewPage($page);

  $: activeBranch = extractBranchFromPath($page.url.pathname);

  $: loggedIn = !!$user.data?.user;
  $: statsparrotLogoHref = !loggedIn ? "https://www.statsparrot.com" : "/";

  $: orgPathsQuery = useBreadcrumbOrgPaths(
    loggedIn,
    organization,
    planDisplayName,
  );
  $: projectPathsQuery = useBreadcrumbProjectPaths(organization, readProjects);
  $: visualizationsQuery = useDashboards(runtimeClient);
  $: alertsQuery = useAlerts(runtimeClient, onAlertPage);
  $: reportsQuery = useReports(runtimeClient, onReportPage);

  $: visualizations = $visualizationsQuery.data ?? [];
  $: alerts = $alertsQuery.data?.resources ?? [];
  $: reports = $reportsQuery.data?.resources ?? [];

  $: visualizationPaths = {
    options: [...visualizations]
      .sort((a, b) => {
        const aIsCanvas = !!a?.canvas;
        const bIsCanvas = !!b?.canvas;
        if (aIsCanvas !== bIsCanvas) return aIsCanvas ? -1 : 1;
        const aName = a.meta.name.name;
        const bName = b.meta.name.name;
        return aName.localeCompare(bName);
      })
      .reduce((map, resource) => {
        const name = resource.meta.name.name;
        const isMetricsExplorer = !!resource?.explore;
        return map.set(name.toLowerCase(), {
          label:
            (isMetricsExplorer
              ? resource?.explore?.spec?.displayName
              : resource?.canvas?.spec?.displayName) || name,
          section: isMetricsExplorer ? "explore" : "canvas",
          resourceKind: isMetricsExplorer
            ? ResourceKind.Explore
            : ResourceKind.Canvas,
        });
      }, new Map<string, PathOption>()),
    carryOverSearchParams: $stickyDashboardState,
    content: visualizationsDropdown,
  };

  $: alertPaths = {
    options: alerts.reduce((map, alert) => {
      const name = alert.meta.name.name;
      return map.set(name.toLowerCase(), {
        label: alert.alert.spec.displayName || name,
        section: "-/alerts",
      });
    }, new Map<string, PathOption>()),
  };

  $: reportPaths = {
    options: reports.reduce((map, report) => {
      const name = report.meta.name.name;
      return map.set(name.toLowerCase(), {
        label: report.report.spec.displayName || name,
        section: "-/reports",
      });
    }, new Map<string, PathOption>()),
  };

  $: pathParts = [
    { options: $orgPathsQuery.data ?? new Map() },
    { options: $projectPathsQuery.data ?? new Map() },
    visualizationPaths,
    report ? reportPaths : alert ? alertPaths : null,
  ];

  $: exploreQuery = useExplore(runtimeClient, dashboard, {
    enabled:
      !!runtimeClient.instanceId && !!dashboard && !!onMetricsExplorerPage,
  });
  $: exploreSpec = $exploreQuery.data?.explore?.explore?.state?.validSpec;
  $: isDashboardValid = !!exploreSpec;
  $: hasUserAccess = $user.isSuccess && $user.data.user && !onPublicURLPage;

  // Inside the shell the project-level actions moved to the band, so this row
  // has nothing left on the pages that are not a dashboard.
  $: hasPageControls =
    onMetricsExplorerPage || onCanvasDashboardPage || onPersonalFilePage;

  $: canvasQuery = useCanvas(runtimeClient, dashboard, {
    enabled:
      !!runtimeClient.instanceId &&
      !!dashboard &&
      !!onCanvasDashboardPage &&
      !!onPublicURLPage,
  });

  $: publicURLDashboardTitle = onCanvasDashboardPage
    ? $canvasQuery.data?.canvas?.displayName || dashboard
    : $exploreQuery.data?.explore?.explore?.state?.validSpec?.displayName ||
      dashboard;

  $: currentPath = [organization, project, dashboard, report || alert];
</script>

{#snippet visualizationsDropdown(props: BreadcrumbItemDropdownProps)}
  <VisualizationsBreadcrumbDropdown {...props} />
{/snippet}

{#if chrome === "classic" || hasPageControls}
  <Header
    borderBottom={!onProjectPage}
    surface={chrome === "shell" ? "background" : "base"}
  >
    {#if chrome === "classic"}
      <HeaderLogo href={statsparrotLogoHref} logoUrl={organizationLogoUrl} />
      {#if onPublicURLPage}
        <PageTitle title={publicURLDashboardTitle} />
      {:else if organization}
        <Breadcrumbs {pathParts} {currentPath}>
          <svelte:fragment slot="after-project">
            {#if editContext && activeBranch}
              <li class="flex items-center mr-2">
                <span
                  class="inline-block truncate max-w-[200px] px-2 py-0 rounded-2xl border bg-primary-50 border-primary-200 text-primary-800"
                  title={activeBranch}
                >
                  {activeBranch}
                </span>
              </li>
            {/if}
          </svelte:fragment>
        </Breadcrumbs>
      {/if}
    {:else if activeBranch}
      <span
        class="inline-block truncate max-w-[220px] px-2 py-0 rounded-2xl border bg-primary-50 border-primary-200 text-primary-800"
        title={activeBranch}
      >
        {activeBranch}
      </span>
    {/if}

    <div class="flex gap-x-2 items-center ml-auto">
      {#if onMetricsExplorerPage && isDashboardValid}
        {#if exploreSpec}
          {#key dashboard}
            <StateManagersProvider
              metricsViewName={exploreSpec.metricsView}
              exploreName={dashboard}
              let:ready
            >
              <LastRefreshedDate {dashboard} />
              {#if $dimensionSearch && ready}
                <GlobalDimensionSearch />
              {/if}
              {#if hasUserAccess}
                <ExploreBookmarks
                  {organization}
                  {project}
                  metricsViewName={exploreSpec.metricsView}
                  exploreName={dashboard}
                />
                {#if $alertsFlag}
                  <CreateAlert />
                {/if}
                <ShareDashboardPopover
                  createMagicAuthTokens={projectPermissions.createMagicAuthTokens}
                />
              {/if}
            </StateManagersProvider>
          {/key}
        {/if}
      {/if}

      {#if onCanvasDashboardPage}
        {#if hasUserAccess}
          <CanvasBookmarks {organization} {project} canvasName={dashboard} />
          <ShareDashboardPopover
            createMagicAuthTokens={projectPermissions.createMagicAuthTokens}
            canvasName={dashboard}
            instanceId={runtimeClient.instanceId}
          />
        {/if}
      {/if}

      {#if onPersonalFilePage}
        <SharePersonalFile {organization} {project} {name} />
      {/if}

      {#if chrome === "classic" && !onPublicURLPage}
        <ProjectTopbarActions
          {organization}
          {project}
          {projectPermissions}
          {primaryBranch}
          {manageOrgAdmins}
          {manageOrgMembers}
        />
      {/if}
    </div>
  </Header>
{/if}
