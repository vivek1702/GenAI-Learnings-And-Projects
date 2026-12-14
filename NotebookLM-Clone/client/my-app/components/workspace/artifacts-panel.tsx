import { Layers, FolderOpen } from "lucide-react";

export default function ArtifactsPanel() {
  return (
    <section className="flex h-full min-h-0 flex-col rounded-xl border bg-card p-4">
      {/* Header */}
      <div className="mb-4 flex shrink-0 items-center justify-between">
        <div className="flex items-center gap-2">
          <Layers className="size-5 text-primary" />

          <h2 className="font-semibold">Artifacts</h2>
        </div>
      </div>

      <p className="shrink-0 text-xs text-muted-foreground">
        View and manage your generated learning materials.
      </p>

      {/* Empty state */}
      <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-3 overflow-y-auto py-4 text-center">
        <div className="rounded-xl bg-primary/10 p-3 text-primary">
          <FolderOpen className="size-6" />
        </div>

        <h3 className="text-sm font-medium">No artifacts yet</h3>

        <p className="max-w-52 text-xs text-muted-foreground">
          Generate a study guide, mind map or quiz using Studio.
        </p>
      </div>
    </section>
  );
}
