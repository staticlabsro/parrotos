<script lang="ts">
  import { beforeNavigate } from "$app/navigation";
  import { onMount, tick } from "svelte";
  import { useRuntimeClient } from "@statsparrot/web-common/runtime-client/v2";
  import {
    getConversationManager,
    cleanupConversationManager,
  } from "@statsparrot/web-common/features/chat/core/conversation-manager";
  import ChatInput from "@statsparrot/web-common/features/chat/core/input/ChatInput.svelte";
  import Messages from "@statsparrot/web-common/features/chat/core/messages/Messages.svelte";
  import ConversationSidebar from "@statsparrot/web-common/features/chat/layouts/fullpage/ConversationSidebar.svelte";
  import {
    conversationSidebarCollapsed,
    toggleConversationSidebar,
  } from "@statsparrot/web-common/features/chat/layouts/fullpage/fullpage-store";
  import { projectChat } from "@statsparrot/web-common/features/project/chat-context";

  // Inside the app shell the conversation list lives in the project sidebar.
  export let embedded = false;

  const runtimeClient = useRuntimeClient();

  $: conversationManager = getConversationManager(runtimeClient, {
    conversationState: "url",
    basePath: () => "/ai",
  });

  let chatInputComponent: ChatInput;

  function onMessageSend() {
    chatInputComponent?.focusInput();
  }

  // Focus on mount after the component tree settles
  onMount(async () => {
    await tick();
    chatInputComponent?.focusInput();
  });

  // Clean up conversation manager resources when leaving the chat context entirely
  beforeNavigate(({ to }) => {
    const isChatRoute = to?.route?.id?.startsWith("/ai");
    if (!isChatRoute) {
      cleanupConversationManager(runtimeClient.instanceId);
    }
  });
</script>

<div class="chat-fullpage">
  <!-- Conversation List Sidebar -->
  {#if !embedded}
    <ConversationSidebar
      {conversationManager}
      basePath="/ai"
      collapsed={$conversationSidebarCollapsed}
      onToggle={toggleConversationSidebar}
      onConversationClick={() => {
        chatInputComponent?.focusInput();
      }}
      onNewConversationClick={() => {
        chatInputComponent?.focusInput();
      }}
    />
  {/if}

  <!-- Main Chat Area -->
  <div class="chat-main">
    <div class="chat-content">
      <div class="chat-messages-wrapper">
        <Messages
          {conversationManager}
          layout="fullpage"
          config={projectChat}
        />
      </div>
    </div>

    <div class="chat-input-section">
      <div class="chat-input-wrapper">
        <ChatInput
          {conversationManager}
          onSend={onMessageSend}
          bind:this={chatInputComponent}
          config={projectChat}
        />
      </div>
    </div>
  </div>
</div>

<style lang="postcss">
  .chat-fullpage {
    /* One column for the transcript and the composer; charts may grow past it
       up to --chat-artifact. */
    --chat-column: 48rem;
    --chat-artifact: 66rem;

    display: flex;
    height: 100%;
    width: 100%;
    background: var(--surface);
  }

  .chat-main {
    flex: 1;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    background: var(--surface);
  }

  .chat-content {
    flex: 1;
    overflow: hidden;
    background: var(--surface);
    display: flex;
    flex-direction: column;
  }

  .chat-messages-wrapper {
    flex: 1;
    overflow-y: auto;
    width: 100%;
    display: flex;
    flex-direction: column;
  }

  .chat-input-section {
    flex-shrink: 0;
    background: var(--surface);
    padding: 1rem;
    display: flex;
    justify-content: center;
  }

  .chat-input-wrapper {
    width: 100%;
    max-width: var(--chat-column);
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }

  @media (max-width: 768px) {
    .chat-messages-wrapper,
    .chat-input-wrapper {
      max-width: none;
      padding: 0 1rem;
    }

    .chat-input-section {
      padding: 1rem;
    }
  }

  @media (max-width: 640px) {
    .chat-fullpage {
      flex-direction: column;
    }
  }
</style>
