<script lang="ts">
  import DeveloperChat from "@statsparrot/web-common/features/chat/DeveloperChat.svelte";
  import { editorRoutePrefix } from "@statsparrot/web-common/layout/navigation/editor-routing";
  // web-local uses top-level routes; no prefix needed
  $editorRoutePrefix = "";
</script>

<div class="flex size-full overflow-hidden">
  <section class="flex size-full overflow-hidden">
    <div class="flex-1 overflow-hidden">
      <slot />
    </div>
    <DeveloperChat />
  </section>
</div>
