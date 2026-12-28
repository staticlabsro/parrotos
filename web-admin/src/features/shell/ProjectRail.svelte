<!--
  ProjectRail: the project's destinations.

  These are the seven places you can be inside a project, in the order you
  reach for them: the project home, its dashboards, the agent, then the
  notification-ish surfaces (reports, alerts) and the administrative ones
  (status, settings). This is the edit workspace's rail: because it is pinned
  to the window edge, the current section stays visible while the sidebar
  switches files underneath it. The published project viewer uses the classic
  header with breadcrumbs and the horizontal tab row instead.
-->
<script lang="ts">
  import { page } from "$app/stores";
  import {
    Activity,
    Bell,
    FileText,
    LayoutGrid,
    Settings,
    Sparkles,
    Home,
  } from "lucide-svelte";
  import { featureFlags } from "@statsparrot/web-common/features/feature-flags";
  import AppRail from "@statsparrot/web-common/layout/shell/AppRail.svelte";
  import type { RailItem } from "@statsparrot/web-common/layout/shell/types";
  import type { V1ProjectPermissions } from "../../client";
  import { removeBranchFromPath } from "../branches/branch-utils";

  let {
    organization,
    project,
    branchPrefix = "",
    projectPermissions,
    organizationLogoUrl,
  }: {
    organization: string;
    project: string;
    branchPrefix?: string;
    projectPermissions: V1ProjectPermissions;
    organizationLogoUrl?: string;
  } = $props();

  const { chat, reports, alerts } = featureFlags;

  const base = $derived(`/${organization}/${project}${branchPrefix}`);

  // Branch segments are part of the URL but not of the section, so the rail
  // compares paths without them.
  const pathname = $derived(
    removeBranchFromPath($page.url.pathname).replace(/\/$/, ""),
  );

  function activeIn(section: string): boolean {
    return pathname === section || pathname.startsWith(`${section}/`);
  }

  const home = $derived(`${base}`);
  const dashboards = $derived(`${base}/-/dashboards`);
  const agent = $derived(`${base}/-/ai`);

  const items = $derived.by(() => {
    const list: RailItem[] = [
      {
        id: "home",
        label: "Project home",
        icon: Home,
        href: home,
        active: pathname === home,
      },
      {
        id: "dashboards",
        label: "Dashboards",
        icon: LayoutGrid,
        href: dashboards,
        active:
          activeIn(dashboards) ||
          activeIn(`${base}/explore`) ||
          activeIn(`${base}/canvas`),
      },
    ];

    if ($chat) {
      list.push({
        id: "agent",
        label: "Agent",
        icon: Sparkles,
        href: agent,
        active: activeIn(agent),
      });
    }

    if ($reports) {
      list.push({
        id: "reports",
        label: "Reports",
        icon: FileText,
        href: `${base}/-/reports`,
        active: activeIn(`${base}/-/reports`),
      });
    }

    if ($alerts) {
      list.push({
        id: "alerts",
        label: "Alerts",
        icon: Bell,
        href: `${base}/-/alerts`,
        active: activeIn(`${base}/-/alerts`),
      });
    }

    if (projectPermissions.manageProject) {
      list.push(
        {
          id: "status",
          label: "Status",
          icon: Activity,
          href: `${base}/-/status`,
          active: activeIn(`${base}/-/status`),
        },
        {
          id: "settings",
          label: "Project settings",
          icon: Settings,
          href: `${base}/-/settings`,
          active: activeIn(`${base}/-/settings`),
        },
      );
    }

    return list;
  });
</script>

<AppRail {items} logoHref={`/${organization}`} logoLabel="Back to organization">
  {#snippet logo()}
    {#if organizationLogoUrl}
      <img src={organizationLogoUrl} alt="" class="size-full object-cover" />
    {:else}
      <span class="logo-mark">{organization.slice(0, 1).toUpperCase()}</span>
    {/if}
  {/snippet}
</AppRail>

<style lang="postcss">
  .logo-mark {
    @apply flex size-full items-center justify-center;
    background: linear-gradient(160deg, #2f7fd4, #1b5fa8);
    color: #fff;
    font-size: 13px;
    font-weight: 700;
    letter-spacing: -0.02em;
  }
</style>
