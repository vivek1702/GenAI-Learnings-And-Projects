"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { apiClient } from "@/lib/api-client";

import type {
  Workspace,
  CreateWorkspaceInput,
  UpdateWorkspaceInput,
} from "@/types/workspace";

const WORKSPACES_ENDPOINT = "/api/workspaces";

export const workspaceKeys = {
  all: ["workspaces"] as const,
  detail: (id: string) => ["workspaces", id] as const,
};

// GET /api/workspaces
export function useWorkspaces() {
  return useQuery({
    queryKey: workspaceKeys.all,
    queryFn: () => apiClient<Workspace[]>(WORKSPACES_ENDPOINT),
  });
}

// GET /api/workspaces/:workspaceId
export function useWorkspace(workspaceId: string) {
  return useQuery({
    queryKey: workspaceKeys.detail(workspaceId),
    queryFn: () =>
      apiClient<Workspace>(
        `${WORKSPACES_ENDPOINT}/${encodeURIComponent(workspaceId)}`,
      ),
    enabled: Boolean(workspaceId),
  });
}

// POST /api/workspaces
export function useCreateWorkspace() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateWorkspaceInput) =>
      apiClient<Workspace>(WORKSPACES_ENDPOINT, {
        method: "POST",
        body: JSON.stringify(input),
      }),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: workspaceKeys.all,
      });
    },
  });
}

// PATCH /api/workspaces/:workspaceId
export function useUpdateWorkspace() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      workspaceId,
      input,
    }: {
      workspaceId: string;
      input: UpdateWorkspaceInput;
    }) =>
      apiClient<Workspace>(
        `${WORKSPACES_ENDPOINT}/${encodeURIComponent(workspaceId)}`,
        {
          method: "PATCH",
          body: JSON.stringify(input),
        },
      ),

    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: workspaceKeys.all,
      });

      queryClient.invalidateQueries({
        queryKey: workspaceKeys.detail(variables.workspaceId),
      });
    },
  });
}

// DELETE /api/workspaces/:workspaceId
export function useDeleteWorkspace() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (workspaceId: string) =>
      apiClient<void>(
        `${WORKSPACES_ENDPOINT}/${encodeURIComponent(workspaceId)}`,
        {
          method: "DELETE",
        },
      ),

    onSuccess: (_, workspaceId) => {
      queryClient.removeQueries({
        queryKey: workspaceKeys.detail(workspaceId),
      });

      queryClient.invalidateQueries({
        queryKey: workspaceKeys.all,
      });
    },
  });
}
