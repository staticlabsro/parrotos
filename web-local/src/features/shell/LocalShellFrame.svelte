<!--
  LocalShellFrame: the self-hosted app's shell, mounted inside the runtime.

  The router's root layout owns the runtime provider; this frame sits under it
  so it can read the project title for the titlebar band and hand the same
  value to the sidebar's editable title. The band is the outer shell (topbar +
  rail); the card is the inner shell (project sidebar + page).
-->
<script lang="ts">
  import type { Snippet } from "svelte";
  import BannerCenter from "@statsparrot/web-common/components/banner/BannerCenter.svelte";
  import RepresentingUserBanner from "@statsparrot/web-common/features/authentication/RepresentingUserBanner.svelte";
  import { useProjectTitle } from "@statsparrot/web-common/features/project/selectors";
  import { page } from "$app/stores";
  import AppShell from "@statsparrot/web-common/layout/shell/AppShell.svelte";
  import { useRuntimeClient } from "@statsparrot/web-common/runtime-client/v2";
  import LocalRail from "./LocalRail.svelte";
  import LocalTopbarActions from "./LocalTopbarActions.svelte";
  import LocalSidebar from "./LocalSidebar.svelte";

  let { mode, children }: { mode: string; children: Snippet } = $props();

  const runtimeClient = useRuntimeClient();
  const projectTitleQuery = useProjectTitle(runtimeClient);
  const projectTitle = $derived(
    $projectTitleQuery?.data ?? "Untitled Statsparrot Project",
  );

  // The band names the section; the sidebar names the project and the page
  // renders the document's own title.
  const pageTitle = $derived.by(() => {
    const path = $page.url.pathname.replace(/\/$/, "");

    if (
      path.startsWith("/dashboards") ||
      path.startsWith("/explore") ||
      path.startsWith("/canvas") ||
      path.startsWith("/dashboard")
    ) {
      return "Dashboards";
    }
    if (path.startsWith("/ai")) return "Agent";
    if (path.startsWith("/status")) return "Status";
    return "Files";
  });
</script>

<AppShell titlebarEnd={topbarActions} title={pageTitle}>
  {#snippet rail()}
    <LocalRail />
  {/snippet}
  {#snippet sidebar()}
    <LocalSidebar {mode} {projectTitle} />
  {/snippet}
  {#snippet topbarActions()}
    <LocalTopbarActions />
  {/snippet}

  <BannerCenter />
  <RepresentingUserBanner />
  {@render children()}
</AppShell>
