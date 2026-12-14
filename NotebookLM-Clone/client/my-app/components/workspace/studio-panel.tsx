import { Brain, FileText, ListChecks, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";

const studioTools = [
  {
    title: "Study Guide",
    description: "Generate structured notes",
    icon: FileText,
  },
  {
    title: "Mind Map",
    description: "Visualize connected ideas",
    icon: Brain,
  },
  {
    title: "Quiz",
    description: "Test your understanding",
    icon: ListChecks,
  },
];

export default function StudioPanel() {
  return (
    <section className="flex h-full min-h-0 flex-col overflow-hidden rounded-xl border bg-card p-4">
      {/* Header */}
      <div className="mb-3 flex shrink-0 items-center gap-2">
        <Sparkles className="size-5 text-primary" />

        <h2 className="font-semibold">Studio</h2>
      </div>

      {/* Description */}
      <p className="mb-3 shrink-0 text-xs text-muted-foreground">
        Turn your research into useful learning materials.
      </p>

      {/* Generation tools */}
      <div className="min-h-0 flex-1 space-y-2 overflow-y-auto pr-1">
        {studioTools.map((tool) => {
          const Icon = tool.icon;

          return (
            <Button
              key={tool.title}
              variant="outline"
              disabled
              className="h-auto w-full justify-start gap-3 whitespace-normal p-3 text-left"
            >
              <Icon className="size-5 shrink-0 text-primary" />

              <span className="flex min-w-0 flex-col items-start gap-1">
                <span className="text-sm font-medium">{tool.title}</span>

                <span className="text-xs text-muted-foreground">
                  {tool.description}
                </span>
              </span>
            </Button>
          );
        })}
      </div>
    </section>
  );
}
