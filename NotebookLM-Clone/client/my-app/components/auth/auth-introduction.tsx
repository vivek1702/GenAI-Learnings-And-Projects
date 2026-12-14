import {
  BookOpen,
  FileText,
  Globe,
  Video,
  Brain,
  Library,
  Sparkles,
} from "lucide-react";

const features = [
  {
    icon: FileText,
    title: "Chat with your documents",
    description: "Upload PDFs and ask questions about your documents.",
  },
  {
    icon: Globe,
    title: "Research websites",
    description: "Import web content and explore information with AI.",
  },
  {
    icon: Video,
    title: "Learn from YouTube",
    description: "Explore and summarize accessible video transcripts.",
  },
  {
    icon: Brain,
    title: "Intelligent conversations",
    description: "Get context-aware answers using your research sources.",
  },
  {
    icon: Library,
    title: "Personal research workspaces",
    description: "Organize your sources and conversations in one place.",
  },
];

export default function AuthIntroduction() {
  return (
    <section className="relative flex h-full flex-col justify-center overflow-hidden rounded-3xl border border-primary/20 bg-card p-8 lg:p-12 xl:p-16">
      {/* Decorative background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,var(--primary),transparent_65%)] opacity-[0.07]"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 -top-32 size-96 rounded-full bg-primary/10 blur-3xl"
      />

      <div className="relative z-10">
        {/* Application branding */}
        <div className="mb-10 flex items-center gap-3">
          <div className="flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <BookOpen className="size-7" />
          </div>

          <div>
            <h2 className="text-xl font-bold">
              Saar <span className="text-primary">Drishti</span>
            </h2>

            <p className="text-xs text-muted-foreground">
              AI Research Workspace
            </p>
          </div>
        </div>

        {/* Introduction */}
        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1.5 text-xs font-medium text-primary">
          <Sparkles className="size-3.5" />
          Research. Learn. Explore.
        </div>

        <h1 className="max-w-xl text-4xl font-bold leading-tight tracking-tight xl:text-5xl">
          Your knowledge.
          <br />
          <span className="text-primary">Powered by AI.</span>
        </h1>

        <p className="mt-5 max-w-lg text-sm leading-relaxed text-muted-foreground lg:text-base">
          Transform your documents, websites and research materials into
          meaningful conversations with an intelligent AI research assistant.
        </p>

        {/* Application features */}
        <div className="mt-10 space-y-5">
          {features.map((feature) => {
            const Icon = feature.icon;

            return (
              <div key={feature.title} className="flex items-start gap-4">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Icon className="size-5" />
                </div>

                <div>
                  <h3 className="text-sm font-semibold">{feature.title}</h3>

                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                    {feature.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Application philosophy */}
        <div className="mt-10 border-t pt-6">
          <div className="flex items-center gap-2">
            <Sparkles className="size-5 text-primary" />

            <h3 className="text-base font-semibold">
              From information to insight.
            </h3>
          </div>

          <p className="mt-3 max-w-lg text-sm leading-relaxed text-muted-foreground">
            Less searching. More understanding. All your research in one
            intelligent workspace.
          </p>
        </div>
      </div>
    </section>
  );
}
