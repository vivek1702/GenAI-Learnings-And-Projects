"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { Loader2 } from "lucide-react";

import { useWorkspace } from "@/hooks/use-workspaces";
import { useConversations } from "@/hooks/use-conversations";

import WorkspaceHeader from "@/components/workspace/workspace-header";
import SourcesPanel from "@/components/workspace/sources-panel";
import ChatHistoryPanel from "@/components/workspace/chat-history-panel";
import ChatPanel from "@/components/workspace/chat-panel";
import StudioPanel from "@/components/workspace/studio-panel";
import ArtifactsPanel from "@/components/workspace/artifacts-panel";

export default function WorkspacePage() {
  const params = useParams<{ workspaceId: string }>();

  return (
    <WorkspaceContent
      key={params.workspaceId}
      workspaceId={params.workspaceId}
    />
  );
}

function WorkspaceContent({ workspaceId }: { workspaceId: string }) {
  // Workspace details
  const { data: workspace, isLoading, error } = useWorkspace(workspaceId);

  // Persisted conversations
  const {
    data: conversations,
    isSuccess: conversationsLoaded,
    error: conversationsError,
    refetch: refetchConversations,
  } = useConversations(workspaceId);

  // Shared conversation state
  const [selectedConversationId, setSelectedConversationId] = useState<
    string | null
  >(null);

  // Independent frontend chat session identity
  const [chatSessionVersion, setChatSessionVersion] = useState(0);

  // Prevent navigation during message generation
  const [isChatBusy, setIsChatBusy] = useState(false);

  // Restore history only once when opening a workspace
  const [hasInitializedChat, setHasInitializedChat] = useState(false);

  const chatId = `${workspaceId}-chat-${chatSessionVersion}`;

  // Automatically restore the most recently updated conversation
  useEffect(() => {
    if (!conversationsLoaded || hasInitializedChat) {
      return;
    }

    const sortedConversations = [...(conversations ?? [])].sort(
      (a, b) =>
        new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
    );

    setSelectedConversationId(sortedConversations[0]?.id ?? null);

    setHasInitializedChat(true);
  }, [conversationsLoaded, conversations, hasInitializedChat]);

  // Select an existing conversation
  function handleSelectConversation(conversationId: string) {
    if (isChatBusy || conversationId === selectedConversationId) {
      return;
    }

    setSelectedConversationId(conversationId);
    setChatSessionVersion((previous) => previous + 1);
    setHasInitializedChat(true);
  }

  // Start a new conversation
  function handleNewChat() {
    if (isChatBusy) {
      return;
    }

    setSelectedConversationId(null);
    setChatSessionVersion((previous) => previous + 1);
    setHasInitializedChat(true);
  }

  // Receive the conversation ID created by the backend
  function handleConversationCreated(conversationId: string) {
    setSelectedConversationId(conversationId);

    // Do not change chatSessionVersion here.
    // The active AI SDK instance must remain mounted.
  }

  // Handle conversation deletion
  function handleConversationDeleted(conversationId: string) {
    if (conversationId !== selectedConversationId) {
      return;
    }

    // Reset the central panel if the active chat was deleted.
    setSelectedConversationId(null);
    setChatSessionVersion((previous) => previous + 1);
    setHasInitializedChat(true);
  }

  // Workspace loading state
  if (isLoading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <Loader2 className="size-8 animate-spin text-primary" />
      </div>
    );
  }

  // Workspace error state
  if (error) {
    return (
      <div className="p-8 text-center text-destructive">
        Failed to load workspace: {error.message}
      </div>
    );
  }

  if (!workspace) {
    return <div className="p-8 text-center">Workspace not found.</div>;
  }

  return (
    <main className="mx-auto flex w-full max-w-[1800px] flex-1 flex-col gap-4 px-4 py-4 lg:h-[calc(100dvh-64px)] lg:min-h-[650px] lg:flex-none lg:px-6">
      {/* Workspace header */}
      <div className="shrink-0">
        <WorkspaceHeader workspace={workspace} />
      </div>

      {/* Main workspace grid */}
      <div className="grid min-h-0 flex-1 grid-cols-1 gap-4 lg:grid-cols-12">
        {/* LEFT COLUMN — Sources and Chat History */}
        <div className="grid min-h-0 min-w-0 grid-rows-[minmax(320px,1fr)_minmax(240px,1fr)] gap-4 lg:col-span-3 lg:grid-rows-[minmax(0,1fr)_minmax(0,1fr)]">
          {/* Sources */}
          <div className="min-h-0 min-w-0">
            <SourcesPanel workspaceId={workspaceId} />
          </div>

          {/* Chat History */}
          <div className="min-h-0 min-w-0">
            <ChatHistoryPanel
              workspaceId={workspaceId}
              selectedConversationId={selectedConversationId}
              onSelectConversation={handleSelectConversation}
              onNewChat={handleNewChat}
              onConversationDeleted={handleConversationDeleted}
              isChatBusy={isChatBusy}
            />
          </div>
        </div>

        {/* MIDDLE COLUMN — Chat */}
        <div className="min-h-[500px] min-w-0 lg:col-span-6 lg:min-h-0">
          {!hasInitializedChat ? (
            <section className="flex h-full min-h-0 flex-col items-center justify-center gap-3 rounded-xl border bg-card p-4 text-center">
              {conversationsError ? (
                <>
                  <p className="text-sm text-destructive">
                    Failed to load conversation history.
                  </p>

                  <p className="text-xs text-muted-foreground">
                    {conversationsError.message}
                  </p>

                  <button
                    type="button"
                    className="rounded-lg border px-4 py-2 text-sm hover:bg-accent"
                    onClick={() => void refetchConversations()}
                  >
                    Try again
                  </button>
                </>
              ) : (
                <>
                  <Loader2 className="size-6 animate-spin text-primary" />

                  <p className="text-sm text-muted-foreground">
                    Restoring conversation...
                  </p>
                </>
              )}
            </section>
          ) : (
            <ChatPanel
              workspaceId={workspaceId}
              chatId={chatId}
              conversationId={selectedConversationId}
              onConversationCreated={handleConversationCreated}
              onBusyChange={setIsChatBusy}
            />
          )}
        </div>

        {/* RIGHT COLUMN — Studio and Artifacts */}
        <div className="grid min-h-0 min-w-0 grid-rows-[minmax(280px,auto)_minmax(300px,1fr)] gap-4 lg:col-span-3 lg:grid-rows-[minmax(0,2fr)_minmax(0,3fr)]">
          {/* Studio */}
          <div className="min-h-0 min-w-0">
            <StudioPanel />
          </div>

          {/* Artifacts */}
          <div className="min-h-0 min-w-0">
            <ArtifactsPanel />
          </div>
        </div>
      </div>
    </main>
  );
}
