"use client";

import { Suspense, useEffect } from "react";
import Link from "next/link";
import { Heart, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { ProtectedRoute } from "@/components/guards/ProtectedRoute";
import { ProductCard, ProductCardSkeleton } from "@/components/shared/ProductCard";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";
import { useWishlist } from "@/store/wishlist";

function WishlistContent() {
  const { user } = useAuth();
  const items = useWishlist((state) => state.items);
  const loading = useWishlist((state) => state.loading);
  const error = useWishlist((state) => state.error);
  const loadedFor = useWishlist((state) => state.loadedFor);
  const pending = useWishlist((state) => state.pending);
  const sync = useWishlist((state) => state.sync);
  const load = useWishlist((state) => state.load);
  const remove = useWishlist((state) => state.remove);

  useEffect(() => {
    if (user) void sync(user.id);
  }, [user, sync]);

  async function retry() {
    if (!user || loading) return;
    try {
      await load(user.id, true);
    } catch {
      toast.error("Could not load your wishlist");
    }
  }

  async function handleRemove(productId: string) {
    if (!user || pending.includes(productId)) return;
    try {
      await remove(productId, user.id);
      toast.success("Removed from wishlist");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not remove this product");
    }
  }

  if (!user || loading || loadedFor !== user.id) {
    return (
      <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8 lg:py-16">
        <div className="mb-8">
          <h1 className="page-heading">My Wishlist</h1>
          <p className="mt-2 text-base text-muted-foreground">Products you saved for later.</p>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((value) => <ProductCardSkeleton key={value} />)}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8 lg:py-16">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="page-heading">My Wishlist</h1>
          <p className="mt-2 text-base text-muted-foreground">
            {items.length} saved product{items.length === 1 ? "" : "s"}.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => void retry()} disabled={loading}>
            {loading ? (
              <span className="mr-2 size-4 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden="true" />
            ) : (
              <RefreshCw className="mr-2 size-4" />
            )}
            {loading ? "Refreshing..." : "Refresh"}
          </Button>
          <Link href="/explore" className={buttonVariants()}>
            Explore Products
          </Link>
        </div>
      </div>

      {error ? (
        <Card>
          <CardContent className="space-y-4 p-8 text-center sm:p-10">
            <p className="break-words text-sm leading-6 text-destructive" role="alert">{error}</p>
            <Button onClick={() => void retry()} disabled={loading}>
              {loading ? (
                <>
                  <span className="mr-2 size-4 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden="true" />
                  Trying again...
                </>
              ) : "Try Again"}
            </Button>
          </CardContent>
        </Card>
      ) : items.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center sm:p-10">
            <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <Heart className="size-7" aria-hidden="true" />
            </div>
            <h2 className="mt-4 font-heading text-xl font-semibold tracking-tight text-foreground">Your wishlist is empty</h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
              Save products you love by tapping the heart icon.
            </p>
            <Link href="/explore" className={cn(buttonVariants(), "mt-6")}>
              Browse Products
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              action={
                <Button
                  type="button"
                  variant="outline"
                  className="h-10 px-4"
                  disabled={pending.includes(product.id)}
                  onClick={() => void handleRemove(product.id)}
                >
                  {pending.includes(product.id) ? (
                    <>
                      <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden="true" />
                      Removing...
                    </>
                  ) : "Remove"}
                </Button>
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default function WishlistPage() {
  return (
    <Suspense fallback={<div className="mx-auto flex w-full max-w-7xl items-center justify-center px-4 py-16 text-sm text-muted-foreground sm:px-6 lg:px-8">Loading wishlist...</div>}>
      <ProtectedRoute roles={["buyer"]} loadingLabel="Loading your wishlist...">
        <WishlistContent />
      </ProtectedRoute>
    </Suspense>
  );
}
