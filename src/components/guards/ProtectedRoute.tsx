"use client";

import { useEffect } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import type { Role } from "@/types";
import { AuthLoading } from "./AuthLoading";

interface ProtectedRouteProps {
  children: React.ReactNode;
  /** If provided, the user must have one of these roles. */
  roles?: Role[];
  /** Where to send unauthenticated users. Defaults to /login. */
  loginPath?: string;
  /** Custom loading label. */
  loadingLabel?: string;
}

/**
 * Client-side route guard for protected pages.
 *
 * IMPORTANT: While the session is loading we render a loading state and DO NOT
 * redirect. This prevents logged-in users from being bounced to /login on reload.
 */
export function ProtectedRoute({
  children,
  roles,
  loginPath = "/login",
  loadingLabel,
}: ProtectedRouteProps) {
  const { isLoading, isAuthenticated, user, isBlocked, role } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const redirectTarget = (() => {
    const qs = searchParams?.toString();
    const current = qs ? `${pathname}?${qs}` : pathname;
    return current || "/";
  })();

  useEffect(() => {
    if (isLoading) return;

    if (!isAuthenticated || !user) {
      const url = `${loginPath}?redirect=${encodeURIComponent(redirectTarget)}`;
      router.replace(url);
      return;
    }

    if (isBlocked) {
      router.replace("/unauthorized?reason=blocked");
      return;
    }

    if (roles && roles.length > 0 && (!role || !roles.includes(role))) {
      router.replace("/unauthorized");
    }
  }, [isLoading, isAuthenticated, user, isBlocked, role, roles, router, loginPath, redirectTarget]);

  // While loading, or while redirecting, show a stable loading state.
  if (isLoading) {
    return <AuthLoading label={loadingLabel} />;
  }

  if (!isAuthenticated || !user) {
    return <AuthLoading label="Redirecting to login..." />;
  }

  if (isBlocked) {
    return <AuthLoading label="Checking account status..." />;
  }

  if (roles && roles.length > 0 && (!role || !roles.includes(role))) {
    return <AuthLoading label="Checking permissions..." />;
  }

  return <>{children}</>;
}
