"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { GitCompareArrows, X } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { SafeImage } from "@/components/shared/SafeImage";
import { cn } from "@/lib/utils";
import { MAX_COMPARE_ITEMS, useCompare } from "@/store/compare";

export function CompareBar() {
  const pathname = usePathname();
  const [hydrated, setHydrated] = useState(false);
  const items = useCompare((state) => state.items);
  const remove = useCompare((state) => state.remove);
  const clear = useCompare((state) => state.clear);

  useEffect(() => {
    setHydrated(true);
  }, []);

  if (!hydrated || pathname === "/compare" || items.length === 0) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-50 flex justify-center px-3 pb-3 sm:pb-5">
      <div className="flex w-full max-w-3xl flex-wrap items-center gap-3 rounded-2xl border border-border bg-card/95 p-3 shadow-xl backdrop-blur">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <GitCompareArrows className="size-5 shrink-0 text-primary" aria-hidden="true" />
          <div className="flex min-w-0 flex-1 items-center gap-2 overflow-x-auto">
            {items.map((item) => (
              <div
                key={item.id}
                className="flex shrink-0 items-center gap-2 rounded-lg border bg-background px-2 py-1.5"
              >
                <div className="size-8 shrink-0 overflow-hidden rounded bg-muted">
                  <SafeImage
                    src={item.thumbnail}
                    alt={item.name}
                    className="h-full w-full object-cover"
                  />
                </div>
                <span className="max-w-24 truncate text-xs font-medium" title={item.name}>
                  {item.name}
                </span>
                <button
                  type="button"
                  aria-label={`Remove ${item.name} from comparison`}
                  onClick={() => remove(item.id)}
                  className="rounded-md p-1 text-muted-foreground transition-colors enabled:hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:text-muted-foreground"
                >
                  <X className="size-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="whitespace-nowrap text-xs text-muted-foreground">
            {items.length}/{MAX_COMPARE_ITEMS}
          </span>
          <Button variant="ghost" size="sm" onClick={clear} className="h-10">
            Clear
          </Button>
          <Link
            href="/compare"
            className={cn(buttonVariants({ size: "sm" }), "h-10 whitespace-nowrap px-4")}
          >
            Compare
          </Link>
        </div>
      </div>
    </div>
  );
}
