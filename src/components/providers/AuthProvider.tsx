"use client";

import React, { createContext, useCallback, useContext, useMemo } from "react";
import { authClient } from "@/lib/auth-client";
import type { AuthUser, Role, Session } from "@/types";

export interface AuthContextValue {
  user: AuthUser | null;
  session: Session | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  role: Role | null;
  isBlocked: boolean;
  refetch: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function normalizeRole(value: unknown): Role | null {
  return value === "admin" || value === "seller" || value === "buyer" ? value : null;
}

function normalizeUser(raw: unknown): AuthUser | null {
  if (!raw || typeof raw !== "object") return null;
  const u = raw as Record<string, unknown>;
  const id = typeof u.id === "string" ? u.id : typeof u._id === "string" ? u._id : null;
  const email = typeof u.email === "string" ? u.email : null;
  if (!id || !email) return null;

  const role = normalizeRole(u.role) ?? "buyer";
  return {
    ...(u as object),
    id,
    name: typeof u.name === "string" ? u.name : "",
    email,
    emailVerified: Boolean(u.emailVerified),
    image: typeof u.image === "string" ? u.image : (u.image as string | null | undefined),
    role,
    status: typeof u.status === "string" ? u.status : undefined,
  } as AuthUser;
}

function computeBlocked(user: AuthUser | null): boolean {
  if (!user) return false;
  return (
    user.isBlocked === true ||
    user.blocked === true ||
    user.status === "blocked" ||
    user.isActive === false ||
    (user as Record<string, unknown>).active === false
  );
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { data, isPending, refetch } = authClient.useSession();

  const value = useMemo<AuthContextValue>(() => {
    const user = normalizeUser(data?.user ?? null);
    const session = (data?.session as Session | null | undefined) ?? null;
    const role = user ? normalizeRole(user.role) ?? "buyer" : null;
    return {
      user,
      session,
      isLoading: isPending,
      isAuthenticated: Boolean(user && session),
      role,
      isBlocked: computeBlocked(user),
      refetch: async () => {
        await refetch();
      },
    };
  }, [data, isPending, refetch]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuthContext(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuthContext must be used within an AuthProvider");
  }
  return ctx;
}
