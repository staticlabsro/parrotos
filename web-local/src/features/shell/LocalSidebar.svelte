<!--
  LocalSidebar: the install's single project.

  There is no project list here — a self-hosted install has one project — so the
  sidebar starts with that project's identity: its editable title and the mode
  it is running in. Under it sit the three things that belong to the project:
  its files, its data connectors, and the conversations the agent has had
  about it.
-->
<script lang="ts">
  import { page } from "$app/stores";
  import { createQuery } from "@tanstack/svelte-query";
  import { ChevronDown, Plus } from "lucide-svelte";
  import { get } from "svelte/store";
  import { parseDocument } from "yaml";
  import InputWithConfirm from "@statsparrot/web-common/components/forms/InputWithConfirm.svelte";
  import AddAssetButton from "@statsparrot/web-common/features/entity-management/add/AddAssetButton.svelte";
  import LocalProjectStatusIndicator from "../../routes/LocalProjectStatusIndicator.svelte";
  import Tag from "@statsparrot/web-common/components/tag/Tag.svelte";
  import { fileArtifacts } from "@statsparrot/web-common/features/entity-management/file-artifacts";
  import { useProjectTitle } from "@statsparrot/web-common/features/project/selectors";
  import { connectorExplorerStore } from "@statsparrot/web-common/features/connectors/explorer/connector-explorer-store";
  import ConnectorExplorer from "@statsparrot/web-common/features/connectors/explorer/ConnectorExplorer.svelte";
  import FileExplorer from "@statsparrot/web-common/features/file-explorer/FileExplorer.svelte";
  import { featureFlags } from "@statsparrot/web-common/features/feature-flags";
  import { m } from "@statsparrot/web-common/lib/i18n/gen/messages";
  import SidebarToggle from "@statsparrot/web-common/layout/shell/SidebarToggle.svelte";
  import { getRuntimeServiceListConversationsQueryOptions } from "@statsparrot/web-common/runtime-client";
  import { useRuntimeClient } from "@statsparrot/web-common/runtime-client/v2";

  let { mode }: { mode: string } = $props();

  const { chat } = featureFlags;
  const runtimeClient = useRuntimeClient();

  // ---- Project identity -----------------------------------------------------

  const projectTitleQuery = useProjectTitle(runtimeClient);
  const projectTitle = $derived(
    $projectTitleQuery?.data ?? "Untitled Statsparrot Project",
  );

  const { unsavedFiles } = fileArtifacts;
  const unsavedCount = $derived($unsavedFiles.size);

  async function submitTitleChange(editedTitle: string) {
    const artifact = fileArtifacts.getFileArtifact("/statsparrot.yaml");

    let content = get(artifact.editorContent);

    if (!content) {
      await artifact.fetchContent();
      content = get(artifact.remoteContent);
      if (!content) return;
    }
    const parsed = parseDocument(content);
    parsed.set("display_name", editedTitle);
    artifact.updateEditorContent(parsed.toString(), true);
    await artifact.saveLocalContent();
  }

  // ---- Files ----------------------------------------------------------------

  // ---- Connectors -----------------------------------------------------------

  let connectorsOpen = $state(true);

  // ---- Conversations --------------------------------------------------------

  const conversationsQuery = $derived(
    createQuery(
      getRuntimeServiceListConversationsQueryOptions(runtimeClient, {
        userAgentPattern: "statsparrot%",
      }),
    ),
  );
  const conversations = $derived(
    ($conversationsQuery.data?.conversations ?? []).filter(
      (conversation) => conversation.userAgent !== "statsparrot/report",
    ),
  );
  const activeConversationId = $derived($page.params.conversationId);
</script>

<div class="sidebar">
  <header class="head">
    <div class="identity">
      <InputWithConfirm
        size="md"
        type="Project"
        textClass="text-[13px] font-semibold"
        value={projectTitle}
        onConfirm={submitTitleChange}
        showIndicator={unsavedCount > 0}
      />
      <Tag text={mode} color="gray" />
      <LocalProjectStatusIndicator />
    </div>
    <SidebarToggle />
  </header>

  <div class="add-asset">
    <AddAssetButton />
  </div>

  <div class="scroll">
    <section>
      <div class="label"><span>{m.shell_files()}</span></div>
      <FileExplorer hasUnsaved={unsavedCount > 0} showHeader={false} />
    </section>

    <section class="connectors">
      <button
        type="button"
        class="label label-button"
        aria-expanded={connectorsOpen}
        onclick={() => (connectorsOpen = !connectorsOpen)}
      >
        <ChevronDown
          size={12}
          class="transition-transform {connectorsOpen ? '' : '-rotate-90'}"
        />
        <span>{m.nav_data_explorer()}</span>
      </button>
      {#if connectorsOpen}
        <div class="connectors-body">
          <ConnectorExplorer store={connectorExplorerStore} />
        </div>
      {/if}
    </section>

    {#if $chat}
      <section>
        <div class="label">
          <span>{m.shell_chats()}</span>
          <a
            class="label-action"
            href="/ai?new=true"
            title={m.chat_new_conversation()}
            aria-label={m.chat_new_conversation()}
          >
            <Plus size={13} />
          </a>
        </div>

        <a class="conversation" href="/ai?new=true">
          {m.chat_new_conversation()}
        </a>

        {#each conversations as conversation (conversation.id)}
          <a
            class="conversation"
            class:current={conversation.id === activeConversationId}
            href="/ai/{conversation.id}"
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

  .head {
    @apply flex flex-none items-center gap-x-1;
    padding: 10px 8px 6px 10px;
  }

  .identity {
    @apply flex min-w-0 flex-1 items-center gap-x-2;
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
    @apply flex items-center gap-x-1;
    height: 24px;
    margin-top: 8px;
    padding: 0 6px;
    color: var(--fg-muted);
    font-size: 10px;
    font-weight: 650;
    letter-spacing: 0.07em;
    text-transform: uppercase;
  }

  .label-button {
    @apply w-full rounded;
  }

  .label-button:hover {
    background: var(--surface-hover);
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

  .connectors-body {
    max-height: 260px;
    overflow-y: auto;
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
