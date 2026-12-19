"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Heart } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";
import { useWishlist } from "@/store/wishlist";
import type { Product } from "@/types";

interface WishlistButtonProps {
  product: Product;
  variant?: "icon" | "full";
  className?: string;
}

export function WishlistButton({ product, variant = "icon", className }: WishlistButtonProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { isAuthenticated, isLoading, isBlocked, role, user } = useAuth();
  const [busy, setBusy] = useState(false);
  const items = useWishlist((state) => state.items);
  const loadedFor = useWishlist((state) => state.loadedFor);
  const pending = useWishlist((state) => state.pending);
  const sync = useWishlist((state) => state.sync);
  const toggle = useWishlist((state) => state.toggle);

  useEffect(() => {
    if (isLoading) return;
    void sync(isAuthenticated && user ? user.id : null);
  }, [isLoading, isAuthenticated, user, sync]);

  const activeUserId = isAuthenticated ? user?.id ?? null : null;
  const inWishlist =
    Boolean(activeUserId) && loadedFor === activeUserId && items.some((item) => item.id === product.id);
  const isPending = busy || pending.includes(product.id);
  const label = inWishlist ? "Remove from wishlist" : "Add to wishlist";

  async function handleClick() {
    if (isLoading || isPending) return;

    if (!isAuthenticated || !user) {
      toast.info("Please log in to save products to your wishlist");
      router.push(`/login?redirect=${encodeURIComponent(pathname)}`);
      return;
    }

    if (role !== "buyer") {
      toast.error("Only buyer accounts can use the wishlist");
      return;
    }

    if (isBlocked) {
      toast.error("Your account is blocked");
      return;
    }

    setBusy(true);
    try {
      const added = await toggle(product, user.id);
      toast.success(added ? "Added to wishlist" : "Removed from wishlist");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update your wishlist");
    } finally {
      setBusy(false);
    }
  }

  if (variant === "full") {
    return (
      <Button
        type="button"
        variant={inWishlist ? "secondary" : "outline"}
        onClick={() => void handleClick()}
        disabled={isPending || isLoading}
        aria-pressed={inWishlist}
        className={className}
      >
        {isPending ? (
          <span className="mr-2 size-4 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden="true" />
        ) : (
          <Heart className={cn("mr-2 size-4", inWishlist && "fill-red-500 text-red-500")} aria-hidden="true" />
        )}
        {isPending ? "Saving..." : inWishlist ? "In Wishlist" : "Add to Wishlist"}
      </Button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => void handleClick()}
      disabled={isPending || isLoading}
      aria-label={label}
      aria-pressed={inWishlist}
      title={label}
      className={cn(
        "flex size-10 items-center justify-center rounded-full bg-white/95 text-muted-foreground shadow-md ring-1 ring-black/5 backdrop-blur-sm transition-colors enabled:hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:text-muted-foreground sm:size-8",
        inWishlist && "text-red-500 enabled:hover:text-red-600",
        className
      )}
    >
      {isPending ? (
        <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden="true" />
      ) : (
        <Heart
          className={cn("size-4 transition-colors", inWishlist && "fill-red-500 text-red-500")}
          aria-hidden="true"
        />
      )}
    </button>
  );
}
