"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuthContext } from "@/components/providers/AuthProvider";

export default function DashboardRedirect() {
  const router = useRouter();
  const { isLoading, isAuthenticated, role, isBlocked } = useAuthContext();

  useEffect(() => {
    if (isLoading) return;
    if (!isAuthenticated) return router.replace("/login?redirect=/dashboard");
    if (isBlocked) return router.replace("/unauthorized");
    router.replace(`/dashboard/${role ?? "buyer"}`);
  }, [isLoading, isAuthenticated, role, isBlocked, router]);

  return <div className="mx-auto max-w-4xl px-4 py-16">Loading...</div>;
}