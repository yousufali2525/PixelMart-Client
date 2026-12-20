"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { MessageSquare, RefreshCw, Star } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { api, endpoints } from "@/lib/api";

type Review = {
  id: string;
  productId?: string;
  productName?: string;
  productImage?: string;
  buyerId?: string;
  rating: number;
  comment: string;
  createdAt?: string;
  updatedAt?: string;
};

function rowsFrom(value: unknown): Review[] {
  if (Array.isArray(value)) return value as Review[];
  if (!value || typeof value !== "object") return [];
  const data = value as Record<string, unknown>;
  for (const key of ["data", "reviews", "items", "results"]) {
    const rows = rowsFrom(data[key]);
    if (rows.length) return rows;
  }
  return [];
}

export default function BuyerReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [purchases, setPurchases] = useState<Array<{ productId: string; name?: string }>>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [productId, setProductId] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);
  const [deletingIds, setDeletingIds] = useState<string[]>([]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [reviewResponse, orderResponse] = await Promise.allSettled([
        api.get(endpoints.reviews.mine),
        api.get(endpoints.orders.mine),
      ]);
      const reviewData =
        reviewResponse.status === "fulfilled" ? rowsFrom(reviewResponse.value) : [];
      setReviews(reviewData);
      const reviewedProductIds = new Set(
        reviewData
          .map((review) => review.productId)
          .filter((id): id is string => Boolean(id))
      );
      const orderValue =
        orderResponse.status === "fulfilled"
          ? (orderResponse.value as { data?: { orders?: unknown } } | undefined)
          : undefined;
      const orders = Array.isArray(orderValue?.data?.orders)
        ? (orderValue.data.orders as Array<Record<string, unknown>>)
        : [];
      const seen = new Set<string>();
      const products = orders
        .filter(
          (order) =>
            order.orderStatus === "completed" &&
            (order.payment as { status?: string } | undefined)?.status === "paid"
        )
        .flatMap((order) =>
          Array.isArray(order.items)
            ? (order.items as Array<{ productId?: string; name?: string }>)
            : []
        )
        .filter((item) => {
          if (
            !item.productId ||
            seen.has(item.productId) ||
            reviewedProductIds.has(item.productId)
          ) {
            return false;
          }
          seen.add(item.productId);
          return true;
        })
        .map((item) => ({ productId: item.productId as string, name: item.name }));
      setPurchases(products);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  function reset() {
    setEditingId(null);
    setProductId("");
    setRating(5);
    setComment("");
  }

  function startEdit(review: Review) {
    setEditingId(review.id);
    setProductId(review.productId ?? "");
    setRating(review.rating);
    setComment(review.comment);
  }

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    if (!editingId && !productId) {
      toast.error("Choose a product to review");
      return;
    }
    if (comment.trim().length < 5) {
      toast.error("Comment must be at least 5 characters");
      return;
    }
    setBusy(true);
    try {
      if (editingId) {
        await api.patch(endpoints.reviews.byId(editingId), { rating, comment: comment.trim() });
        toast.success("Review updated");
      } else {
        await api.post(endpoints.reviews.create(productId), { rating, comment: comment.trim() });
        toast.success("Review submitted");
      }
      reset();
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to save review");
    } finally {
      setBusy(false);
    }
  }

  async function remove(id: string) {
    if (deletingIds.includes(id)) return;
    if (!confirm("Delete this review?")) return;
    setDeletingIds((prev) => [...prev, id]);
    try {
      await api.delete(endpoints.reviews.byId(id));
      toast.success("Review deleted");
      if (editingId === id) reset();
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to delete review");
    } finally {
      setDeletingIds((prev) => prev.filter((item) => item !== id));
    }
  }

  return (
    <main className="mx-auto min-h-screen max-w-6xl px-4 py-10">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-3xl font-bold">My Reviews</h1>
          <p className="mt-2 text-muted-foreground">Create, update, and delete reviews for your purchases.</p>
        </div>
        <Button variant="outline" onClick={() => void load()} disabled={loading}>
          {loading ? (
            <span className="mr-2 size-4 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden="true" />
          ) : (
            <RefreshCw className="mr-2 size-4" />
          )}
          {loading ? "Refreshing..." : "Refresh"}
        </Button>
      </div>

      <Card className="mb-8">
        <CardContent className="p-5">
          <h2 className="mb-4 text-lg font-semibold">{editingId ? "Edit Review" : "Write a Review"}</h2>
          <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
            {!editingId && (
              <div className="space-y-2 sm:col-span-2">
                <label className="text-sm font-medium" htmlFor="product">Product</label>
                <select
                  id="product"
                  value={productId}
                  onChange={(e) => setProductId(e.target.value)}
                  required
                  className="h-10 w-full rounded-lg border bg-background px-3 text-sm"
                >
                  <option value="">Select a purchased product</option>
                  {purchases.map((item) => (
                    <option key={item.productId} value={item.productId}>{item.name ?? item.productId}</option>
                  ))}
                </select>
                {purchases.length === 0 && (
                  <p className="text-xs text-muted-foreground">No purchased products found. <Link className="text-primary underline" href="/explore">Explore products</Link>.</p>
                )}
              </div>
            )}
            <div className="space-y-2">
              <label className="text-sm font-medium" htmlFor="rating">Rating</label>
              <select
                id="rating"
                value={rating}
                onChange={(e) => setRating(Number(e.target.value))}
                className="h-10 w-full rounded-lg border bg-background px-3 text-sm"
              >
                {[5, 4, 3, 2, 1].map((value) => <option key={value} value={value}>{value} stars</option>)}
              </select>
            </div>
            <div className="space-y-2 sm:col-span-2">
              <label className="text-sm font-medium" htmlFor="comment">Comment</label>
              <textarea
                id="comment"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                minLength={5}
                maxLength={1000}
                required
                className="min-h-28 w-full rounded-lg border bg-background p-3"
                placeholder="Share your experience with this product"
              />
            </div>
            <div className="flex items-end justify-end gap-3 sm:col-span-2">
              {editingId && <Button type="button" variant="outline" onClick={reset} disabled={busy}>Cancel</Button>}
              <Button type="submit" disabled={busy}>
                {busy && (
                  <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden="true" />
                )}
                {busy ? "Saving..." : editingId ? "Update Review" : "Submit Review"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {loading ? (
        <p className="text-muted-foreground">Loading reviews...</p>
      ) : reviews.length === 0 ? (
        <Card><CardContent className="p-10 text-center">
          <MessageSquare className="mx-auto size-10 text-muted-foreground" />
          <h2 className="mt-3 text-lg font-semibold">No reviews yet</h2>
          <p className="mt-2 text-sm text-muted-foreground">Reviews you write will appear here.</p>
        </CardContent></Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {reviews.map((review) => (
            <Card key={review.id}>
              <CardContent className="space-y-3 p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-semibold">{review.productName ?? review.productId ?? "Product"}</h2>
                    <div className="mt-1 flex items-center gap-1 text-amber-500">
                      {[1, 2, 3, 4, 5].map((value) => (
                        <Star key={value} className={`size-4 ${value <= review.rating ? "fill-current" : "text-muted-foreground/30"}`} />
                      ))}
                    </div>
                  </div>
                  {review.createdAt && <p className="text-xs text-muted-foreground">{new Date(review.createdAt).toLocaleDateString()}</p>}
                </div>
                <p className="text-sm text-muted-foreground">{review.comment}</p>
                <div className="flex gap-2 border-t pt-3">
                  <Button variant="outline" size="sm" disabled={deletingIds.includes(review.id)} onClick={() => startEdit(review)}>Edit</Button>
                  <Button variant="outline" size="sm" className="text-destructive" disabled={deletingIds.includes(review.id)} onClick={() => void remove(review.id)}>
                    {deletingIds.includes(review.id) && (
                      <span className="size-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden="true" />
                    )}
                    {deletingIds.includes(review.id) ? "Deleting..." : "Delete"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </main>
  );
}
