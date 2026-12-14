"use client";

import { useSources } from "@/hooks/use-sources";

export default function SourceTest({ workspaceId }: { workspaceId: string }) {
  const { data: sources, isLoading, error } = useSources(workspaceId);

  if (isLoading) {
    return <p>Loading sources...</p>;
  }

  if (error) {
    return <p className="text-destructive">Error: {error.message}</p>;
  }

  return (
    <div className="rounded-xl border p-4">
      <h2 className="mb-3 font-semibold">Source API Test</h2>

      <pre className="overflow-auto text-xs">
        {JSON.stringify(sources, null, 2)}
      </pre>
    </div>
  );
}
