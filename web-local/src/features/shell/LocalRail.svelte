<!--
  LocalRail: the self-hosted app's destinations.

  Same rail as the admin, with the destinations a single-project install has:
  the file workspace, the produced dashboards, the agent, and the project's
  status. The deploy page stays outside the shell — it is a one-off task with
  its own layout, not a place you keep open.
-->
<script lang="ts">
  import { page } from "$app/stores";
  import { Activity, Folder, LayoutGrid, Sparkles } from "lucide-svelte";
  import { featureFlags } from "@statsparrot/web-common/features/feature-flags";
  import AppRail from "@statsparrot/web-common/layout/shell/AppRail.svelte";
  import type { RailItem } from "@statsparrot/web-common/layout/shell/types";

  const { chat } = featureFlags;

  const pathname = $derived($page.url.pathname.replace(/\/$/, "") || "/");

  const items = $derived.by(() => {
    const list: RailItem[] = [
      {
        id: "files",
        label: "Files",
        icon: Folder,
        href: "/",
        active:
          pathname === "/" ||
          pathname.startsWith("/files") ||
          pathname.startsWith("/connector") ||
          pathname.startsWith("/graph"),
      },
      {
        id: "dashboards",
        label: "Dashboards",
        icon: LayoutGrid,
        href: "/dashboards",
        active:
          pathname.startsWith("/dashboards") ||
          pathname.startsWith("/dashboard") ||
          pathname.startsWith("/explore") ||
          pathname.startsWith("/canvas"),
      },
    ];

    if ($chat) {
      list.push({
        id: "agent",
        label: "Agent",
        icon: Sparkles,
        href: "/ai",
        active: pathname.startsWith("/ai"),
      });
    }

    list.push({
      id: "status",
      label: "Status",
      icon: Activity,
      href: "/status",
      active: pathname.startsWith("/status"),
    });

    return list;
  });
</script>

<AppRail {items} logoHref="/" logoLabel="Home">
  {#snippet logo()}
    <span class="logo-mark">S</span>
  {/snippet}
</AppRail>

<style lang="postcss">
  .logo-mark {
    @apply flex size-full items-center justify-center;
    border-radius: 9px;
    background: linear-gradient(160deg, #2f7fd4, #1b5fa8);
    color: #fff;
    font-size: 14px;
    font-weight: 700;
    letter-spacing: -0.02em;
  }
</style>
