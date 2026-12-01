<!--
  SectionTabs: the second level of navigation inside a section.

  The shell sidebar is the project's index, so sections like settings and
  status can no longer open their own left column — that would put two
  sidebars side by side. Their sub-pages become tabs above the content
  instead, which keeps the shell's geometry stable across every route.
-->
<script lang="ts">
  import { page } from "$app/stores";

  export let basePage: string;
  export let baseRoute: string;
  export let navItems: {
    label: string;
    route: string;
    hasPermission?: boolean;
  }[] = [];

  $: visible = navItems.filter((item) => item.hasPermission !== false);
  $: selectedIndex = visible.findLastIndex(
    (item) => $page.route.id === `${baseRoute}${item.route}`,
  );
</script>

<nav class="section-tabs" aria-label="Section">
  {#each visible as item, index (item.route)}
    <a
      class="section-tab"
      class:selected={index === selectedIndex}
      href={`${basePage}${item.route}`}
      aria-current={index === selectedIndex ? "page" : undefined}
    >
      {item.label}
    </a>
  {/each}
</nav>

<style lang="postcss">
  .section-tabs {
    @apply flex flex-wrap items-center border-b;
    gap: 2px;
  }

  .section-tab {
    @apply relative rounded-t px-2.5 py-2 text-xs font-medium;
    color: var(--fg-muted);
  }

  .section-tab:hover {
    background: var(--surface-hover);
    color: var(--fg-secondary);
  }

  .section-tab:focus-visible {
    outline: 2px solid var(--ring-focus);
    outline-offset: -2px;
  }

  .section-tab.selected {
    color: var(--fg-primary);
  }

  .section-tab.selected::after {
    content: "";
    position: absolute;
    left: 8px;
    right: 8px;
    bottom: -1px;
    height: 2px;
    border-radius: 2px;
    background: var(--accent-primary);
  }
</style>
