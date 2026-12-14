"use client";

import { useWorkspaces, useCreateWorkspace } from "@/hooks/use-workspaces";

export default function WorkspaceTest() {
  const { data: workspaces, isLoading, error } = useWorkspaces();

  const createWorkspace = useCreateWorkspace();

  if (isLoading) {
    return <p>Loading workspaces...</p>;
  }

  if (error) {
    return <p>Error: {error.message}</p>;
  }

  return (
    <div className="space-y-4 p-6">
      <h1 className="text-2xl font-bold">My Workspaces</h1>

      <button
        className="rounded-md bg-primary px-4 py-2 text-primary-foreground"
        disabled={createWorkspace.isPending}
        onClick={() =>
          createWorkspace.mutate({
            title: "My First Notebook",
            description: "Testing workspace creation",
            icon: "📚",
            defaultModel: "gpt-4o-mini",
          })
        }
      >
        {createWorkspace.isPending ? "Creating..." : "Create Test Workspace"}
      </button>

      {createWorkspace.isError && (
        <p className="text-destructive">{createWorkspace.error.message}</p>
      )}

      <pre className="overflow-auto rounded-lg border p-4">
        {JSON.stringify(workspaces, null, 2)}
      </pre>
    </div>
  );
}
