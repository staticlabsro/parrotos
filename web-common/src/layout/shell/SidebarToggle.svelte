<!--
  SidebarToggle: the sidebar's own collapse control.

  It lives in the sidebar header rather than in the rail so the rail stays a
  pure destination list — and so the control sits next to the thing it
  collapses. ⌘B / Ctrl+B does the same thing from anywhere.
-->
<script lang="ts">
  import { PanelLeftClose, PanelLeftOpen } from "lucide-svelte";

  let {
    label = "Toggle sidebar",
    open,
    ontoggle,
  }: { label?: string; open: boolean; ontoggle: () => void } = $props();
</script>

<button
  type="button"
  class="sidebar-toggle"
  onclick={ontoggle}
  title="{label} (⌘B)"
  aria-label={label}
  aria-expanded={open}
>
  {#if open}
    <PanelLeftClose size={15} />
  {:else}
    <PanelLeftOpen size={15} />
  {/if}
</button>

<style lang="postcss">
  .sidebar-toggle {
    @apply flex flex-none items-center justify-center;
    width: 26px;
    height: 26px;
    border-radius: 7px;
    color: var(--icon-muted);
  }

  .sidebar-toggle:hover {
    background: var(--surface-hover);
    color: var(--fg-secondary);
  }

  .sidebar-toggle:focus-visible {
    outline: 2px solid var(--ring-focus);
    outline-offset: 1px;
  }
</style>
