"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useAuthContext } from "@/components/providers/AuthProvider";
import { api, endpoints } from "@/lib/api";
import type { ApiResponse } from "@/types";

type Application = {
  status: "pending" | "approved" | "rejected";
  storeName: string;
  storeDescription: string;
  rejectionReason?: string;
};

export default function BecomeSellerPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading, role, refetch } = useAuthContext();

  const [app, setApp] = useState<Application | null>(null);
  const [appLoading, setAppLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await api.get<ApiResponse<Application | null>>(
        endpoints.seller.application
      );
      setApp(res.data);
    } catch {
      setApp(null);
    } finally {
      setAppLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isLoading) return;

    if (!isAuthenticated) {
      router.replace("/login?redirect=/become-seller");
      return;
    }

    load();
  }, [isLoading, isAuthenticated, router, load]);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;

    const form = e.currentTarget;
    const body = Object.fromEntries(new FormData(form));

    setBusy(true);

    try {
      await api.post(endpoints.seller.apply, body);

      toast.success("Application submitted successfully!");
      form.reset();

      await load();
      await refetch();
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  if (isLoading || !isAuthenticated) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16">
        Loading...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="font-heading text-3xl font-bold">
        Become a seller
      </h1>

      {appLoading ? (
        <div className="mt-6 space-y-4" aria-busy="true" aria-label="Loading application status">
          <div className="h-28 animate-pulse rounded-xl border bg-muted/40" />
          <div className="h-10 animate-pulse rounded-lg border bg-muted/40" />
          <div className="h-24 animate-pulse rounded-lg border bg-muted/40" />
          <div className="h-10 w-40 animate-pulse rounded-lg bg-muted/40" />
        </div>
      ) : role === "seller" || app?.status === "approved" ? (
        <div className="mt-6 rounded-xl border p-5">
          <Badge>Approved</Badge>
          <p className="mt-3 font-semibold">
            You are a seller!
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            You can now manage your store and upload digital products.
          </p>
          <Button className="mt-4" onClick={() => router.push("/dashboard/seller")}>
            Go to Seller Dashboard
          </Button>
        </div>
      ) : app?.status === "pending" ? (
        <div className="mt-6 rounded-xl border p-5">
          <Badge>Pending</Badge>
          <p className="mt-3 font-semibold">{app.storeName}</p>
          <p className="text-sm text-muted-foreground">
            Your application is under review.
          </p>
        </div>
      ) : (
        <>
          {app?.status === "rejected" && (
            <div className="mt-6 rounded-xl border border-destructive p-4">
              <Badge variant="destructive">Rejected</Badge>
              <p className="mt-2 text-sm">
                {app.rejectionReason || "You can apply again."}
              </p>
            </div>
          )}

          <form onSubmit={submit} className="mt-6 space-y-4">
            <Input
              name="storeName"
              placeholder="Store name"
              required
              minLength={3}
              maxLength={60}
            />

            <Textarea
              name="storeDescription"
              placeholder="Describe your store"
              rows={4}
              required
              minLength={20}
              maxLength={1000}
            />

            <Input
              name="contactPhone"
              type="tel"
              placeholder="Contact phone number"
              required
            />

            <Input
              name="portfolioUrl"
              type="url"
              placeholder="Portfolio URL (optional)"
            />

            <Textarea
              name="experience"
              placeholder="Your experience (optional)"
              rows={3}
            />

            <Input
              name="productTypes"
              placeholder="What products will you sell? (optional)"
            />

            <Button type="submit" disabled={busy}>
              {busy && (
                <span className="mr-2 size-4 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden="true" />
              )}
              {busy ? "Submitting..." : "Submit application"}
            </Button>
          </form>
        </>
      )}
    </div>
  );
}