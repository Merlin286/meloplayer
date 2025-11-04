
"use client";

import { AuthProvider } from "@/contexts/auth-context";
import { useEffect } from 'react';
import { useRouter } from "next/navigation";

// This layout is now largely superseded by the popup on the main page.
// It can be kept minimal or even removed if /login and /signup routes are fully handled by the popup.
// For now, it just ensures AuthProvider wraps any direct access to these old routes.
export default function AuthRedirectLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();

  useEffect(() => {
    // If users somehow land on /login or /signup directly,
    // redirect them to the main page where the auth popup is.
    router.replace('/');
  }, [router]);

  return (
    <AuthProvider>
      {/* Render children briefly or a loading state while redirecting */}
      <div className="flex min-h-screen items-center justify-center">Loading...</div>
    </AuthProvider>
  );
}
