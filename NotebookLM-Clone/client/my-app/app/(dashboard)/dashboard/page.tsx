"use client";

import { useWorkspaces } from "@/hooks/use-workspaces";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Plus, BookOpen, Loader2 } from "lucide-react";
import CreateWorkspaceDialog from "@/components/dashboard/create-workspace-dialog";

export default function DashboardPage() {
  const { data: workspaces = [], isLoading, error } = useWorkspaces();

  return (
    <main className="mx-auto max-w-7xl px-6 py-10">
      <div className="mb-10 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">My Notebooks</h1>
          <p className="mt-2 text-muted-foreground">
            Organize your sources, research, and AI conversations.
          </p>
        </div>

        <CreateWorkspaceDialog />
      </div>

      {isLoading && (
        <div className="flex justify-center py-20">
          <Loader2 className="size-8 animate-spin text-primary" />
        </div>
      )}

      {error && (
        <p className="text-destructive">
          Failed to load notebooks: {error.message}
        </p>
      )}

      {!isLoading && !error && workspaces.length === 0 && (
        <div className="flex flex-col items-center rounded-xl border border-dashed p-16 text-center">
          <BookOpen className="mb-4 size-12 text-muted-foreground" />
          <h2 className="text-xl font-semibold">No notebooks yet</h2>
          <p className="mt-2 text-muted-foreground">
            Create your first notebook to get started.
          </p>
        </div>
      )}

      {!isLoading && !error && workspaces.length > 0 && (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {workspaces.map((workspace) => (
            <Link
              key={workspace.id}
              href={`/workspace/${workspace.id}`}
              className="rounded-xl border bg-card p-6 transition-colors hover:border-primary"
            >
              <div className="mb-4 text-4xl">{workspace.icon || "📚"}</div>

              <h2 className="text-lg font-semibold">{workspace.title}</h2>

              <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">
                {workspace.description || "No description"}
              </p>

              <p className="mt-6 text-xs text-muted-foreground">
                Updated {new Date(workspace.updatedAt).toLocaleDateString()}
              </p>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}
