"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { apiClient } from "@/lib/api-client";

import type {
  Source,
  ListSourcesQuery,
  CreateSourceInput,
  ImportWebsiteInput,
  ImportYoutubeInput,
  UploadPdfInput,
} from "@/types/source";

const sourcesEndpoint = (workspaceId: string) =>
  `/api/workspaces/${encodeURIComponent(workspaceId)}/sources`;

export const sourceKeys = {
  all: (workspaceId: string) => ["sources", workspaceId] as const,

  list: (workspaceId: string, filters: ListSourcesQuery) =>
    ["sources", workspaceId, "list", filters] as const,

  detail: (workspaceId: string, sourceId: string) =>
    ["sources", workspaceId, "detail", sourceId] as const,
};

// GET /api/workspaces/:workspaceId/sources
export function useSources(
  workspaceId: string,
  filters: ListSourcesQuery = {},
) {
  const params = new URLSearchParams();

  if (filters.q) params.set("q", filters.q);
  if (filters.type) params.set("type", filters.type);
  if (filters.status) params.set("status", filters.status);

  const queryString = params.toString();

  return useQuery({
    refetchInterval: (query) => {
      const sources = query.state.data;

      if (
        sources?.some(
          (source) =>
            source.status === "PENDING" || source.status === "PROCESSING",
        )
      ) {
        return 3000;
      }

      return false;
    },
    queryKey: sourceKeys.list(workspaceId, filters),
    queryFn: () =>
      apiClient<Source[]>(
        `${sourcesEndpoint(workspaceId)}${
          queryString ? `?${queryString}` : ""
        }`,
      ),
    enabled: Boolean(workspaceId),
  });
}

// GET /api/workspaces/:workspaceId/sources/:sourceId
export function useSource(workspaceId: string, sourceId: string) {
  return useQuery({
    queryKey: sourceKeys.detail(workspaceId, sourceId),
    queryFn: () =>
      apiClient<Source>(
        `${sourcesEndpoint(workspaceId)}/${encodeURIComponent(sourceId)}`,
      ),
    enabled: Boolean(workspaceId && sourceId),
  });
}

// POST /api/workspaces/:workspaceId/sources
export function useCreateSource(workspaceId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateSourceInput) =>
      apiClient<Source>(sourcesEndpoint(workspaceId), {
        method: "POST",
        body: JSON.stringify(input),
      }),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: sourceKeys.all(workspaceId),
      });
    },
  });
}

// POST /api/workspaces/:workspaceId/sources/upload
export function useUploadPdf(workspaceId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ file, title }: UploadPdfInput) => {
      const formData = new FormData();

      formData.append("file", file);

      if (title?.trim()) {
        formData.append("title", title.trim());
      }

      return apiClient<Source>(`${sourcesEndpoint(workspaceId)}/upload`, {
        method: "POST",
        body: formData,
      });
    },

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: sourceKeys.all(workspaceId),
      });
    },
  });
}

// POST /api/workspaces/:workspaceId/sources/import/website
export function useImportWebsite(workspaceId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: ImportWebsiteInput) =>
      apiClient<Source>(`${sourcesEndpoint(workspaceId)}/import/website`, {
        method: "POST",
        body: JSON.stringify(input),
      }),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: sourceKeys.all(workspaceId),
      });
    },
  });
}

// POST /api/workspaces/:workspaceId/sources/import/youtube
export function useImportYoutube(workspaceId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: ImportYoutubeInput) =>
      apiClient<Source>(`${sourcesEndpoint(workspaceId)}/import/youtube`, {
        method: "POST",
        body: JSON.stringify(input),
      }),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: sourceKeys.all(workspaceId),
      });
    },
  });
}

// DELETE /api/workspaces/:workspaceId/sources/:sourceId
export function useDeleteSource(workspaceId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (sourceId: string) =>
      apiClient<void>(
        `${sourcesEndpoint(workspaceId)}/${encodeURIComponent(sourceId)}`,
        {
          method: "DELETE",
        },
      ),

    onSuccess: (_, sourceId) => {
      queryClient.removeQueries({
        queryKey: sourceKeys.detail(workspaceId, sourceId),
      });

      queryClient.invalidateQueries({
        queryKey: sourceKeys.all(workspaceId),
      });
    },
  });
}

// POST /api/workspaces/:workspaceId/sources/bulk-delete
export function useBulkDeleteSources(workspaceId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (sourceIds: string[]) =>
      apiClient<void>(`${sourcesEndpoint(workspaceId)}/bulk-delete`, {
        method: "POST",
        body: JSON.stringify({ sourceIds }),
      }),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: sourceKeys.all(workspaceId),
      });
    },
  });
}
