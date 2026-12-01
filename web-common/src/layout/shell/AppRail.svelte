<!--
  AppRail: the narrow icon strip on the window's leading edge.

  It is the app's frame rather than its content. Destinations here are the same
  for every project (dashboards, the agent, alerts) plus the account-level ones
  at the bottom (help, settings). Project and file navigation lives in the
  sidebar, which the rail never replaces — collapsing the sidebar leaves the
  rail in place so the app keeps its shape.
-->
<script lang="ts">
  import type { Snippet } from "svelte";
  import type { RailItem } from "./types";

  let {
    items = [],
    bottomItems = [],
    logo,
    logoLabel = "Home",
    logoHref = "/",
    bottom,
  }: {
    items?: RailItem[];
    bottomItems?: RailItem[];
    logo?: Snippet;
    logoLabel?: string;
    logoHref?: string;
    /** Extra content pinned to the bottom, below `bottomItems`. */
    bottom?: Snippet;
  } = $props();
</script>

{#snippet railItem(item: RailItem)}
  {@const Icon = item.icon}
  {#if item.href}
    <a
      class="rail-btn"
      class:active={item.active}
      class:disabled={item.disabled}
      href={item.disabled ? undefined : item.href}
      title={item.label}
      aria-label={item.label}
      aria-current={item.active ? "page" : undefined}
      aria-disabled={item.disabled || undefined}
      tabindex={item.disabled ? -1 : undefined}
    >
      <Icon size={18} />
    </a>
  {:else}
    <span
      class="rail-btn"
      class:active={item.active}
      class:disabled={item.disabled}
      title={item.label}
      aria-label={item.label}
      aria-disabled={item.disabled || undefined}
    >
      <Icon size={18} />
    </span>
  {/if}
{/snippet}

<nav class="rail" aria-label="Primary">
  {#if logo}
    <a class="logo" href={logoHref} title={logoLabel} aria-label={logoLabel}>
      {@render logo()}
    </a>
  {/if}

  <div class="group">
    {#each items as item (item.id)}
      {@render railItem(item)}
    {/each}
  </div>

  <div class="grow"></div>

  <div class="group">
    {#each bottomItems as item (item.id)}
      {@render railItem(item)}
    {/each}
  </div>

  {#if bottom}
    {@render bottom()}
  {/if}
</nav>

<style lang="postcss">
  .rail {
    @apply flex flex-none flex-col items-center;
    width: 56px;
    height: 100%;
    padding: 10px 0 12px;
    gap: 2px;
    background: var(--surface-base);
    border-right: 1px solid var(--border);
  }

  .logo {
    @apply flex items-center justify-center flex-none;
    width: 30px;
    height: 30px;
    margin-bottom: 10px;
    border-radius: 9px;
    overflow: hidden;
  }

  .logo:hover {
    filter: brightness(1.08);
  }

  .group {
    @apply flex flex-col items-center;
    gap: 2px;
  }

  .grow {
    flex: 1;
    min-height: 8px;
  }

  .rail-btn {
    @apply relative flex items-center justify-center flex-none;
    width: 38px;
    height: 34px;
    border-radius: 9px;
    color: var(--icon-muted);
  }

  .rail-btn:hover {
    background: var(--surface-hover);
    color: var(--fg-secondary);
  }

  .rail-btn:focus-visible {
    outline: 2px solid var(--ring-focus);
    outline-offset: 1px;
  }

  .rail-btn.active {
    background: var(--surface-active);
    color: var(--accent-primary);
  }

  .rail-btn.disabled {
    opacity: 0.4;
    pointer-events: none;
  }
</style>
