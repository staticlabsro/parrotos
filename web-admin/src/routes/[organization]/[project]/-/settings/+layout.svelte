<!-- PROJECT SETTINGS -->

<script lang="ts">
  import { page } from "$app/stores";
  import { extractBranchFromPath } from "@statsparrot/web-admin/features/branches/branch-utils";
  import ContentContainer from "@statsparrot/web-common/components/layout/ContentContainer.svelte";
  import SectionTabs from "@statsparrot/web-common/components/nav/SectionTabs.svelte";
  import Callout from "@statsparrot/web-common/components/callout/Callout.svelte";
  import { m } from "@statsparrot/web-common/lib/i18n/gen/messages";
  import { escapeHtml } from "@statsparrot/web-common/lib/i18n";

  $: organization = $page.params.organization;
  $: project = $page.params.project;
  $: activeBranch = extractBranchFromPath($page.url.pathname);
  $: basePage = `/${organization}/${project}/-/settings`;

  $: navItems = [
    {
      label: m.settings_nav_general(),
      route: "",
      hasPermission: true,
    },
    {
      label: m.settings_nav_env_vars(),
      route: "/environment-variables",
      hasPermission: true,
    },
    {
      label: m.settings_nav_public_urls(),
      route: "/public-urls",
      hasPermission: true,
    },
    {
      label: m.settings_nav_token_mgmt(),
      route: "/token-management",
      hasPermission: false,
    },
    {
      label: m.settings_nav_console(),
      route: "/console",
      hasPermission: false,
    },
  ];
</script>

<ContentContainer title={m.settings_project_page_title()} maxWidth={1100}>
  <div class="flex flex-col gap-y-6 w-full min-w-0 pt-4">
    <SectionTabs
      {basePage}
      baseRoute="/[organization]/[project]/-/settings"
      {navItems}
    />
    <div class="flex flex-col gap-y-6 w-full min-w-0">
      {#if activeBranch}
        <Callout level="info">
          <span class="text-sm">
            {@html m.settings_branch_callout({
              branch: `<span class="font-mono">${escapeHtml(activeBranch)}</span>`,
            })}
          </span>
        </Callout>
      {/if}
      <slot />
    </div>
  </div>
</ContentContainer>
