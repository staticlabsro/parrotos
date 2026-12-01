<!--
  LocalTopbarActions: the project-level controls, in the window's band.

  Deploy, the developer chat toggle and the account menu belong to the project,
  not to the page; they sit in the band now. The content header keeps only the
  dashboard-specific CTAs (explore/canvas preview).
-->
<script lang="ts">
  import { page } from "$app/stores";
  import LocalAvatarButton from "@statsparrot/web-common/features/authentication/LocalAvatarButton.svelte";
  import ChatToggle from "@statsparrot/web-common/features/chat/layouts/sidebar/ChatToggle.svelte";
  import {
    developerChatActions,
    developerChatOpen,
  } from "@statsparrot/web-common/features/chat/layouts/sidebar/sidebar-store";
  import {
    useValidCanvases,
    useValidExplores,
  } from "@statsparrot/web-common/features/dashboards/selectors";
  import DeployProjectCTA from "@statsparrot/web-common/features/dashboards/workspace/DeployProjectCTA.svelte";
  import { featureFlags } from "@statsparrot/web-common/features/feature-flags";
  import CanvasPreviewCTAs from "@statsparrot/web-common/features/canvas/CanvasPreviewCTAs.svelte";
  import ExplorePreviewCTAs from "@statsparrot/web-common/features/explores/ExplorePreviewCTAs.svelte";
  import { isDeployPage } from "@statsparrot/web-common/layout/navigation/route-utils";
  import { useRuntimeClient } from "@statsparrot/web-common/runtime-client/v2";

  const { deploy, developerChat } = featureFlags;
  const runtimeClient = useRuntimeClient();

  const onDeployPage = $derived(isDeployPage($page));
  const showDeployCTA = $derived($deploy && !onDeployPage);

  // The developer agent's panel is mounted by the workspace routes only.
  const onWorkspacePage = $derived(
    /^\/(files|connector|graph|$)/.test($page.url.pathname),
  );
  const showDeveloperChat = $derived(
    $developerChat && !onDeployPage && onWorkspacePage,
  );

  const exploresQuery = useValidExplores(runtimeClient);
  const canvasQuery = useValidCanvases(runtimeClient);
  const hasValidDashboard = $derived(
    Boolean(
      ($exploresQuery?.data ?? []).length || ($canvasQuery?.data ?? []).length,
    ),
  );
</script>

<div class="topbar-actions">
  {#if $page.route.id?.includes("explore")}
    <ExplorePreviewCTAs exploreName={$page.params.name} />
  {:else if $page.route.id?.includes("canvas")}
    <CanvasPreviewCTAs canvasName={$page.params.name} />
  {/if}

  {#if showDeveloperChat}
    <ChatToggle open={developerChatOpen} actions={developerChatActions} />
  {/if}
  {#if showDeployCTA}
    <DeployProjectCTA {hasValidDashboard} />
  {/if}
  <LocalAvatarButton />
</div>

<style lang="postcss">
  .topbar-actions {
    @apply flex items-center gap-x-1.5;
  }
</style>
