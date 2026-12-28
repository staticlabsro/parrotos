<!-- Account menu trigger: a generic user icon, not the account's photo. -->

<script lang="ts">
  import { page } from "$app/stores";
  import { CircleUserRound } from "lucide-svelte";
  import { redirectToLogout } from "@statsparrot/web-admin/client/redirect-utils";
  import * as DropdownMenu from "@statsparrot/web-common/components/dropdown-menu";
  import {
    initPylonChat,
    type UserLike,
  } from "@statsparrot/web-common/features/help/initPylonChat";
  import {
    createAdminServiceGetCurrentUser,
    type V1ProjectPermissions,
  } from "../../client";
  import { m } from "@statsparrot/web-common/lib/i18n/gen/messages";
  import ViewAsUserPopover from "../view-as-user/ViewAsUserPopover.svelte";
  import ThemeToggle from "@statsparrot/web-common/features/themes/ThemeToggle.svelte";

  export let projectPermissions: V1ProjectPermissions | undefined = undefined;

  const user = createAdminServiceGetCurrentUser();

  let primaryMenuOpen = false;
  let subMenuOpen = false;

  $: if ($user.data?.user) {
    // Actions to take when the user is known
    initPylonChat($user.data.user as UserLike);
  }

  $: ({ params } = $page);

  function handlePylon() {
    window.Pylon("show");
  }
</script>

<DropdownMenu.Root bind:open={primaryMenuOpen}>
  <DropdownMenu.Trigger
    class="flex h-7 w-7 flex-none items-center justify-center rounded-sm p-0 hover:bg-surface-hover"
    aria-label="Account menu"
  >
    <CircleUserRound size={18} />
  </DropdownMenu.Trigger>
  <DropdownMenu.Content align="end">
    {#if params.organization && params.project && projectPermissions}
      {#if projectPermissions.manageProject}
        <DropdownMenu.Sub bind:open={subMenuOpen}>
          <DropdownMenu.SubTrigger
            onclick={() => {
              subMenuOpen = !subMenuOpen;
            }}
          >
            {m.avatar_view_as()}
          </DropdownMenu.SubTrigger>
          <DropdownMenu.SubContent
            class="flex flex-col min-w-[150px] max-w-[300px]"
          >
            <ViewAsUserPopover
              organization={params.organization}
              project={params.project}
              onSelectUser={() => {
                subMenuOpen = false;
                primaryMenuOpen = false;
              }}
            />
          </DropdownMenu.SubContent>
        </DropdownMenu.Sub>
      {/if}
      {#if params.dashboard}
        <DropdownMenu.Item
          href={`/${params.organization}/${params.project}/-/alerts`}
        >
          {m.nav_tab_alerts()}
        </DropdownMenu.Item>
        <DropdownMenu.Item
          href={`/${params.organization}/${params.project}/-/reports`}
        >
          {m.nav_tab_reports()}
        </DropdownMenu.Item>
      {/if}
    {/if}

    <ThemeToggle />
    <DropdownMenu.Separator />

    <DropdownMenu.Item
      href="https://docs.statsparrot.com"
      target="_blank"
      rel="noreferrer noopener"
    >
      {m.avatar_documentation()}
    </DropdownMenu.Item>
    <DropdownMenu.Item onclick={handlePylon}>
      {m.avatar_contact_support()}
    </DropdownMenu.Item>
    <DropdownMenu.Item onclick={redirectToLogout}
      >{m.avatar_logout()}</DropdownMenu.Item
    >
  </DropdownMenu.Content>
</DropdownMenu.Root>
