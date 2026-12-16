"use client";

import { Loader2 } from "lucide-react";

export function AuthLoading({ label = "Checking your session..." }: { label?: string }) {
  return (
    <div className="flex min-h-[50vh] w-full items-center justify-center px-6 py-16">
      <div className="flex flex-col items-center gap-4 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <Loader2 className="h-6 w-6 animate-spin" aria-hidden="true" />
        </div>
        <div className="space-y-1">
          <p className="text-sm font-medium text-foreground">{label}</p>
          <p className="text-xs text-muted-foreground">Just a moment.</p>
        </div>
      </div>
    </div>
  );
}
