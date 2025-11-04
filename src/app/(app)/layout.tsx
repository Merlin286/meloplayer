
"use client";

import { AppShell } from "@/components/layout/app-shell";
import { AuthProvider } from "@/contexts/auth-context";
import { useAuth } from "@/hooks/use-auth";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { PlayerProvider } from "@/contexts/player-context";

function AuthenticatedLayout({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      router.push("/"); // Redirect to landing page if not authenticated
    }
  }, [isAuthenticated, loading, router]);

  if (loading || !isAuthenticated) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
            <div className="h-16 w-16 animate-pulse rounded-full bg-primary/20"></div>
            <p className="text-muted-foreground">Loading Your Experience...</p>
        </div>
      </div>
    );
  }

  return <AppShell>{children}</AppShell>;
}


export default function AppLayout({ children }: { children:React.ReactNode }) {
  return (
    <AuthProvider>
      <PlayerProvider>
        <AuthenticatedLayout>{children}</AuthenticatedLayout>
      </PlayerProvider>
    </AuthProvider>
  );
}
