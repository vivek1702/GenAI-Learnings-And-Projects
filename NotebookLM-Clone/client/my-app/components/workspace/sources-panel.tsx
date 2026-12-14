"use client";

import { useState } from "react";
import {
  FileText,
  Globe,
  Video,
  FileCode,
  Type,
  Trash2,
  Loader2,
  Search,
} from "lucide-react";

import { useSources, useDeleteSource } from "@/hooks/use-sources";

import type { Source, SourceStatus, SourceType } from "@/types/source";

import AddSourceDialog from "./add-source-dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface SourcesPanelProps {
  workspaceId: string;
}

const sourceIcons: Record<SourceType, typeof FileText> = {
  PDF: FileText,
  WEBSITE: Globe,
  YOUTUBE: Video,
  TEXT: Type,
  MARKDOWN: FileCode,
};

const statusStyles: Record<SourceStatus, string> = {
  PENDING: "bg-muted text-muted-foreground",
  PROCESSING: "bg-blue-500/10 text-blue-500",
  READY: "bg-green-500/10 text-green-500",
  FAILED: "bg-destructive/10 text-destructive",
};

export default function SourcesPanel({ workspaceId }: SourcesPanelProps) {
  const [search, setSearch] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const { data: sources = [], isLoading, error } = useSources(workspaceId);

  const deleteSource = useDeleteSource(workspaceId);

  const filteredSources = sources.filter((source) =>
    source.title.toLowerCase().includes(search.toLowerCase()),
  );

  const handleDelete = async (source: Source) => {
    if (!window.confirm(`Delete "${source.title}"? This cannot be undone.`)) {
      return;
    }

    setDeletingId(source.id);

    try {
      await deleteSource.mutateAsync(source.id);
    } catch (error) {
      console.error("Failed to delete source:", error);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <section className="flex h-full min-h-0 flex-col overflow-hidden rounded-xl border bg-card p-4">
      <div className="mb-4 flex shrink-0 items-center justify-between">
        <h2 className="font-semibold">
          Sources{" "}
          <span className="text-sm text-muted-foreground">
            ({sources.length})
          </span>
        </h2>

        <FileText className="size-5 text-muted-foreground" />
      </div>

      <AddSourceDialog workspaceId={workspaceId} />

      {sources.length > 0 && (
        <div className="relative mt-4 shrink-0">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search sources..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="pl-9"
          />
        </div>
      )}

      {isLoading && (
        <div className="flex flex-1 items-center justify-center">
          <Loader2 className="size-6 animate-spin text-primary" />
        </div>
      )}

      {error && (
        <p className="mt-4 text-sm text-destructive">{error.message}</p>
      )}

      {!isLoading && !error && sources.length === 0 && (
        <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-3 overflow-y-auto py-3 text-center">
          <div className="rounded-xl bg-primary/10 p-4 text-primary">
            <FileText className="size-8" />
          </div>

          <h3 className="font-medium">No sources yet</h3>

          <p className="max-w-52 text-sm text-muted-foreground">
            Upload a PDF, import a website or YouTube video, or add your own
            notes.
          </p>

          <div className="flex gap-4 text-muted-foreground">
            <FileText className="size-5" />
            <Globe className="size-5" />
            <Video className="size-5" />
          </div>
        </div>
      )}

      {!isLoading && !error && filteredSources.length > 0 && (
        <div className="mt-4 min-h-0 flex-1 space-y-2 overflow-y-auto pr-1">
          {filteredSources.map((source) => {
            const Icon = sourceIcons[source.type];

            return (
              <div
                key={source.id}
                className="group flex items-center gap-3 rounded-lg border p-3 transition-colors hover:bg-accent/40"
              >
                <Icon className="size-5 shrink-0 text-primary" />

                <div className="min-w-0 flex-1">
                  <p
                    className="truncate text-sm font-medium"
                    title={source.title}
                  >
                    {source.title}
                  </p>

                  <Badge
                    variant="secondary"
                    className={`mt-1 text-[10px] ${statusStyles[source.status]}`}
                  >
                    {source.status}
                  </Badge>
                </div>

                <Button
                  variant="ghost"
                  size="icon"
                  disabled={deletingId === source.id}
                  onClick={() => handleDelete(source)}
                  title="Delete source"
                  aria-label={`Delete ${source.title}`}
                  className="shrink-0 text-muted-foreground hover:text-destructive"
                >
                  {deletingId === source.id ? (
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

      {!isLoading &&
        !error &&
        sources.length > 0 &&
        filteredSources.length === 0 && (
          <p className="mt-8 text-center text-sm text-muted-foreground">
            No sources match your search.
          </p>
        )}

      {deleteSource.isError && (
        <p role="alert" className="mt-3 text-xs text-destructive">
          Failed to delete source: {deleteSource.error.message}
        </p>
      )}
    </section>
  );
}
