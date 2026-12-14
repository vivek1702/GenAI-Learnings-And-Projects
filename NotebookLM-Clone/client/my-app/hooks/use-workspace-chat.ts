"use client";

import { useEffect, useMemo, useRef } from "react";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { useQueryClient } from "@tanstack/react-query";

import { conversationKeys } from "@/hooks/use-conversations";

import type { UIMessage } from "ai";
import type { ChatSettings } from "@/types/chat";

const SERVER_URL =
  process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:8081";

type UseWorkspaceChatOptions = {
  workspaceId: string;
  chatId: string;
  conversationId?: string;
  settings: ChatSettings;
  initialMessages?: UIMessage[];
  onConversationCreated?: (conversationId: string) => void;
  onBusyChange?: (isBusy: boolean) => void;
};

export function useWorkspaceChat({
  workspaceId,
  chatId,
  conversationId,
  settings,
  initialMessages = [],
  onConversationCreated,
  onBusyChange,
}: UseWorkspaceChatOptions) {
  const queryClient = useQueryClient();

  // Retain the backend conversation ID.
  const conversationIdRef = useRef<string | undefined>(conversationId);

  // Prevent simultaneous message submissions.
  const isSubmittingRef = useRef(false);

  // Prevent subsequent requests from accidentally creating
  // another conversation when the first request fails.
  const hasAttemptedFirstMessageRef = useRef(false);

  // Keep callbacks current without recreating the transport.
  const onConversationCreatedRef = useRef(onConversationCreated);

  const onBusyChangeRef = useRef(onBusyChange);

  useEffect(() => {
    onConversationCreatedRef.current = onConversationCreated;
    onBusyChangeRef.current = onBusyChange;
  }, [onConversationCreated, onBusyChange]);

  const transport = useMemo(
    () =>
      new DefaultChatTransport({
        api: `${SERVER_URL}/api/workspaces/${workspaceId}/chats/messages`,

        credentials: "include",

        fetch: async (input, init) => {
          const response = await fetch(input, init);

          if (response.ok) {
            const returnedConversationId =
              response.headers.get("X-Conversation-Id");

            if (!returnedConversationId) {
              throw new Error(
                "Conversation ID was not returned by the server. Open a new chat before continuing.",
              );
            }

            const isNewConversation = !conversationIdRef.current;

            if (
              conversationIdRef.current &&
              conversationIdRef.current !== returnedConversationId
            ) {
              throw new Error(
                "The server returned an unexpected conversation ID.",
              );
            }

            conversationIdRef.current = returnedConversationId;

            if (isNewConversation) {
              onConversationCreatedRef.current?.(returnedConversationId);

              void queryClient.invalidateQueries({
                queryKey: conversationKeys.all(workspaceId),
                exact: true,
              });
            }
          }

          return response;
        },
      }),
    [workspaceId, queryClient],
  );

  const chat = useChat({
    id: chatId,

    messages: initialMessages,

    transport,

    onFinish: () => {
      const currentConversationId = conversationIdRef.current;

      void queryClient.invalidateQueries({
        queryKey: conversationKeys.all(workspaceId),
        exact: true,
      });

      if (currentConversationId) {
        void queryClient.invalidateQueries({
          queryKey: conversationKeys.messages(
            workspaceId,
            currentConversationId,
          ),
          exact: true,
        });
      }
    },

    onError: (error) => {
      console.error("Workspace chat error:", error);
    },
  });

  async function sendWorkspaceMessage(text: string) {
    const content = text.trim();

    if (!content || !workspaceId) {
      return;
    }

    if (
      isSubmittingRef.current ||
      chat.status === "submitted" ||
      chat.status === "streaming"
    ) {
      return;
    }

    if (hasAttemptedFirstMessageRef.current && !conversationIdRef.current) {
      throw new Error(
        "The previous conversation could not be established. Please open a new chat.",
      );
    }

    isSubmittingRef.current = true;

    if (!conversationIdRef.current) {
      hasAttemptedFirstMessageRef.current = true;
    }

    onBusyChangeRef.current?.(true);

    try {
      await chat.sendMessage(
        {
          text: content,
        },
        {
          body: {
            ...(conversationIdRef.current
              ? {
                  conversationId: conversationIdRef.current,
                }
              : {}),

            model: settings.model,
            webSearch: settings.webSearch,
          },
        },
      );
    } finally {
      isSubmittingRef.current = false;

      onBusyChangeRef.current?.(false);
    }
  }

  const isLoading = chat.status === "submitted" || chat.status === "streaming";

  return {
    ...chat,
    sendWorkspaceMessage,
    isLoading,
  };
}
