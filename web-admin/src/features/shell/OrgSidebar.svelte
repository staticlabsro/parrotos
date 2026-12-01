<!--
  OrgSidebar: the organization's sidebar.

  The same index as inside a project, minus everything that needs a runtime:
  the projects you can open, plus the organization switcher. Files and
  conversations appear as soon as you open a project — they belong to it, not
  to the organization.
-->
<script lang="ts">
  import { page } from "$app/stores";
  import { createQuery } from "@tanstack/svelte-query";
  import type { V1Organization } from "@statsparrot/web-common/runtime-client";
  import { getAdminServiceListOrganizationsQueryOptions } from "../../client";
  import { listProjectsForOrgQueryOptions } from "../projects/list-projects-query-options";
  import ProjectSidebarView from "./ProjectSidebarView.svelte";

  let { organization }: { organization: string } = $props();

  const organizationDisplayName = $derived(
    ($page.data?.organization as V1Organization | undefined)?.displayName ||
      organization,
  );
  const canCreateProject = $derived(
    !!$page.data?.organizationPermissions?.createProjects,
  );

  const projectsQuery = $derived(
    createQuery(listProjectsForOrgQueryOptions(organization)),
  );
  const projects = $derived(
    ($projectsQuery.data?.projects ?? [])
      .map((entry) => entry.name)
      .filter((name): name is string => !!name),
  );

  const organizationsQuery = $derived(
    createQuery(
      getAdminServiceListOrganizationsQueryOptions(
        { pageSize: 100 },
        { query: { staleTime: 5 * 60 * 1000 } },
      ),
    ),
  );
  const organizations = $derived($organizationsQuery.data?.organizations ?? []);
</script>

<ProjectSidebarView
  {organization}
  {organizationDisplayName}
  project=""
  {projects}
  {canCreateProject}
  {organizations}
  activeOrganization={organization}
  base={`/${organization}`}
/>
