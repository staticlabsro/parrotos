<!--
  ProjectSidebar: the project's index.

  Three stacked lists, in the order people need them:
    1. the projects you can switch to,
    2. the files of the project you are in,
    3. the conversations you have had with the agent about it.

  Files and conversations are both "things that live in a project", which is
  why they share the sidebar: the agent reads and writes the same files you do.
  A click on a file opens it in the editor — the only place the app renders a
  file's source — so this list is the editor's file browser as much as the
  project's.

  This component owns the queries; `ProjectSidebarView` owns the layout.
-->
<script lang="ts">
  import { page } from "$app/stores";
  import { createQuery } from "@tanstack/svelte-query";
  import FileExplorer from "@statsparrot/web-common/features/file-explorer/FileExplorer.svelte";
  import { fileArtifacts } from "@statsparrot/web-common/features/entity-management/file-artifacts";
  import { featureFlags } from "@statsparrot/web-common/features/feature-flags";
  import {
    getRuntimeServiceListConversationsQueryOptions,
    type V1Organization,
  } from "@statsparrot/web-common/runtime-client";
  import { getAdminServiceListOrganizationsQueryOptions } from "../../client";
  import { useRuntimeClient } from "@statsparrot/web-common/runtime-client/v2";
  import { listProjectsForOrgQueryOptions } from "../projects/list-projects-query-options";
  import ProjectSidebarView from "./ProjectSidebarView.svelte";

  let {
    organization,
    project,
    branchPrefix = "",
    editing = false,
  }: {
    organization: string;
    project: string;
    branchPrefix?: string;
    /** In the editor the tree mutates files; everywhere else it only opens them. */
    editing?: boolean;
  } = $props();

  const { chat } = featureFlags;
  const runtimeClient = useRuntimeClient();

  const base = $derived(`/${organization}/${project}${branchPrefix}`);

  const organizationDisplayName = $derived(
    ($page.data?.organization as V1Organization | undefined)?.displayName ||
      organization,
  );
  const canCreateProject = $derived(
    !!$page.data?.organizationPermissions?.createProjects,
  );

  // ---- Organizations --------------------------------------------------------

  const organizationsQuery = $derived(
    createQuery(
      getAdminServiceListOrganizationsQueryOptions(
        { pageSize: 100 },
        { query: { staleTime: 5 * 60 * 1000 } },
      ),
    ),
  );
  const organizations = $derived($organizationsQuery.data?.organizations ?? []);

  // ---- Projects -------------------------------------------------------------

  const projectsQuery = $derived(
    createQuery(listProjectsForOrgQueryOptions(organization)),
  );
  const projects = $derived(
    ($projectsQuery.data?.projects ?? [])
      .map((entry) => entry.name)
      .filter((name): name is string => !!name),
  );

  // ---- Files ----------------------------------------------------------------

  const { unsavedFiles } = fileArtifacts;
  const unsavedCount = $derived($unsavedFiles.size);

  // ---- Conversations --------------------------------------------------------

  const conversationsQuery = $derived(
    createQuery(
      getRuntimeServiceListConversationsQueryOptions(runtimeClient, {
        // MCP clients keep their own conversations; this list is the user's.
        userAgentPattern: "statsparrot%",
      }),
    ),
  );
  const conversations = $derived(
    ($conversationsQuery.data?.conversations ?? []).filter(
      (conversation) => conversation.userAgent !== "statsparrot/report",
    ),
  );
  const activeConversationId = $derived($page.params.conversationId);
</script>

<ProjectSidebarView
  {organization}
  {organizationDisplayName}
  {project}
  {projects}
  {canCreateProject}
  chatEnabled={$chat}
  {conversations}
  {activeConversationId}
  {base}
  {editing}
  {organizations}
  activeOrganization={organization}
>
  {#snippet files()}
    <FileExplorer
      hasUnsaved={unsavedCount > 0}
      showHeader={false}
      hrefBase={`${base}/-/edit/files`}
      readOnly={!editing}
    />
  {/snippet}
</ProjectSidebarView>
