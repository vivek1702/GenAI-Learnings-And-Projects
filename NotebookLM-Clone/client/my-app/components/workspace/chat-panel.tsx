"use client";

import { useEffect, useRef, useState } from "react";

import {
  ArrowUp,
  MessageSquare,
  Sparkles,
  Loader2,
  Square,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

import { useWorkspaceChat } from "@/hooks/use-workspace-chat";
import { useConversationMessages } from "@/hooks/use-conversations";

import type { UIMessage } from "ai";
import type { ChatMessage, ChatSettings } from "@/types/chat";

type ChatPanelProps = {
  workspaceId: string;
  chatId: string;
  conversationId: string | null;
  onConversationCreated: (conversationId: string) => void;
  onBusyChange: (isBusy: boolean) => void;
};

type ChatSessionProps = ChatPanelProps & {
  initialMessages: UIMessage[];
};

const DEFAULT_SETTINGS: ChatSettings = {
  model: "gpt-4o-mini",
  webSearch: false,
};

// Convert persisted PostgreSQL messages into AI SDK messages.
function convertToUIMessages(messages: ChatMessage[]): UIMessage[] {
  return messages.map((message) => ({
    id: message.id,

    role:
      message.role === "USER"
        ? "user"
        : message.role === "ASSISTANT"
          ? "assistant"
          : "system",

    parts: [
      {
        type: "text",
        text: message.content,
      },
    ],
  }));
}

export default function ChatPanel(props: ChatPanelProps) {
  return <ChatSessionLoader key={props.chatId} {...props} />;
}

// Load historical messages before initializing the AI SDK.
function ChatSessionLoader(props: ChatPanelProps) {
  // Capture the conversation that this session originally opened.
  // A newly created backend ID must not reload the active chat.
  const [initialConversationId] = useState(props.conversationId);

  const {
    data: savedMessages,
    isLoading,
    error,
    refetch,
  } = useConversationMessages(props.workspaceId, initialConversationId ?? "");

  // Existing conversation: wait for saved messages.
  if (initialConversationId && isLoading) {
    return (
      <section className="flex h-full min-h-0 flex-col rounded-xl border bg-card p-4">
        <ChatHeader />

        <div className="flex flex-1 items-center justify-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="size-5 animate-spin text-primary" />
          Loading conversation...
        </div>
      </section>
    );
  }

  // Existing conversation: handle loading failure.
  if (initialConversationId && !savedMessages && error) {
    return (
      <section className="flex h-full min-h-0 flex-col rounded-xl border bg-card p-4">
        <ChatHeader />

        <div className="flex flex-1 flex-col items-center justify-center gap-3 text-center">
          <p className="text-sm text-destructive">
            Failed to load conversation.
          </p>

          <p className="text-xs text-muted-foreground">{error.message}</p>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void refetch()}
          >
            Try again
          </Button>
        </div>
      </section>
    );
  }

  const initialMessages = initialConversationId
    ? convertToUIMessages(savedMessages ?? [])
    : [];

  return <ChatSession {...props} initialMessages={initialMessages} />;
}

