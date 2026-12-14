import type { ReactNode } from "react";

import AuthIntroduction from "@/components/auth/auth-introduction";
import { ModeToggle } from "@/components/ui/mode-toggle";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="relative min-h-screen bg-background">
      {/* Background decoration */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute -left-40 -top-40 size-96 rounded-full bg-primary/5 blur-3xl" />

        <div className="absolute -bottom-40 -right-40 size-96 rounded-full bg-primary/5 blur-3xl" />
      </div>

      {/* Theme toggle */}
      <div className="absolute right-6 top-6 z-20">
        <ModeToggle />
      </div>

      {/* Authentication layout */}
      <div className="relative mx-auto grid min-h-screen max-w-[1600px] grid-cols-1 gap-8 px-4 py-16 sm:px-8 lg:grid-cols-2 lg:items-stretch lg:px-10 lg:py-12 xl:gap-16">
        {/* Application introduction */}
        <div className="hidden lg:block">
          <AuthIntroduction />
        </div>

        {/* Authentication form */}
        <div className="flex flex-col items-center justify-center">
          {/* Mobile branding */}
          <div className="mb-8 text-center lg:hidden">
            <h1 className="text-3xl font-bold">
              Saar <span className="text-primary">Drishti</span>
            </h1>

            <p className="mt-2 text-sm text-muted-foreground">
              Your AI Research Workspace
            </p>
          </div>

          {children}

          {/* Footer */}
          <p className="mt-8 text-center text-xs text-muted-foreground">
            Saar Drishti — From information to insight.
          </p>
        </div>
      </div>
    </main>
  );
}
