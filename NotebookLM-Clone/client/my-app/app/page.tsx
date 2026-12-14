"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

import { authClient } from "@/lib/auth-client";

export default function Home() {
  const router = useRouter();

  const { data: session, isPending, error } = authClient.useSession();

  useEffect(() => {
    if (isPending || error) return;

    if (session) {
      router.replace("/dashboard");
    } else {
      router.replace("/sign-in");
    }
  }, [session, isPending, error, router]);

  if (error) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-3">
        <h1 className="text-lg font-semibold">Unable to load session</h1>

        <p className="text-sm text-muted-foreground">
          Please refresh the page and try again.
        </p>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4">
      <Loader2 className="size-8 animate-spin text-primary" />

      <h1 className="text-xl font-bold">
        Saar <span className="text-primary">Drishti</span>
      </h1>

      <p className="text-sm text-muted-foreground">
        {isPending ? "Checking your session..." : "Redirecting..."}
      </p>
    </main>
  );
}
