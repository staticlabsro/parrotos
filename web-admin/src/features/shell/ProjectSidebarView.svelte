<!--
  ProjectSidebarView: the sidebar's layout, without its data sources.

  The container (`ProjectSidebar.svelte`) owns the runtime queries; this view
  owns only what is visible, so the shell can be rendered — and reviewed —
  without a live deployment behind it.
-->
<script lang="ts">
  import type { Snippet } from "svelte";
  import {
    Check,
    ChevronDown,
    ChevronRight,
    ChevronsUpDown,
    Plus,
  } from "lucide-svelte";
  import * as DropdownMenu from "@statsparrot/web-common/components/dropdown-menu";
  import AddAssetButton from "@statsparrot/web-common/features/entity-management/add/AddAssetButton.svelte";
  import { m } from "@statsparrot/web-common/lib/i18n/gen/messages";
  import SidebarToggle from "@statsparrot/web-common/layout/shell/SidebarToggle.svelte";

  let {
    organization,
    organizationDisplayName,
    project,
    projects,
    canCreateProject = false,
    chatEnabled = false,
    conversations = [],
    activeConversationId,
    base,
    editing = false,
    organizations = [],
    activeOrganization,
    files,
  }: {
    organization: string;
    organizationDisplayName: string;
    project: string;
    projects: string[];
    canCreateProject?: boolean;
    chatEnabled?: boolean;
    conversations?: { id: string; title?: string }[];
    activeConversationId?: string;
    /** Project-relative base for chat links: `/{org}/{project}{branch}`. */
    base: string;
    /** Organizations the user can switch to, for the header popover. */
    organizations?: { name?: string; displayName?: string }[];
    activeOrganization?: string;
    /** Only the editor can create files, so the control is editor-only. */
    editing?: boolean;
    /** The file tree for the active project. */
    files?: Snippet;
  } = $props();

  let filesOpen = $state(true);

  // "Northwind Retail" reads better as NR than as NO.
  const initials = $derived(
    organizationDisplayName
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word[0]?.toUpperCase() ?? "")
      .join(""),
  );
</script>

