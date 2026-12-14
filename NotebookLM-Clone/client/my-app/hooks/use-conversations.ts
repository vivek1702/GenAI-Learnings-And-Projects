"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

import { apiClient } from "@/lib/api-client";

import type {
  Conversation,
  ChatMessage,
  CreateConversationInput,
} from "@/types/chat";

// Query keys
export const conversationKeys = {
  all: (workspaceId: string) => ["conversations", workspaceId] as const,

  messages: (workspaceId: string, conversationId: string) =>
    ["conversations", workspaceId, conversationId, "messages"] as const,
};

// Fetch all conversations in a workspace
export function useConversations(workspaceId: string) {
  return useQuery({
    queryKey: conversationKeys.all(workspaceId),

    queryFn: () =>
      apiClient<Conversation[]>(`/api/workspaces/${workspaceId}/chats`),

    enabled: Boolean(workspaceId),
  });
}

// Create a new conversation
export function useCreateConversation(workspaceId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateConversationInput) =>
      apiClient<Conversation>(`/api/workspaces/${workspaceId}/chats`, {
        method: "POST",
        body: JSON.stringify(input),
      }),

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: conversationKeys.all(workspaceId),
        exact: true,
      });
    },
  });
}

// Fetch messages belonging to a conversation
export function useConversationMessages(
  workspaceId: string,
  conversationId: string,
) {
  return useQuery({
    queryKey: conversationKeys.messages(workspaceId, conversationId),

    queryFn: () =>
      apiClient<ChatMessage[]>(
        `/api/workspaces/${workspaceId}/chats/${conversationId}/messages`,
      ),

    enabled: Boolean(workspaceId && conversationId),
  });
}

// Delete a conversation
export function useDeleteConversation(workspaceId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (conversationId: string) =>
      apiClient<void>(
        `/api/workspaces/${workspaceId}/chats/${conversationId}`,
        {
          method: "DELETE",
        },
      ),

    onSuccess: async (_, conversationId) => {
      // Remove deleted conversation messages from cache
      queryClient.removeQueries({
        queryKey: conversationKeys.messages(workspaceId, conversationId),
        exact: true,
      });

      // Refresh conversation list
      await queryClient.invalidateQueries({
        queryKey: conversationKeys.all(workspaceId),
        exact: true,
      });
    },
  });
}
