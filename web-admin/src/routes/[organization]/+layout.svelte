<!--
  Organization layout: projects, people and settings.

  The root layout owns the top bar and the organization tabs. Project routes
  render straight through to their own classic header and tabs, so this layout
  only keeps the active-organization memory and the welcome dialog.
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
  import type { Snippet } from "svelte";

  let { children }: { children: Snippet } = $props();

  const user = createAdminServiceGetCurrentUser();
  const organization = $derived($page.params.organization);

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

{@render children()}

<WelcomeToParrotCloudDialog
  bind:open={$showWelcomeToParrotDialog}
  planName={$showWelcomeToParrotDialogForPlan}
/>
