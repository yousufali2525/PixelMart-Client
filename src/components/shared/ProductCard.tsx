"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { GitCompareArrows, Star } from "lucide-react";
import { toast } from "sonner";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { useCompare } from "@/store/compare";
import { SafeImage } from "./SafeImage";
import { WishlistButton } from "./WishlistButton";
import type { Product } from "@/types";

interface ProductCardProps {
  product: Product;
  className?: string;
  action?: React.ReactNode;
  href?: string;
}

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const STAR_SLOTS = [0, 1, 2, 3, 4];

export function ProductCard({ product, className, action, href }: ProductCardProps) {
  const link = href ?? `/products/${product.id}`;
  const [hydrated, setHydrated] = useState(false);
  const compare = useCompare();

  useEffect(() => {
    setHydrated(true);
  }, []);

  const inCompare = hydrated && compare.items.some((item) => item.id === product.id);
  const categoryLabel =
    product.categoryName?.trim() || product.category?.trim() || "Uncategorized";
  const sellerName = product.sellerName?.trim() || "Unknown seller";
  const reviewCount = Math.max(0, Number(product.reviewCount ?? 0));
  const rawRating = Number(product.averageRating ?? product.rating ?? 0);
  const averageRating = reviewCount > 0 && Number.isFinite(rawRating)
    ? Math.min(5, Math.max(0, rawRating))
    : 0;
  const filledStars = Math.round(averageRating);
  const hasDiscount = product.discountPrice != null;
  const finalPrice = hasDiscount ? product.discountPrice! : product.price;
  const discountPercent =
    hasDiscount && product.price > 0
      ? Math.round(((product.price - product.discountPrice!) / product.price) * 100)
      : 0;

  function handleCompare() {
    const result = compare.toggle(product);
    if (result === "limit") {
      toast.info("You can compare up to 3 products at a time");
    } else if (result === "added") {
      toast.success("Added to comparison");
    } else {
      toast.success("Removed from comparison");
    }
  }

  return (
    <Card
      className={cn(
        "group flex h-full flex-col gap-0 overflow-hidden rounded-2xl border border-border bg-card py-0 shadow-sm ring-0 transition-all duration-200 ease-out hover:-translate-y-1 hover:shadow-lg",
        className
      )}
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-t-2xl bg-muted">
        <Link href={link} className="block h-full w-full overflow-hidden" aria-label={product.name}>
          <SafeImage
            src={product.thumbnail}
            alt={product.name}
            className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.04]"
          />
        </Link>

        <span className="pointer-events-none absolute left-3 top-3 max-w-[calc(100%-6.5rem)] truncate rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold leading-none text-[#0f4c4a] shadow-sm backdrop-blur-sm">
          {categoryLabel}
        </span>

        <div className="absolute right-3 top-3 flex items-center gap-1.5">
          <WishlistButton product={product} />
          <button
            type="button"
            aria-label={inCompare ? "Remove from comparison" : "Add to comparison"}
            title={inCompare ? "Remove from comparison" : "Add to comparison"}
            onClick={handleCompare}
            className={cn(
              "flex size-8 items-center justify-center rounded-full bg-white/95 text-muted-foreground shadow-md ring-1 ring-black/5 backdrop-blur-sm transition-colors enabled:hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:text-muted-foreground",
              inCompare && "text-primary"
            )}
          >
            <GitCompareArrows className="size-4" aria-hidden="true" />
          </button>
        </div>

        {discountPercent > 0 ? (
          <span className="absolute bottom-3 left-3 rounded-full bg-primary px-2 py-0.5 text-xs font-bold leading-none text-primary-foreground shadow-sm">
            -{discountPercent}%
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <h3 className="line-clamp-2 min-h-11 font-heading text-base font-semibold leading-snug text-foreground">
          <Link href={link} className="transition-colors hover:text-primary">
            {product.name}
          </Link>
        </h3>
        <p className="truncate text-xs text-muted-foreground">by {sellerName}</p>
        <div
          className="mt-auto flex flex-wrap items-center gap-x-1.5 gap-y-1 pt-1"
          aria-label={
            reviewCount > 0
              ? `Rated ${averageRating.toFixed(1)} out of 5 from ${reviewCount} reviews`
              : "No reviews yet"
          }
        >
          <span className="flex items-center gap-0.5" aria-hidden="true">
            {STAR_SLOTS.map((slot) => (
              <Star
                key={slot}
                className={cn(
                  "size-3.5",
                  slot < filledStars
                    ? "fill-amber-400 text-amber-400"
                    : "fill-none text-muted-foreground/40"
                )}
              />
            ))}
          </span>
          {reviewCount > 0 ? (
            <span className="flex items-baseline gap-1 text-xs">
              <span className="font-semibold text-foreground">{averageRating.toFixed(1)}</span>
              <span className="text-muted-foreground">({reviewCount})</span>
            </span>
          ) : (
            <span className="text-xs text-muted-foreground">No reviews yet</span>
          )}
        </div>
      </div>

      <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-border p-4">
        <p className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-0.5">
          <span className="text-lg font-bold tracking-tight text-foreground">
            {money.format(finalPrice)}
          </span>
          {hasDiscount ? (
            <s className="text-xs font-normal text-muted-foreground">
              {money.format(product.price)}
            </s>
          ) : null}
        </p>
        <div className="flex shrink-0 items-center gap-2">
          {action}
          <Link
            href={link}
            className={cn(
              buttonVariants({ variant: "default" }),
              "h-9 shrink-0 rounded-lg px-3.5 text-sm font-semibold shadow-sm transition-colors hover:bg-[color-mix(in_oklch,var(--primary),black_12%)]"
            )}
          >
            View details
          </Link>
        </div>
      </div>
    </Card>
  );
}

export function ProductCardSkeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm",
        className
      )}
      aria-hidden="true"
    >
      <Skeleton className="aspect-[4/3] w-full rounded-none" />
      <div className="flex flex-1 flex-col gap-2 p-4">
        <Skeleton className="h-5 w-4/5" />
        <Skeleton className="h-5 w-3/5" />
        <Skeleton className="h-3.5 w-2/5" />
        <div className="mt-auto flex items-center gap-1.5 pt-1">
          <div className="flex items-center gap-0.5">
            {STAR_SLOTS.map((slot) => (
              <Skeleton key={slot} className="size-3.5 rounded-full" />
            ))}
          </div>
          <Skeleton className="h-3.5 w-14" />
        </div>
      </div>
      <div className="mt-auto flex items-center justify-between gap-3 border-t border-border p-4">
        <Skeleton className="h-6 w-20" />
        <Skeleton className="h-9 w-24 rounded-lg" />
      </div>
    </div>
  );
}
