"use client";

import { Suspense, useEffect } from "react";
import Link from "next/link";
import { Heart, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { ProtectedRoute } from "@/components/guards/ProtectedRoute";
import { ProductCard, ProductCardSkeleton } from "@/components/shared/ProductCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/hooks/useAuth";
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
      <div className="mx-auto max-w-6xl px-4 py-10">
        <div className="mb-8">
          <h1 className="font-heading text-3xl font-bold">My Wishlist</h1>
          <p className="mt-2 text-muted-foreground">Products you saved for later.</p>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((value) => <ProductCardSkeleton key={value} />)}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-3xl font-bold">My Wishlist</h1>
          <p className="mt-2 text-muted-foreground">
            {items.length} saved product{items.length === 1 ? "" : "s"}.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => void retry()} disabled={loading}>
            {loading ? (
              <span className="mr-2 size-4 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden="true" />
            ) : (
              <RefreshCw className="mr-2 size-4" />
            )}
            {loading ? "Refreshing..." : "Refresh"}
          </Button>
          <Link href="/explore" className="inline-flex">
            <Button>Explore Products</Button>
          </Link>
        </div>
      </div>

      {error ? (
        <Card>
          <CardContent className="space-y-4 p-10 text-center">
            <p className="text-sm text-destructive" role="alert">{error}</p>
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
          <CardContent className="p-10 text-center">
            <Heart className="mx-auto size-12 text-muted-foreground" />
            <h2 className="mt-4 text-xl font-semibold">Your wishlist is empty</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Save products you love by tapping the heart icon.
            </p>
            <Link href="/explore" className="mt-6 inline-flex">
              <Button>Browse Products</Button>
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
                  className="h-9 px-3"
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
    <Suspense fallback={<div className="mx-auto max-w-6xl px-4 py-16 text-muted-foreground">Loading wishlist...</div>}>
      <ProtectedRoute roles={["buyer"]} loadingLabel="Loading your wishlist...">
        <WishlistContent />
      </ProtectedRoute>
    </Suspense>
  );
}
