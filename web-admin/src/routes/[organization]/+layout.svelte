<!--
  Organization layout: the second shell scope.

  Organisation pages (projects, people, settings) get the same rail + sidebar
  as a project, minus the parts that need a deployment: there is nothing to
  read files from or to talk to until a project is open. Project routes and
  onboarding render straight through — the project layout owns its own shell,
  and onboarding is deliberately bare.
-->
<script lang="ts">
  import { page } from "$app/stores";
  import { createAdminServiceGetCurrentUser } from "@statsparrot/web-admin/client";
  import {
    showWelcomeToParrotDialog,
    showWelcomeToParrotDialogForPlan,
  } from "@statsparrot/web-admin/features/billing/plans/utils";
  import WelcomeToParrotCloudDialog from "@statsparrot/web-admin/features/billing/plans/dialog/WelcomeToParrotCloudDialog.svelte";
  import { getActiveOrgLocalStorageKey } from "@statsparrot/web-admin/features/organizations/active-org/local-storage";
  import {
    isOnboardingPage,
    withinProject,
  } from "@statsparrot/web-admin/features/navigation/nav-utils";
  import { getThemedLogoUrl } from "@statsparrot/web-admin/features/themes/organization-logo";
  import type {
    V1Organization,
    V1OrganizationPermissions,
  } from "@statsparrot/web-admin/client";
  import { themeControl } from "@statsparrot/web-common/features/themes/theme-control";
  import AppShell from "@statsparrot/web-common/layout/shell/AppShell.svelte";
  import type { Snippet } from "svelte";
  import OrgRail from "../../features/shell/OrgRail.svelte";
  import OrgSidebar from "../../features/shell/OrgSidebar.svelte";
  import { orgPageTitle } from "../../features/shell/page-title";

  let { children }: { children: Snippet } = $props();

  const user = createAdminServiceGetCurrentUser();

  const organization = $derived($page.params.organization);
  const organizationObject = $derived(
    $page.data?.organization as V1Organization | undefined,
  );
  const organizationLogoUrl = $derived(
    getThemedLogoUrl($themeControl, organizationObject),
  );
  const organizationPermissions = $derived(
    ($page.data?.organizationPermissions ?? {}) as V1OrganizationPermissions,
  );

  const inProject = $derived(withinProject($page));
  const onboarding = $derived(isOnboardingPage($page));
  const useShell = $derived(!inProject && !onboarding);

  $effect(() => {
    if ($user.data?.user?.id && organization) {
      // Remember the last organization so "/" can send the user back to it.
      const activeOrgLocalStorageKey = getActiveOrgLocalStorageKey(
        $user.data.user.id,
      );
      localStorage.setItem(activeOrgLocalStorageKey, organization);
    }
  });
</script>

{#if useShell}
  <AppShell
    title={orgPageTitle($page, organizationObject?.displayName || organization)}
  >
    {#snippet rail()}
      <OrgRail {organization} {organizationPermissions} {organizationLogoUrl} />
    {/snippet}
    {#snippet sidebar()}
      <OrgSidebar {organization} />
    {/snippet}
    {@render children()}
  </AppShell>
{:else}
  {@render children()}
{/if}

<WelcomeToParrotCloudDialog
  bind:open={$showWelcomeToParrotDialog}
  planName={$showWelcomeToParrotDialogForPlan}
/>
