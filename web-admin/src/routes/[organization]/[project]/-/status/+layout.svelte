<!-- PROJECT STATUS -->

<script lang="ts">
  import { page } from "$app/stores";
  import ContentContainer from "@statsparrot/web-common/components/layout/ContentContainer.svelte";
  import SectionTabs from "@statsparrot/web-common/components/nav/SectionTabs.svelte";
  import { featureFlags } from "@statsparrot/web-common/features/feature-flags.ts";
  import { m } from "@statsparrot/web-common/lib/i18n/gen/messages";

  $: basePage = `/${$page.params.organization}/${$page.params.project}/-/status`;
  const { cloudEditing } = featureFlags;

  $: navItems = [
    {
      label: m.status_nav_overview(),
      route: "",
      hasPermission: true,
    },
    ...($cloudEditing
      ? [
          {
            label: m.status_nav_branches(),
            route: "/branches",
            hasPermission: true,
          },
        ]
      : []),
    {
      label: m.status_nav_resources(),
      route: "/resources",
      hasPermission: true,
    },
    {
      label: m.status_nav_tables(),
      route: "/tables",
      hasPermission: true,
    },
    {
      label: m.status_nav_logs(),
      route: "/logs",
      hasPermission: true,
    },
    {
      label: m.status_nav_analytics(),
      route: "/analytics",
      hasPermission: false,
    },
  ];
</script>

<ContentContainer title={m.status_page_title()} maxWidth={1100}>
  <div class="flex flex-col gap-y-6 pt-4">
    <SectionTabs
      {basePage}
      baseRoute="/[organization]/[project]/-/status"
      {navItems}
    />
    <slot />
  </div>
</ContentContainer>
