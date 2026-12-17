"use client";

import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { AuthLoading } from "./AuthLoading";

function safeRedirect(target: string | null): string {
  if (!target) return "/";
  if (target.startsWith("/") && !target.startsWith("//")) return target;
  return "/";
}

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
