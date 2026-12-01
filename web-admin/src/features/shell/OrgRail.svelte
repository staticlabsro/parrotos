<!--
  OrgRail: the organization's destinations.

  Outside a project the rail carries the organization's own surfaces —
  projects, people, settings — and the project rail takes over once you open
  one. Both rails share the top logo, which always leads back to the
  organization's projects.
-->
<script lang="ts">
  import { page } from "$app/stores";
  import { LayoutGrid, Settings, Users } from "lucide-svelte";
  import AvatarButton from "../authentication/AvatarButton.svelte";
  import AppRail from "@statsparrot/web-common/layout/shell/AppRail.svelte";
  import type { RailItem } from "@statsparrot/web-common/layout/shell/types";
  import type { V1OrganizationPermissions } from "../../client";

  let {
    organization,
    organizationPermissions,
    organizationLogoUrl,
  }: {
    organization: string;
    organizationPermissions: V1OrganizationPermissions;
    organizationLogoUrl?: string;
  } = $props();

  const base = $derived(`/${organization}`);
  const pathname = $derived($page.url.pathname.replace(/\/$/, ""));

  function activeIn(section: string): boolean {
    return pathname === section || pathname.startsWith(`${section}/`);
  }

  const items = $derived.by(() => {
    const list: RailItem[] = [
      {
        id: "projects",
        label: "Projects",
        icon: LayoutGrid,
        href: base,
        active: pathname === base,
      },
    ];

    if (organizationPermissions.manageOrgMembers) {
      list.push({
        id: "people",
        label: "People",
        icon: Users,
        href: `${base}/-/users`,
        active: activeIn(`${base}/-/users`),
      });
    }

    if (organizationPermissions.manageOrg) {
      list.push({
        id: "settings",
        label: "Organization settings",
        icon: Settings,
        href: `${base}/-/settings`,
        active: activeIn(`${base}/-/settings`),
      });
    }

    return list;
  });
</script>

<AppRail {items} logoHref={base} logoLabel="Projects">
  {#snippet logo()}
    {#if organizationLogoUrl}
      <img src={organizationLogoUrl} alt="" class="size-full object-cover" />
    {:else}
      <span class="logo-mark">{organization.slice(0, 1).toUpperCase()}</span>
    {/if}
  {/snippet}

  {#snippet bottom()}
    <div class="rail-account">
      <AvatarButton />
    </div>
  {/snippet}
</AppRail>

<style lang="postcss">
  .rail-account {
    @apply flex w-full flex-none items-center justify-center overflow-hidden;
    padding: 6px 0 8px;
  }

  .logo-mark {
    @apply flex size-full items-center justify-center;
    background: linear-gradient(160deg, #2f7fd4, #1b5fa8);
    color: #fff;
    font-size: 13px;
    font-weight: 700;
    letter-spacing: -0.02em;
  }
</style>
