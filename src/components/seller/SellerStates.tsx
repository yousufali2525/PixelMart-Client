"use client";

import type { ReactNode } from "react";
import { AlertCircle, Inbox, Loader2, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

type SellerLoadingStateProps = {
  label?: string;
  rows?: number;
  className?: string;
};

export function SellerLoadingState({
  label = "Loading...",
  rows = 4,
  className,
}: SellerLoadingStateProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={label}
      className={cn("rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5", className)}
    >
      <span className="sr-only">{label}</span>
      <div className="mb-4 flex items-center gap-2 text-sm text-muted-foreground">
        <Loader2 className="size-4 animate-spin" aria-hidden="true" />
        {label}
      </div>
      <div className="space-y-3">
        {Array.from({ length: rows }).map((_, index) => (
          <div key={index} className="flex items-center gap-4">
            <Skeleton className="size-11 shrink-0 rounded-lg" />
            <div className="min-w-0 flex-1 space-y-2">
              <Skeleton className="h-4 w-1/3 max-w-48" />
              <Skeleton className="h-3 w-2/3 max-w-md" />
            </div>
            <Skeleton className="hidden h-6 w-20 shrink-0 rounded-full sm:block" />
          </div>
        ))}
      </div>
    </div>
  );
}

type SellerErrorStateProps = {
  title?: string;
  message: string;
  onRetry?: () => void;
  retrying?: boolean;
  className?: string;
};

export function SellerErrorState({
  title = "Something went wrong",
  message,
  onRetry,
  retrying = false,
  className,
}: SellerErrorStateProps) {
  return (
    <Card
      role="alert"
      className={cn("rounded-2xl border-destructive/30 py-0", className)}
    >
      <CardContent className="flex flex-col items-center justify-center gap-4 px-4 py-10 text-center sm:px-6">
        <div className="flex size-12 items-center justify-center rounded-2xl bg-destructive/10 text-destructive ring-1 ring-destructive/15">
          <AlertCircle className="size-6" aria-hidden="true" />
        </div>
        <div className="space-y-1">
          <h2 className="font-heading text-base font-semibold text-foreground">{title}</h2>
          <p className="max-w-md break-words text-sm leading-6 text-muted-foreground">{message}</p>
        </div>
        {onRetry ? (
          <Button variant="outline" onClick={onRetry} disabled={retrying}>
            {retrying ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <RefreshCw className="size-4" aria-hidden="true" />
            )}
            {retrying ? "Retrying..." : "Try again"}
          </Button>
        ) : null}
      </CardContent>
    </Card>
  );
}

type SellerEmptyStateProps = {
  icon?: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
  className?: string;
};

export function SellerEmptyState({
  icon,
  title,
  description,
  action,
  className,
}: SellerEmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-border bg-card/60 px-4 py-10 text-center sm:px-6",
        className
      )}
    >
      <div className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/15">
        {icon ?? <Inbox className="size-6" aria-hidden="true" />}
      </div>
      <div className="max-w-md space-y-1">
        <h2 className="font-heading text-base font-semibold text-foreground">{title}</h2>
        <p className="text-sm leading-6 text-muted-foreground">{description}</p>
      </div>
      {action ? (
        <div className="flex flex-wrap items-center justify-center gap-2">{action}</div>
      ) : null}
    </div>
  );
}