function ChatSession({
  workspaceId,
  chatId,
  conversationId,
  initialMessages,
  onConversationCreated,
  onBusyChange,
}: ChatSessionProps) {
  const [input, setInput] = useState("");
  const [submissionError, setSubmissionError] = useState("");

  // Keep the initial messages stable throughout this session.
  const [startingMessages] = useState(initialMessages);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const submissionLockRef = useRef(false);

  const { messages, sendWorkspaceMessage, isLoading, status, error, stop } =
    useWorkspaceChat({
      workspaceId,
      chatId,

      ...(conversationId !== null && {
        conversationId,
      }),

      settings: DEFAULT_SETTINGS,
      initialMessages: startingMessages,
      onConversationCreated,
      onBusyChange,
    });

  // Scroll to the latest message.
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "auto",
    });
  }, [messages]);

  async function handleSendMessage() {
    const question = input.trim();

    if (!question || isLoading || submissionLockRef.current) {
      return;
    }

    submissionLockRef.current = true;

    setSubmissionError("");
    setInput("");

    try {
      await sendWorkspaceMessage(question);
    } catch (error) {
      console.error("Failed to send message:", error);

      setSubmissionError(
        error instanceof Error
          ? error.message
          : "Failed to send message. Please try again.",
      );
    } finally {
      submissionLockRef.current = false;
    }
  }

  return (
    <section className="flex h-full min-h-0 flex-col overflow-hidden rounded-xl border bg-card p-4">
      {/* Chat header */}
      <ChatHeader />

      {/* Empty state */}
      {messages.length === 0 && !isLoading && <ChatEmptyState />}

      {/* Chat messages */}
      {(messages.length > 0 || isLoading) && (
        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto pr-2">
          {messages.map((message) => {
            if (message.role === "system") {
              return null;
            }

            return (
              <div
                key={message.id}
                className={`flex ${
                  message.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`min-w-0 max-w-[90%] rounded-xl p-3 ${
                    message.role === "user" ? "bg-primary/10" : "bg-muted/50"
                  }`}
                >
                  {/* Message author */}
                  <div className="mb-2 flex items-center gap-2">
                    {message.role === "assistant" && (
                      <Sparkles className="size-4 text-primary" />
                    )}

                    <span className="text-xs font-semibold text-muted-foreground">
                      {message.role === "user" ? "You" : "Saar Drishti"}
                    </span>
                  </div>

                  {/* Message content */}
                  {message.parts.map((part, index) => {
                    if (part.type !== "text") {
                      return null;
                    }

                    return (
                      <p
                        key={`${message.id}-${index}`}
                        className="whitespace-pre-wrap break-words text-sm leading-relaxed"
                      >
                        {part.text}
                      </p>
                    );
                  })}
                </div>
              </div>
            );
          })}

          {/* Thinking indicator */}
          {status === "submitted" && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="size-4 animate-spin text-primary" />
              Thinking...
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      )}

      {/* Error handling */}
      {(error || submissionError) && (
        <div
          role="alert"
          className="mt-3 shrink-0 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive"
        >
          {submissionError ||
            error?.message ||
            "Something went wrong. Please try again."}
        </div>
      )}

      {/* Chat input */}
      <form
        className="mt-5 shrink-0 rounded-xl border p-3"
        onSubmit={(event) => {
          event.preventDefault();
          void handleSendMessage();
        }}
      >
        <Textarea
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="Ask a question about your sources..."
          className="min-h-20 resize-none border-0 shadow-none focus-visible:ring-0"
          disabled={isLoading}
          onKeyDown={(event) => {
            if (
              event.key === "Enter" &&
              !event.shiftKey &&
              !event.nativeEvent.isComposing
            ) {
              event.preventDefault();
              void handleSendMessage();
            }
          }}
        />

        <div className="mt-2 flex justify-end">
          {isLoading ? (
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label="Stop generation"
              onClick={() => void stop()}
            >
              <Square className="size-4" />
            </Button>
          ) : (
            <Button
              type="submit"
              size="icon"
              aria-label="Send message"
              disabled={!input.trim()}
            >
              <ArrowUp className="size-4" />
            </Button>
          )}
        </div>
      </form>
    </section>
  );
}

// Shared header for loading, error and active chat states.
function ChatHeader() {
  return (
    <div className="mb-5 flex shrink-0 items-center gap-2">
      <MessageSquare className="size-5 text-primary" />

      <h2 className="font-semibold">Chat</h2>
    </div>
  );
}

function ChatEmptyState() {
  return (
    <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-3 overflow-y-auto text-center">
      <div className="rounded-xl bg-primary/10 p-4 text-primary">
        <Sparkles className="size-8" />
      </div>

      <h3 className="text-lg font-semibold">Start a conversation</h3>

      <p className="max-w-sm text-sm text-muted-foreground">
        Ask questions about your sources, summarize documents, or explore ideas
        with AI.
      </p>
    </div>
  );
}
