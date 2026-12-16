"use client";

import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { AuthLoading } from "./AuthLoading";

function safeRedirect(target: string | null): string {
  if (!target) return "/";
  // Only allow internal paths to prevent open redirects.
  if (target.startsWith("/") && !target.startsWith("//")) return target;
  return "/";
}

/**
 * For auth pages (login/register). If the user is already signed in, send them
 * to the intended destination or home. Waits for session load to avoid flicker.
 */
export function GuestOnly({ children }: { children: React.ReactNode }) {
  const { isLoading, isAuthenticated, isBlocked } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    if (isLoading) return;
    if (isAuthenticated && !isBlocked) {
      const redirect = safeRedirect(searchParams?.get("redirect") ?? null);
      router.replace(redirect);
    }
    if (isAuthenticated && isBlocked) {
      router.replace("/unauthorized?reason=blocked");
    }
  }, [isLoading, isAuthenticated, isBlocked, router, searchParams]);

  if (isLoading) return <AuthLoading label="Loading..." />;
  if (isAuthenticated) return <AuthLoading label="Redirecting..." />;

  return <>{children}</>;
}
