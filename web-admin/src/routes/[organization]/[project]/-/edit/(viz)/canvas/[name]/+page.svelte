<script lang="ts">
  import CanvasDashboardEmbed from "@statsparrot/web-common/features/canvas/CanvasDashboardEmbed.svelte";
  import CanvasProvider from "@statsparrot/web-common/features/canvas/CanvasProvider.svelte";
  import { useRuntimeClient } from "@statsparrot/web-common/runtime-client/v2";
  import type { PageData } from "./$types";

  export let data: PageData;

  const client = useRuntimeClient();

  $: ({ canvasName } = data);
</script>

<svelte:head>
  <title>Parrot | {canvasName}</title>
</svelte:head>

{#key client.instanceId}
  <div class="flex h-full overflow-hidden">
    <div class="flex-1 overflow-hidden">
      <CanvasProvider {canvasName} instanceId={client.instanceId} showBanner>
        <CanvasDashboardEmbed {canvasName} />
      </CanvasProvider>
    </div>
  </div>
{/key}
