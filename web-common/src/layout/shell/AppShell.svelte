<!--
  AppShell: rail + project sidebar + content.

  This is the layout every page inside a project shares. The sidebar is the
  project's index — projects, files, conversations — and the content pane is
  whatever the route renders (a dashboard, the agent, a file editor).

  The shell owns the geometry, not the content: the rail and sidebar are
  snippets supplied by the app, so the admin and the self-hosted build can
  offer different destinations without forking the layout.
-->
<script lang="ts">
  import { onMount, type Snippet } from "svelte";
  import { PanelLeft } from "lucide-svelte";
  import Resizer from "../Resizer.svelte";
  import {
    SHELL_NARROW_BREAKPOINT,
    SHELL_SIDEBAR_DEFAULTS,
    shellSidebarOpen,
    shellSidebarWidth,
  } from "./shell-store";

  let {
    rail,
    sidebar,
    children,
  }: {
    rail: Snippet;
    sidebar: Snippet;
    children: Snippet;
  } = $props();

  let width = $state($shellSidebarWidth);
  let resizing = $state(false);
  let narrow = $state(false);
  let mounted = $state(false);

  // Persist only after the first frame so a stored width is not written back
  // before it has been read.
  $effect(() => {
    if (mounted) shellSidebarWidth.set(width);
  });

  onMount(() => {
    const query = window.matchMedia(
      `(max-width: ${SHELL_NARROW_BREAKPOINT}px)`,
    );

    // On a narrow viewport the sidebar is a drawer, so it starts closed; on a
    // wide one the stored preference wins.
    if (query.matches) shellSidebarOpen.set(false);
    narrow = query.matches;

    const onChange = (event: MediaQueryListEvent) => {
      narrow = event.matches;
      if (event.matches) shellSidebarOpen.set(false);
    };
    query.addEventListener("change", onChange);
    mounted = true;

    return () => query.removeEventListener("change", onChange);
  });

  function toggle() {
    shellSidebarOpen.update((open) => !open);
  }

  function onKeydown(event: KeyboardEvent) {
    const target = event.target as HTMLElement | null;
    const typing =
      target?.tagName === "INPUT" ||
      target?.tagName === "TEXTAREA" ||
      target?.isContentEditable;
    if (typing) return;

    const isMac = window.navigator.userAgent.includes("Macintosh");
    if (
      (isMac ? event.metaKey : event.ctrlKey) &&
      event.key.toLowerCase() === "b"
    ) {
      event.preventDefault();
      toggle();
    }
  }
</script>

<svelte:window onkeydown={onKeydown} />

<div class="shell">
  <div class="rail-column">
    {@render rail()}
  </div>

  {#if $shellSidebarOpen && narrow}
    <button
      type="button"
      class="scrim"
      aria-label="Close sidebar"
      onclick={() => shellSidebarOpen.set(false)}
    ></button>
  {/if}

  {#if $shellSidebarOpen}
    <aside
      class="sidebar"
      class:overlay={narrow}
      style:width="{width}px"
      aria-label="Project sidebar"
    >
      <div class="sidebar-inner">
        {@render sidebar()}
      </div>

      <Resizer
        dimension={width}
        min={SHELL_SIDEBAR_DEFAULTS.minWidth}
        max={SHELL_SIDEBAR_DEFAULTS.maxWidth}
        basis={SHELL_SIDEBAR_DEFAULTS.width}
        side="right"
        direction="EW"
        bind:resizing
        onUpdate={(next) => (width = next)}
      />
    </aside>
  {/if}

  {#if !$shellSidebarOpen}
    <div class="edge">
      <button
        type="button"
        class="edge-btn"
        onclick={toggle}
        title="Show sidebar (⌘B)"
        aria-label="Show sidebar"
      >
        <PanelLeft size={15} />
      </button>
    </div>
  {/if}

  <main class="content">
    {@render children()}
  </main>
</div>

<style lang="postcss">
  .shell {
    @apply relative flex size-full overflow-hidden;
    background: var(--surface-background);
  }

  .rail-column {
    @apply flex flex-none flex-col;
    height: 100%;
  }

  .sidebar {
    @apply relative flex flex-none flex-col;
    height: 100%;
    background: var(--surface-base);
    border-right: 1px solid var(--border);
    min-width: 0;
  }

  .sidebar-inner {
    @apply flex size-full flex-col overflow-hidden;
  }

  .sidebar.overlay {
    @apply absolute top-0 z-30;
    left: 56px;
    height: 100%;
    box-shadow: 0 12px 40px rgb(0 0 0 / 35%);
  }

  .scrim {
    @apply fixed inset-0;
    z-index: 20;
    background: rgb(0 0 0 / 40%);
  }

  .content {
    @apply relative flex flex-1 flex-col overflow-hidden;
    min-width: 0;
    min-height: 0;
  }

  .edge {
    @apply flex flex-none flex-col items-center;
    width: 18px;
    height: 100%;
    padding-top: 10px;
    border-right: 1px solid var(--border);
    background: var(--surface-base);
  }

  .edge:hover {
    border-right-color: var(--border);
    background: var(--surface-base);
  }

  .edge-btn {
    @apply flex items-center justify-center;
    width: 18px;
    height: 26px;
    border-radius: 0 6px 6px 0;
    color: var(--icon-muted);
    background: transparent;
  }

  .edge:hover .edge-btn,
  .edge-btn:focus-visible {
    color: var(--fg-secondary);
    background: var(--surface-hover);
  }
</style>
