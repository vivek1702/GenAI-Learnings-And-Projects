"use client";

import { History, MessageSquare, Plus, Trash2, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";

import {
  useConversations,
  useDeleteConversation,
} from "@/hooks/use-conversations";

import type { Conversation } from "@/types/chat";

type ChatHistoryPanelProps = {
  workspaceId: string;
  selectedConversationId: string | null;
  onSelectConversation: (conversationId: string) => void;
  onNewChat: () => void;
  onConversationDeleted: (conversationId: string) => void;
  isChatBusy: boolean;
};

export default function ChatHistoryPanel({
  workspaceId,
  selectedConversationId,
  onSelectConversation,
  onNewChat,
  onConversationDeleted,
  isChatBusy,
}: ChatHistoryPanelProps) {
  const {
    data: conversations = [],
    isLoading,
    error,
  } = useConversations(workspaceId);

  const deleteConversation = useDeleteConversation(workspaceId);

  const isInteractionDisabled = isChatBusy || deleteConversation.isPending;

  async function handleDelete(conversation: Conversation) {
    if (isInteractionDisabled) {
      return;
    }

    const confirmed = window.confirm(
      `Delete "${conversation.title || "Untitled conversation"}"? This cannot be undone.`,
    );

    if (!confirmed) {
      return;
    }

    try {
      await deleteConversation.mutateAsync(conversation.id);

      onConversationDeleted(conversation.id);
    } catch (error) {
      console.error("Failed to delete conversation:", error);
    }
  }

  return (
    <section className="flex h-full min-h-0 flex-col overflow-hidden rounded-xl border bg-card p-4">
      {/* Header */}
      <div className="mb-4 flex shrink-0 items-center justify-between">
        <div className="flex items-center gap-2">
          <History className="size-5 text-primary" />

          <h2 className="font-semibold">
            Chat History{" "}
            <span className="text-sm text-muted-foreground">
              ({conversations.length})
            </span>
          </h2>
        </div>
      </div>

      {/* New chat */}
      <Button
        type="button"
        variant="outline"
        className="w-full shrink-0"
        onClick={onNewChat}
        disabled={isInteractionDisabled}
      >
        <Plus className="size-4" />
        New chat
      </Button>

      {/* Loading state */}
      {isLoading && (
        <div className="flex flex-1 items-center justify-center">
          <Loader2 className="size-6 animate-spin text-primary" />
        </div>
      )}

      {/* Error state */}
      {error && (
        <p className="mt-4 text-sm text-destructive">
          Failed to load conversations: {error.message}
        </p>
      )}

      {/* Empty state */}
      {!isLoading && !error && conversations.length === 0 && (
        <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-3 overflow-y-auto py-4 text-center">
          <div className="rounded-xl bg-primary/10 p-3 text-primary">
            <MessageSquare className="size-6" />
          </div>

          <h3 className="text-sm font-medium">No conversations yet</h3>

          <p className="max-w-52 text-xs text-muted-foreground">
            Start a new chat to ask questions about your sources.
          </p>
        </div>
      )}

      {/* Conversation list */}
      {!isLoading && !error && conversations.length > 0 && (
        <div className="mt-4 min-h-0 flex-1 space-y-2 overflow-y-auto pr-1">
          {conversations.map((conversation) => {
            const isSelected = selectedConversationId === conversation.id;

            const isDeleting =
              deleteConversation.isPending &&
              deleteConversation.variables === conversation.id;

            return (
              <div
                key={conversation.id}
                className={`group flex items-center gap-1 rounded-lg border transition-colors ${
                  isSelected
                    ? "border-primary/40 bg-primary/10"
                    : "hover:bg-accent/40"
                }`}
              >
                {/* Select conversation */}
                <button
                  type="button"
                  disabled={isInteractionDisabled}
                  onClick={() => onSelectConversation(conversation.id)}
                  aria-pressed={isSelected}
                  className="flex min-w-0 flex-1 items-center gap-3 rounded-lg p-3 text-left disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <MessageSquare
                    className={`size-4 shrink-0 ${
                      isSelected ? "text-primary" : "text-muted-foreground"
                    }`}
                  />

                  <div className="min-w-0 flex-1">
                    <p
                      title={conversation.title || "Untitled conversation"}
                      className={`truncate text-sm font-medium ${
                        isSelected ? "text-primary" : ""
                      }`}
                    >
                      {conversation.title || "Untitled conversation"}
                    </p>

                    <p className="mt-1 text-[11px] text-muted-foreground">
                      {new Date(conversation.updatedAt).toLocaleDateString(
                        "en-IN",
                        {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        },
                      )}
                    </p>
                  </div>
                </button>

                {/* Delete conversation */}
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  disabled={isInteractionDisabled}
                  onClick={() => void handleDelete(conversation)}
                  title="Delete conversation"
                  aria-label={`Delete ${conversation.title || "conversation"}`}
                  className="mr-1 shrink-0 text-muted-foreground hover:text-destructive"
                >
                  {isDeleting ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <Trash2 className="size-4" />
                  )}
                </Button>
              </div>
            );
          })}
        </div>
      )}

      {/* Delete error */}
      {deleteConversation.isError && (
        <p role="alert" className="mt-3 text-xs text-destructive">
          Failed to delete conversation: {deleteConversation.error.message}
        </p>
      )}
    </section>
  );
}
