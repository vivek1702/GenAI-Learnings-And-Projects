"use client";

import Link from "next/link";
import { ArrowLeft, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Workspace } from "@/types/workspace";

interface WorkspaceHeaderProps {
  workspace: Workspace;
}

export default function WorkspaceHeader({ workspace }: WorkspaceHeaderProps) {
  return (
    <header className="flex items-center justify-between border-b pb-4">
      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          nativeButton={false}
          render={<Link href="/dashboard" />}
        >
          <ArrowLeft className="size-4" />
        </Button>

        <div className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-2xl">
          {workspace.icon || <BookOpen className="size-5 text-primary" />}
        </div>

        <div>
          <h1 className="text-xl font-semibold">{workspace.title}</h1>
          <p className="text-xs text-muted-foreground">
            {workspace.description || "Your AI research notebook"}
          </p>
        </div>
      </div>
    </header>
  );
}
