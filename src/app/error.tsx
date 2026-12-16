"use client";

import { useEffect } from "react";
import { AlertTriangle, RefreshCcw, Home } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log for debugging; avoid crashing the UI.
    console.error("Application error:", error);
  }, [error]);

  return (
    <div className="flex min-h-[70vh] w-full items-center justify-center px-6 py-16">
      <div className="mx-auto w-full max-w-lg rounded-2xl border border-border bg-card p-8 text-center shadow-sm">
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
          <AlertTriangle className="h-7 w-7" aria-hidden="true" />
        </div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-primary">Something went wrong</p>
        <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          We hit an unexpected bump
        </h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          An error occurred while loading this page. You can try again, or head back home.
        </p>
        {error?.digest ? (
          <p className="mt-3 text-xs text-muted-foreground">Error reference: {error.digest}</p>
        ) : null}
        <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Button onClick={reset} className="min-w-36">
            <RefreshCcw className="h-4 w-4" aria-hidden="true" />
            Try again
          </Button>
          <Button variant="outline" className="min-w-36" render={<Link href="/" />}>
            <Home className="h-4 w-4" aria-hidden="true" />
            Go home
          </Button>
        </div>
      </div>
    </div>
  );
}
