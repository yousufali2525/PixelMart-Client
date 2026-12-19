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
    <section className="mt-12 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold font-heading">Customer Reviews</h2>
          <p className="mt-1 text-sm text-muted-foreground">Verified buyer feedback for this product.</p>
        </div>
      </div>

      {isAuthenticated && role === "buyer" && (
        <form onSubmit={submit} className="space-y-4 rounded-xl border bg-card p-5">
          <h3 className="font-semibold">{editingId ? "Edit Your Review" : "Write a Review"}</h3>
          <div className="space-y-2">
            <label className="block text-sm font-medium" htmlFor="review-rating">Your Rating</label>
            <select
              id="review-rating"
              value={rating}
              onChange={(e) => setRating(Number(e.target.value))}
              className="w-full rounded-lg border bg-background p-3 md:w-auto"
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
            <label className="block text-sm font-medium" htmlFor="review-comment">Your Comment</label>
            <textarea
              id="review-comment"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              minLength={5}
              maxLength={1000}
              required
              placeholder="Share your experience with this product"
              className="min-h-28 w-full rounded-lg border bg-background p-3"
              disabled={loading}
            />
            <p className="text-right text-xs text-muted-foreground">{comment.length}/1000 characters</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={loading || authLoading}
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-3 font-semibold text-primary-foreground transition-colors enabled:hover:bg-primary/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-primary"
            >
              {loading && (
                <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden="true" />
              )}
              {loading ? "Saving..." : editingId ? "Update Review" : "Submit Review"}
            </button>
            {editingId && (
              <button type="button" onClick={resetForm} disabled={loading || deletingIds.length > 0} className="rounded-lg border px-5 py-3 transition-colors enabled:hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-transparent">
                Cancel Edit
              </button>
            )}
          </div>
          <p className="text-xs text-muted-foreground">Reviews are available only after purchasing the product.</p>
        </form>
      )}

      {!authLoading && !isAuthenticated && (
        <p className="rounded-lg border p-4 text-sm text-muted-foreground">Please log in as a buyer to write a review.</p>
      )}

      {isAuthenticated && role !== "buyer" && (
        <p className="rounded-lg border p-4 text-sm text-muted-foreground">Only buyer accounts can write reviews.</p>
      )}

      {fetching ? (
        <p className="py-6 text-center text-muted-foreground">Loading reviews...</p>
      ) : reviews.length === 0 ? (
        <p className="rounded-xl border p-6 text-center text-muted-foreground">No reviews yet. Be the first to review this product.</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {reviews.map((review) => {
            const isMine = Boolean(review.isMine || (user?.id && review.buyerId === user.id));
            return (
              <article key={review.id} className="rounded-xl border bg-card p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <Avatar src={review.buyerImage} name={review.buyerName || "Buyer"} size="md" />
                    <div>
                      <p className="font-semibold">{review.buyerName || "Buyer"}</p>
                      <div className="mt-1 flex items-center gap-2">
                        <Stars rating={Math.max(0, Math.min(5, review.rating))} />
                        <span className="text-sm text-muted-foreground">{review.rating}/5</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-700">Verified purchase</span>
                    {isMine && (
                      <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">Your Review</span>
                    )}
                  </div>
                </div>
                <p className="mt-4 whitespace-pre-wrap text-sm text-muted-foreground">{review.comment}</p>
                {review.createdAt && (
                  <p className="mt-3 text-xs text-muted-foreground">{new Date(review.createdAt).toLocaleDateString()}</p>
                )}
                {isMine && (
                  <div className="mt-4 flex flex-wrap gap-2 border-t pt-4">
                    <button type="button" onClick={() => startEdit(review)} disabled={loading || deletingIds.includes(review.id)} className="rounded-lg border px-4 py-2 text-sm transition-colors enabled:hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-transparent">
                      Edit
                    </button>
                    <button type="button" onClick={() => void deleteReview(review.id)} disabled={loading || deletingIds.includes(review.id)} className="inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm text-destructive transition-colors enabled:hover:bg-destructive/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-transparent">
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
