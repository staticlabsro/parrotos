<!--
  ProjectTopbarActions: the project-level controls, in the window's band.

  These are the buttons that belong to the project rather than to the page on
  screen: view-as, edit, share, ask the agent, and the account menu. The edit
  workspace puts them in the window band, keeping one row of chrome instead of
  two; the published project viewer puts the same group at the end of its
  classic header. The content header keeps the controls that depend on the
  page (time range, bookmarks, share this dashboard).
-->
<script lang="ts">
  import { page } from "$app/stores";
  import { Bot } from "lucide-svelte";
  import { Button } from "@statsparrot/web-common/components/button";
  import type { V1ProjectPermissions } from "../../client";
  import { createAdminServiceGetCurrentUser } from "../../client";
  import {
    branchPathPrefix,
    extractBranchFromPath,
  } from "../branches/branch-utils";
  import {
    isCanvasDashboardPage,
    isMetricsExplorerPage,
    isPersonalFilePage,
    isProjectPage,
    isPublicURLPage,
    isEditDashboardPreviewPage,
  } from "../navigation/nav-utils";
  import { featureFlags } from "@statsparrot/web-common/features/feature-flags";
  import AvatarButton from "../authentication/AvatarButton.svelte";
  import SignIn from "../authentication/SignIn.svelte";
  import ViewAsUserChip from "../view-as-user/ViewAsUserChip.svelte";
  import { viewAsUserStore } from "../view-as-user/viewAsUserStore";
  import EditActions from "../edit-session/EditActions.svelte";
  import EditButton from "../edit-session/EditButton.svelte";
  import ShareProjectPopover from "../projects/user-management/ShareProjectPopover.svelte";

  let {
    organization,
    project,
    projectPermissions,
    primaryBranch,
    manageOrgAdmins,
    manageOrgMembers,
    editContext = false,
  }: {
    organization: string;
    project: string;
    projectPermissions: V1ProjectPermissions;
    primaryBranch?: string;
    manageOrgAdmins?: boolean;
    manageOrgMembers?: boolean;
    editContext?: boolean;
  } = $props();

  const user = createAdminServiceGetCurrentUser();
  const { chat, cloudEditing } = featureFlags;

  const activeBranch = $derived(extractBranchFromPath($page.url.pathname));
  const branchPrefix = $derived(branchPathPrefix(activeBranch));

  const onProjectPage = $derived(isProjectPage($page));
  const onPersonalFilePage = $derived(isPersonalFilePage($page));
  const onMetricsExplorerPage = $derived(isMetricsExplorerPage($page));
  const onCanvasDashboardPage = $derived(isCanvasDashboardPage($page));
  const onPublicURLPage = $derived(isPublicURLPage($page));
  const onAgentPage = $derived(!!$page.route.id?.includes("/-/ai"));
  const onEditDashboardPreview = $derived(isEditDashboardPreviewPage($page));

  // Where the Edit button used to appear: the project page, or a dashboard.
  const showEdit = $derived(
    $cloudEditing &&
      !!projectPermissions.manageDev &&
      (onProjectPage || onMetricsExplorerPage || onCanvasDashboardPage) &&
      !onEditDashboardPreview,
  );
</script>

<div class="topbar-actions">
  {#if editContext}
    <EditActions {organization} {project} {primaryBranch} />
  {:else}
    {#if $viewAsUserStore}
      <ViewAsUserChip />
    {/if}

    {#if showEdit}
      <EditButton {organization} {project} {activeBranch} {primaryBranch} />
    {/if}

    {#if onProjectPage && projectPermissions.manageProjectMembers && !onPersonalFilePage}
      <ShareProjectPopover
        {organization}
        {project}
        manageProjectAdmins={projectPermissions.manageProjectAdmins}
        {manageOrgAdmins}
        {manageOrgMembers}
      />
    {/if}

    {#if $chat && !onPublicURLPage && !onAgentPage}
      <Button
        compact
        square
        type="ghost"
        href={`/${organization}/${project}${branchPrefix}/-/ai`}
        label="Ask agent"
        title="Ask agent"
      >
        <Bot size={16} />
      </Button>
    {/if}
  {/if}

  {#if $user.isSuccess}
    {#if $user.data?.user}
      <AvatarButton {projectPermissions} />
    {:else}
      <SignIn />
    {/if}
  {/if}
</div>

<style lang="postcss">
  .topbar-actions {
    @apply flex items-center gap-x-1.5;
  }
</style>
