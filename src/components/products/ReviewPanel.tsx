"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { Star } from "lucide-react";
import { toast } from "sonner";
import { api, endpoints } from "@/lib/api";
import { useAuthContext } from "@/components/providers/AuthProvider";
import { Avatar } from "@/components/shared/Avatar";

type Review = {
  id: string;
  productId: string;
  buyerId?: string;
  buyerName?: string;
  buyerImage?: string;
  rating: number;
  comment: string;
  createdAt?: string;
  updatedAt?: string;
  isMine?: boolean;
};

function Stars({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-1" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((value) => (
        <Star
          key={value}
          className={`size-4 ${value <= rating ? "fill-amber-400 text-amber-400" : "text-muted-foreground/40"}`}
        />
      ))}
    </div>
  );
}

export default function ReviewPanel({ productId }: { productId: string }) {
  const { user, isAuthenticated, role, isLoading: authLoading } = useAuthContext();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);
  const [deletingIds, setDeletingIds] = useState<string[]>([]);
  const [fetching, setFetching] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setFetching(true);
    try {
      const response = await api.get<{ data?: Review[] | { reviews?: Review[] } }>(endpoints.reviews.byProduct(productId));
      const data = response?.data;
      const list = Array.isArray(data) ? data : data?.reviews ?? [];

      let ownReviews: Review[] = [];
      if (isAuthenticated && role === "buyer") {
        try {
          const mine = await api.get<{ data?: Review[] | { reviews?: Review[] } }>(endpoints.reviews.mine);
          const mineData = mine?.data;
          ownReviews = Array.isArray(mineData) ? mineData : mineData?.reviews ?? [];
        } catch {
          ownReviews = [];
        }
      }

      const ownIds = new Set(
        ownReviews
          .filter((review) => String(review.productId) === productId)
          .map((review) => String(review.id))
      );

      setReviews(
        list.map((review) => ({
          ...review,
          isMine: ownIds.has(String(review.id)) || (user?.id ? review.buyerId === user.id : false),
        }))
      );
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to load reviews");
      setReviews([]);
    } finally {
      setFetching(false);
    }
  }, [productId, isAuthenticated, role, user?.id]);

  useEffect(() => {
    void load();
  }, [load]);

  function resetForm() {
    setRating(5);
    setComment("");
    setEditingId(null);
  }

  function startEdit(review: Review) {
    setEditingId(review.id);
    setRating(review.rating);
    setComment(review.comment);
  }

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (loading) return;
    if (!isAuthenticated || role !== "buyer") {
      toast.error("Only logged-in buyers can submit reviews");
      return;
    }
    if (comment.trim().length < 5 || comment.trim().length > 1000) {
      toast.error("Comment must be between 5 and 1000 characters");
      return;
    }
    setLoading(true);
    try {
      if (editingId) {
        await api.patch(endpoints.reviews.byId(editingId), {
          rating,
          comment: comment.trim(),
        });
        toast.success("Review updated successfully");
      } else {
        await api.post(endpoints.reviews.create(productId), {
          rating,
          comment: comment.trim(),
        });
        toast.success("Review submitted successfully");
      }
      resetForm();
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to save review");
    } finally {
      setLoading(false);
    }
  }

  async function deleteReview(id: string) {
    if (deletingIds.includes(id)) return;
    if (!confirm("Are you sure you want to delete your review?")) return;
    setDeletingIds((prev) => [...prev, id]);
    try {
      await api.delete(endpoints.reviews.byId(id));
      toast.success("Review deleted successfully");
      if (editingId === id) resetForm();
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to delete review");
    } finally {
      setDeletingIds((prev) => prev.filter((item) => item !== id));
    }
  }

  return (
    <section className="mt-14">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-10">
        <div>
          <h2 className="section-heading">Customer Reviews</h2>
          <p className="mt-1.5 text-sm text-muted-foreground">Verified buyer feedback for this product.</p>
        </div>
      </div>

      {isAuthenticated && role === "buyer" && (
        <form onSubmit={submit} className="space-y-5 rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
          <h3 className="font-heading text-lg font-semibold text-foreground">{editingId ? "Edit Your Review" : "Write a Review"}</h3>
          <div className="space-y-2">
            <label className="block text-sm font-medium text-foreground" htmlFor="review-rating">Your Rating</label>
            <select
              id="review-rating"
              value={rating}
              onChange={(e) => setRating(Number(e.target.value))}
              className="select-field md:max-w-48"
              disabled={loading}
            >
              {[5, 4, 3, 2, 1].map((number) => (
                <option key={number} value={number}>
                  {number} / 5
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <label className="block text-sm font-medium text-foreground" htmlFor="review-comment">Your Comment</label>
            <textarea
              id="review-comment"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              minLength={5}
              maxLength={1000}
              required
              placeholder="Share your experience with this product"
              className="min-h-28 w-full rounded-lg border border-input bg-background px-3 py-2.5 text-base text-foreground outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm"
              disabled={loading}
            />
            <p className="text-right text-xs text-muted-foreground">{comment.length}/1000 characters</p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <button
              type="submit"
              disabled={loading || authLoading}
              className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm transition-colors enabled:hover:bg-[color-mix(in_oklch,var(--primary),black_10%)] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-primary sm:w-auto"
            >
              {loading && (
                <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden="true" />
              )}
              {loading ? "Saving..." : editingId ? "Update Review" : "Submit Review"}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                disabled={loading || deletingIds.length > 0}
                className="inline-flex h-10 w-full items-center justify-center rounded-lg border border-border bg-background px-5 text-sm font-medium text-foreground transition-colors enabled:hover:bg-muted focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-background sm:w-auto"
              >
                Cancel Edit
              </button>
            )}
          </div>
          <p className="text-xs text-muted-foreground">Reviews are available only after purchasing the product.</p>
        </form>
      )}

      {!authLoading && !isAuthenticated && (
        <p className="rounded-xl border border-border bg-muted/20 p-4 text-sm leading-6 text-muted-foreground">Please log in as a buyer to write a review.</p>
      )}

      {isAuthenticated && role !== "buyer" && (
        <p className="rounded-xl border border-border bg-muted/20 p-4 text-sm leading-6 text-muted-foreground">Only buyer accounts can write reviews.</p>
      )}

      {fetching ? (
        <p className="py-8 text-center text-sm text-muted-foreground">Loading reviews...</p>
      ) : reviews.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border bg-muted/20 p-8 text-center text-sm text-muted-foreground">No reviews yet. Be the first to review this product.</p>
      ) : (
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {reviews.map((review) => {
            const isMine = Boolean(review.isMine || (user?.id && review.buyerId === user.id));
            return (
              <article key={review.id} className="min-w-0 rounded-2xl border border-border bg-card p-5 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <Avatar src={review.buyerImage} name={review.buyerName || "Buyer"} size="md" />
                    <div className="min-w-0">
                      <p className="break-words font-semibold text-foreground">{review.buyerName || "Buyer"}</p>
                      <div className="mt-1 flex items-center gap-2">
                        <Stars rating={Math.max(0, Math.min(5, review.rating))} />
                        <span className="text-sm text-muted-foreground">{review.rating}/5</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="whitespace-nowrap rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-700">Verified purchase</span>
                    {isMine && (
                      <span className="whitespace-nowrap rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">Your Review</span>
                    )}
                  </div>
                </div>
                <p className="mt-4 whitespace-pre-wrap break-words text-sm leading-6 text-muted-foreground">{review.comment}</p>
                {review.createdAt && (
                  <p className="mt-3 text-xs text-muted-foreground">{new Date(review.createdAt).toLocaleDateString()}</p>
                )}
                {isMine && (
                  <div className="mt-4 flex flex-wrap gap-2 border-t border-border pt-4">
                    <button
                      type="button"
                      onClick={() => startEdit(review)}
                      disabled={loading || deletingIds.includes(review.id)}
                      className="inline-flex h-10 items-center justify-center rounded-lg border border-border bg-background px-4 text-sm font-medium text-foreground transition-colors enabled:hover:bg-muted focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-background"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => void deleteReview(review.id)}
                      disabled={loading || deletingIds.includes(review.id)}
                      className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-border bg-background px-4 text-sm font-medium text-destructive transition-colors enabled:hover:bg-destructive/10 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-background"
                    >
                      {deletingIds.includes(review.id) && (
                        <span className="size-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden="true" />
                      )}
                      {deletingIds.includes(review.id) ? "Deleting..." : "Delete"}
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
