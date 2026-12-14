"use client";

import DashboardHeader from "@/components/dashboard/dashboard-header";
import { authClient } from "@/lib/auth-client";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();

  const { data: session, isPending, error } = authClient.useSession();

  useEffect(() => {
    if (!isPending && !error && !session) {
      router.replace("/sign-in");
    }
  }, [session, isPending, error, router]);

  if (isPending) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        Loading dashboard...
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        Unable to verify your session.
      </div>
    );
  }

  if (!session) {
    return null;
  }

  return (
    <div className="flex min-h-dvh flex-col bg-background text-foreground">
      <div className="shrink-0">
        <DashboardHeader />
      </div>

      <div className="flex min-h-0 flex-1 flex-col">{children}</div>
    </div>
  );
}