<div class="sidebar">
  <header class="org-row">
    <DropdownMenu.Root>
      <DropdownMenu.Trigger>
        {#snippet child({ props })}
          <button
            {...props}
            class="org"
            title="Switch organization"
            aria-label="Switch organization"
          >
            <span class="org-mark">{initials}</span>
            <span class="org-name">{organizationDisplayName}</span>
            <ChevronsUpDown class="org-chevron" size={13} />
          </button>
        {/snippet}
      </DropdownMenu.Trigger>
      <DropdownMenu.Content align="start" class="min-w-60">
        {#if organizations.length}
          <div class="menu-label">Organizations</div>
          {#each organizations as entry (entry.name)}
            <DropdownMenu.Item href={`/${entry.name}`} class="gap-x-2">
              <span class="org-item-mark">
                {(entry.displayName || entry.name || "?")
                  .slice(0, 1)
                  .toUpperCase()}
              </span>
              <span class="truncate">{entry.displayName || entry.name}</span>
              {#if entry.name === activeOrganization}
                <Check class="ml-auto" size={14} />
              {/if}
            </DropdownMenu.Item>
          {/each}
          <DropdownMenu.Separator />
        {/if}
        {#if projects.length}
          <DropdownMenu.Sub>
            <DropdownMenu.SubTrigger>Projects</DropdownMenu.SubTrigger>
            <DropdownMenu.SubContent class="min-w-52">
              {#each projects as entry (entry)}
                <DropdownMenu.Item
                  href={`/${organization}/${entry}`}
                  class="gap-x-2"
                >
                  <span class="truncate">{entry}</span>
                  {#if entry === project}
                    <Check class="ml-auto" size={14} />
                  {/if}
                </DropdownMenu.Item>
              {/each}
            </DropdownMenu.SubContent>
          </DropdownMenu.Sub>
        {/if}
        <DropdownMenu.Item href={`/${organization}`}>
          All projects
        </DropdownMenu.Item>
        <DropdownMenu.Item href={`/${organization}/-/settings`}>
          Organization settings
        </DropdownMenu.Item>
      </DropdownMenu.Content>
    </DropdownMenu.Root>
    <SidebarToggle />
  </header>

  {#if editing}
    <div class="add-asset">
      <AddAssetButton />
    </div>
  {/if}

  <div class="scroll">
    <section>
      <div class="label">
        <span>{m.shell_projects()}</span>
        {#if canCreateProject}
          <a
            class="label-action"
            href={`/${organization}/-/create-project`}
            title={m.org_new_project()}
            aria-label={m.org_new_project()}
          >
            <Plus size={13} />
          </a>
        {/if}
      </div>

      {#each projects as entry (entry)}
        <div class="project-block">
          <div class="project-row" class:current={entry === project}>
            <button
              type="button"
              class="caret"
              aria-label={filesOpen ? "Collapse files" : "Expand files"}
              aria-expanded={entry === project ? filesOpen : undefined}
              onclick={() => (filesOpen = !filesOpen)}
              disabled={entry !== project}
            >
              {#if entry === project && filesOpen}
                <ChevronDown size={12} />
              {:else}
                <ChevronRight size={12} />
              {/if}
            </button>
            <a class="project-link" href={`/${organization}/${entry}`}>
              {entry}
            </a>
          </div>

          {#if entry === project && filesOpen && files}
            <div class="tree">
              {@render files()}
            </div>
          {/if}
        </div>
      {/each}
    </section>

    {#if chatEnabled}
      <section>
        <div class="label">
          <span>{m.shell_chats()}</span>
          <a
            class="label-action"
            href={`${base}/-/ai?new=true`}
            title={m.chat_new_conversation()}
            aria-label={m.chat_new_conversation()}
          >
            <Plus size={13} />
          </a>
        </div>

        <a class="conversation" href={`${base}/-/ai?new=true`}>
          {m.chat_new_conversation()}
        </a>

        {#each conversations as conversation (conversation.id)}
          <a
            class="conversation"
            class:current={conversation.id === activeConversationId}
            href={`${base}/-/ai/${conversation.id}`}
            title={conversation.title}
          >
            {conversation.title || m.chat_new_conversation()}
          </a>
        {/each}
      </section>
    {/if}
  </div>
</div>

<style lang="postcss">
  .sidebar {
    @apply flex size-full flex-col overflow-hidden;
    background: var(--surface-base);
  }

  .org-row {
    @apply flex flex-none items-center gap-x-1;
    padding: 10px 8px 6px 10px;
  }

  .org {
    @apply flex min-w-0 items-center gap-x-2 rounded-md;
    color: inherit;
    padding: 4px 6px 4px 4px;
  }

  .org:hover {
    background: var(--surface-hover);
  }

  .org-chevron {
    flex: none;
    color: var(--fg-muted);
    opacity: 0.7;
  }

  .menu-label {
    @apply px-2 py-1 text-[10px] font-semibold uppercase;
    color: var(--fg-muted);
    letter-spacing: 0.07em;
  }

  .org-item-mark {
    @apply flex flex-none items-center justify-center;
    width: 20px;
    height: 20px;
    border-radius: 5px;
    background: var(--surface-active);
    color: var(--fg-secondary);
    font-size: 9px;
    font-weight: 700;
  }

  .org-mark {
    @apply flex flex-none items-center justify-center;
    width: 22px;
    height: 22px;
    border-radius: 6px;
    background: var(--surface-active);
    color: var(--fg-secondary);
    font-size: 9px;
    font-weight: 700;
    letter-spacing: 0.01em;
  }

  .org-name {
    @apply truncate;
    color: var(--fg-primary);
    font-size: 13px;
    font-weight: 600;
    letter-spacing: -0.01em;
  }

  .add-asset {
    @apply w-full flex-none;
    padding: 0 10px 6px;
  }

  .scroll {
    @apply flex flex-1 flex-col overflow-y-auto;
    padding: 0 8px 12px;
    min-height: 0;
  }

  .label {
    @apply flex items-center;
    height: 24px;
    margin-top: 8px;
    padding: 0 6px;
    color: var(--fg-muted);
    font-size: 10px;
    font-weight: 650;
    letter-spacing: 0.07em;
    text-transform: uppercase;
  }

  .label-action {
    @apply ml-auto flex items-center justify-center rounded;
    width: 20px;
    height: 20px;
    color: var(--icon-muted);
  }

  .label-action:hover {
    background: var(--surface-hover);
    color: var(--fg-secondary);
  }

  .project-row {
    @apply flex items-center gap-x-1 rounded-md;
    height: 28px;
    padding: 0 6px 0 2px;
    color: var(--fg-primary);
    font-size: 13px;
    font-weight: 500;
  }

  .project-row:hover {
    background: var(--surface-hover);
  }

  .project-row.current {
    background: var(--surface-hover);
  }

  .caret {
    @apply flex flex-none items-center justify-center;
    width: 18px;
    height: 18px;
    border-radius: 4px;
    color: var(--fg-disabled);
  }

  .caret:disabled {
    opacity: 0.6;
  }

  .project-link {
    @apply min-w-0 flex-1 truncate;
    padding: 2px 0;
    color: inherit;
  }

  .tree {
    padding: 2px 0 6px 6px;
  }

  .conversation {
    @apply flex items-center truncate rounded-md;
    height: 26px;
    padding: 0 6px;
    color: var(--fg-secondary);
    font-size: 12.5px;
  }

  .conversation:hover {
    background: var(--surface-hover);
  }

  .conversation.current {
    background: var(--surface-active);
    color: var(--fg-primary);
  }
</style>
