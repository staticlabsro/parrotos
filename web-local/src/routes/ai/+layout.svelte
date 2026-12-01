<script lang="ts">
  import LocalFullPageChat from "../../features/chat/LocalFullPageChat.svelte";
</script>

<div class="chat-page-wrapper">
  <LocalFullPageChat embedded />
  <!-- This slot isn't used, but its presence avoids a SvelteKit browser console warning. -->
  <slot />
</div>

<style lang="postcss">
  .chat-page-wrapper {
    flex: 1;
    min-height: 0;
    width: 100%;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    background: var(--surface-base);
  }
</style>
