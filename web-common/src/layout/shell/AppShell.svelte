<!--
  AppShell: the window frame from PiCode, on the web.

  Three layers, not three columns:
    1. the chrome — the titlebar band and the strip the rail sits on;
    2. the rail — destinations, drawn on that chrome, never inside the card;
    3. the card — one rounded surface, inset from the trailing and bottom
       edges, holding the sidebar and the page. The sidebar folds away inside
       the card, so the rail and the frame never move.

  The title in the band follows the content column: it starts where the card's
  page starts, past the sidebar when it is open, and slides left when it
  closes. That is the detail that makes the band read as a window title rather
  than a toolbar.
-->
<script lang="ts">
  import { onMount, type Snippet } from "svelte";
  import Resizer from "../Resizer.svelte";
  import SidebarToggle from "./SidebarToggle.svelte";
  import {
    SHELL_NARROW_BREAKPOINT,
    SHELL_SIDEBAR_DEFAULTS,
    shellSidebarOpen,
    shellSidebarWidth,
  } from "./shell-store";

  const RAIL_WIDTH = 56;
  const CARD_INSET = 6;

  let {
    rail,
    sidebar,
    children,
    title = "",
    titlebarEnd,
  }: {
    rail: Snippet;
    sidebar: Snippet;
    children: Snippet;
    /** Shown in the band, aligned with the content column. */
    title?: string;
    /** Account/window-level controls on the band's trailing edge. */
    titlebarEnd?: Snippet;
  } = $props();

  let width = $state($shellSidebarWidth);
  let resizing = $state(false);
  let narrow = $state(false);
  let narrowDrawerOpen = $state(false);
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

    // On a narrow viewport the sidebar is a drawer, so it starts closed. The
    // stored preference belongs to the wide layout; collapsing here must not
    // overwrite it, or the sidebar never comes back when the window grows.
    narrow = query.matches;

    const onChange = (event: MediaQueryListEvent) => {
      narrow = event.matches;
      narrowDrawerOpen = false;
    };
    query.addEventListener("change", onChange);
    mounted = true;

    return () => query.removeEventListener("change", onChange);
  });

  const sidebarOpen = $derived(narrow ? narrowDrawerOpen : $shellSidebarOpen);
  const sidebarVisible = $derived(sidebarOpen && !narrow);

  // The title sits on the content column's edge, past the sidebar when it is
  // open; collapsed, it starts past the toggle.
  const titleLeft = $derived(
    sidebarVisible ? RAIL_WIDTH + width + 14 : RAIL_WIDTH + 48,
  );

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
      toggleSidebar();
    }
  }

  function toggleSidebar() {
    if (narrow) {
      narrowDrawerOpen = !narrowDrawerOpen;
    } else {
      shellSidebarOpen.update((open) => !open);
    }
  }
</script>

<svelte:window onkeydown={onKeydown} />

<div class="shell">
  <header class="titlebar">
    <div class="tb-leading">
      <SidebarToggle open={sidebarOpen} ontoggle={toggleSidebar} />
    </div>

    {#if title}
      <div class="tb-title" style:left="{titleLeft}px" {title}>
        {title}
      </div>
    {/if}

    {#if titlebarEnd}
      <div class="tb-trailing">{@render titlebarEnd()}</div>
    {/if}
  </header>

  <div class="body">
    <div class="rail-column">
      {@render rail()}
    </div>

    {#if narrow && narrowDrawerOpen}
      <button
        type="button"
        class="scrim"
        aria-label="Close sidebar"
        onclick={() => (narrowDrawerOpen = false)}
      ></button>
    {/if}

    <div
      class="card"
      style:margin-right="{CARD_INSET}px"
      style:margin-bottom="{CARD_INSET}px"
    >
      {#if sidebarOpen}
        <aside
          class="side"
          class:overlay={narrow}
          style:width="{width}px"
          aria-label="Project sidebar"
        >
          <div class="side-inner">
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

      <main class="content">
        {@render children()}
      </main>
    </div>
  </div>
</div>

<style lang="postcss">
  .shell {
    @apply flex size-full flex-col overflow-hidden;
    background: var(--shell-chrome);
  }

  /* ---- the band ---------------------------------------------------------- */

  .titlebar {
    @apply relative flex flex-none items-center;
    height: 40px;
    padding: 0 8px 0 64px;
  }

  .tb-leading {
    @apply flex items-center gap-x-1;
  }

  .tb-title {
    @apply absolute truncate;
    top: 0;
    line-height: 40px;
    max-width: 40%;
    color: var(--fg-tertiary);
    font-size: 12.5px;
    font-weight: 500;
    transition: left 200ms ease;
  }

  .tb-trailing {
    @apply ml-auto flex items-center gap-x-1;
  }

  /* ---- rail on the chrome ------------------------------------------------ */

  .body {
    @apply flex flex-1;
    min-height: 0;
  }

  .rail-column {
    @apply flex flex-none flex-col;
    width: 56px;
    height: 100%;
  }

  /* The rail is chrome, not a panel: no fill of its own, no rule between it
     and the card — the card's stroke does that work. */
  .rail-column :global(.rail) {
    background: transparent;
    border-right: 0;
  }

  /* ---- the card ---------------------------------------------------------- */

  .card {
    @apply relative flex flex-1 overflow-hidden;
    min-width: 0;
    border-radius: 12px;
    border: 1px solid var(--shell-stroke);
    background: var(--surface-background);
    box-shadow: var(--shell-card-shadow);
  }

  .side {
    @apply relative flex flex-none flex-col;
    height: 100%;
    min-width: 0;
    background: var(--shell-sidebar);
    border-right: 1px solid var(--shell-stroke);
  }

  .side-inner {
    @apply flex size-full flex-col overflow-hidden;
  }

  .side.overlay {
    @apply absolute left-0 top-0 z-30;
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
</style>
