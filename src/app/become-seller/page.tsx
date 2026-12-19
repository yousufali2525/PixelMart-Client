"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
      <div className="mx-auto flex max-w-2xl items-center justify-center px-4 py-16 text-sm text-muted-foreground">
        Loading...
      </div>
    );
  }

  return (
    <main className="flex min-h-[calc(100vh-4rem)] items-start justify-center bg-gradient-to-b from-background via-background to-surface px-4 py-10 sm:px-6 sm:py-16">
      <Card className="w-full max-w-[640px] gap-5 rounded-2xl py-6 sm:px-1">
        <CardHeader>
          <CardTitle className="font-heading text-2xl font-bold sm:text-3xl">
            Become a seller
          </CardTitle>
          <CardDescription>
            Tell us about your store. Our team reviews every application.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {appLoading ? (
            <div className="space-y-4" aria-busy="true" aria-label="Loading application status">
              <div className="h-28 animate-pulse rounded-xl border bg-muted/40" />
              <div className="h-10 animate-pulse rounded-lg border bg-muted/40" />
              <div className="h-24 animate-pulse rounded-lg border bg-muted/40" />
              <div className="h-10 w-40 animate-pulse rounded-lg bg-muted/40" />
            </div>
          ) : role === "seller" || app?.status === "approved" ? (
            <div className="rounded-xl border border-border bg-muted/20 p-5">
              <Badge>Approved</Badge>
              <p className="mt-3 font-semibold text-foreground">
                You are a seller!
              </p>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                You can now manage your store and upload digital products.
              </p>
              <Button className="mt-4 w-full sm:w-auto" onClick={() => router.push("/dashboard/seller")}>
                Go to Seller Dashboard
              </Button>
            </div>
          ) : app?.status === "pending" ? (
            <div className="rounded-xl border border-border bg-muted/20 p-5">
              <Badge>Pending</Badge>
              <p className="mt-3 break-words font-semibold text-foreground">{app.storeName}</p>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                Your application is under review.
              </p>
            </div>
          ) : (
            <>
              {app?.status === "rejected" && (
                <div className="mb-6 rounded-xl border border-destructive/40 bg-destructive/5 p-4">
                  <Badge variant="destructive">Rejected</Badge>
                  <p className="mt-2 break-words text-sm leading-6 text-foreground">
                    {app.rejectionReason || "You can apply again."}
                  </p>
                </div>
              )}

              <form onSubmit={submit} className="space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="storeName">
                    Store name
                    <span className="text-destructive" aria-hidden="true">*</span>
                  </Label>
                  <Input
                    id="storeName"
                    name="storeName"
                    placeholder="Store name"
                    required
                    minLength={3}
                    maxLength={60}
                    className="h-10"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="storeDescription">
                    Store description
                    <span className="text-destructive" aria-hidden="true">*</span>
                  </Label>
                  <Textarea
                    id="storeDescription"
                    name="storeDescription"
                    placeholder="Describe your store"
                    rows={4}
                    required
                    minLength={20}
                    maxLength={1000}
                    className="min-h-28"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="contactPhone">
                    Contact phone number
                    <span className="text-destructive" aria-hidden="true">*</span>
                  </Label>
                  <Input
                    id="contactPhone"
                    name="contactPhone"
                    type="tel"
                    placeholder="Contact phone number"
                    required
                    className="h-10"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="portfolioUrl">
                    Portfolio URL
                    <span className="font-normal text-muted-foreground">(optional)</span>
                  </Label>
                  <Input
                    id="portfolioUrl"
                    name="portfolioUrl"
                    type="url"
                    placeholder="Portfolio URL (optional)"
                    className="h-10"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="experience">
                    Experience
                    <span className="font-normal text-muted-foreground">(optional)</span>
                  </Label>
                  <Textarea
                    id="experience"
                    name="experience"
                    placeholder="Your experience (optional)"
                    rows={3}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="productTypes">
                    Products you will sell
                    <span className="font-normal text-muted-foreground">(optional)</span>
                  </Label>
                  <Input
                    id="productTypes"
                    name="productTypes"
                    placeholder="What products will you sell? (optional)"
                    className="h-10"
                  />
                </div>

                <Button type="submit" className="h-11 w-full" disabled={busy}>
                  {busy && (
                    <span className="mr-2 size-4 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden="true" />
                  )}
                  {busy ? "Submitting..." : "Submit application"}
                </Button>
              </form>
            </>
          )}
        </CardContent>
      </Card>
    </main>
  );
}