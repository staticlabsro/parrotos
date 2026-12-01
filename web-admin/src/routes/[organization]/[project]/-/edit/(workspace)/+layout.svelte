<script lang="ts">
  import DeveloperChat from "@statsparrot/web-common/features/chat/DeveloperChat.svelte";
</script>

<div class="flex flex-1 overflow-hidden">
  <section class="flex flex-1 overflow-hidden">
    <div class="flex-1 overflow-hidden">
      <slot />
    </div>
    <DeveloperChat />
  </section>
</div>
