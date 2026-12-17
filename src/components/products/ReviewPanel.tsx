"use client";

import { useCallback, useEffect, useState, FormEvent } from "react";
import { api } from "@/lib/api";
import { useAuthContext } from "@/components/providers/AuthProvider";
import { toast } from "sonner";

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
};

export default function ReviewPanel({ productId }: { productId: string }) {
  const { user, isAuthenticated, role, isLoading: authLoading } = useAuthContext();

  const [reviews, setReviews] = useState<Review[]>([]);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setFetching(true);

    try {
      const response: any = await api.get(
        `/api/reviews/product/${productId}`
      );

      const data = response?.data;
      const list = Array.isArray(data)
        ? data
        : data?.reviews ?? [];

      let ownReviews: Review[] = [];

      if (isAuthenticated && role === "buyer") {
        try {
          const mine: any = await api.get("/api/reviews/my");
          const mineData = mine?.data;

          ownReviews = Array.isArray(mineData)
            ? mineData
            : mineData?.reviews ?? [];
        } catch {
          ownReviews = [];
        }
      }

      const ownIds = new Set(
        ownReviews
          .filter((review: Review) => String(review.productId) === productId)
          .map((review: Review) => String(review.id))
      );

      setReviews(
        list.map((review: Review) => ({
          ...review,
          isMine: ownIds.has(String(review.id)),
        }))
      );
    } catch (error: any) {
      toast.error(error.message || "Unable to load reviews");
      setReviews([]);
    } finally {
      setFetching(false);
    }
  }, [productId, isAuthenticated, role]);

  useEffect(() => {
    load();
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
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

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
        await api.patch(`/api/reviews/${editingId}`, {
          rating,
          comment: comment.trim(),
        });

        toast.success("Review updated successfully");
      } else {
        await api.post(`/api/reviews/product/${productId}`, {
          rating,
          comment: comment.trim(),
        });

        toast.success("Review submitted successfully");
      }

      resetForm();
      await load();
    } catch (error: any) {
      toast.error(error.message || "Unable to save review");
    } finally {
      setLoading(false);
    }
  }

  async function deleteReview(id: string) {
    if (!confirm("Are you sure you want to delete your review?")) {
      return;
    }

    setLoading(true);

    try {
      await api.delete(`/api/reviews/${id}`);

      toast.success("Review deleted successfully");

      if (editingId === id) {
        resetForm();
      }

      await load();
    } catch (error: any) {
      toast.error(error.message || "Unable to delete review");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="mt-12 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-bold">Customer Reviews</h2>

        <button
          type="button"
          onClick={load}
          disabled={fetching}
          className="rounded-lg border px-4 py-2 text-sm disabled:opacity-50"
        >
          {fetching ? "Loading..." : "Refresh Reviews"}
        </button>
      </div>

      {isAuthenticated && role === "buyer" && (
        <form
          onSubmit={submit}
          className="space-y-4 rounded-xl border bg-card p-5"
        >
          <h3 className="font-semibold">
            {editingId ? "Edit Your Review" : "Write a Review"}
          </h3>

          <div className="space-y-2">
            <label className="block text-sm font-medium">
              Your Rating
            </label>

            <select
              value={rating}
              onChange={(e) => setRating(Number(e.target.value))}
              className="w-full rounded-lg border bg-background p-3 md:w-auto"
              disabled={loading}
            >
              {[5, 4, 3, 2, 1].map((number) => (
                <option key={number} value={number}>
                  {number} / 5 stars
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium">
              Your Comment
            </label>

            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              minLength={5}
              maxLength={1000}
              required
              placeholder="Share your experience (5-1000 characters)"
              className="min-h-28 w-full rounded-lg border bg-background p-3"
              disabled={loading}
            />

            <p className="text-right text-xs text-muted-foreground">
              {comment.length}/1000 characters
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={loading || authLoading}
              className="rounded-lg bg-primary px-5 py-3 font-semibold text-primary-foreground disabled:opacity-50"
            >
              {loading
                ? "Saving..."
                : editingId
                  ? "Update Review"
                  : "Submit Review"}
            </button>

            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                disabled={loading}
                className="rounded-lg border px-5 py-3"
              >
                Cancel Edit
              </button>
            )}
          </div>

          <p className="text-xs text-muted-foreground">
            Reviews are available only after purchasing the product.
          </p>
        </form>
      )}

      {!authLoading && !isAuthenticated && (
        <p className="rounded-lg border p-4 text-sm text-muted-foreground">
          Please login as a buyer to write a review.
        </p>
      )}

      {isAuthenticated && role !== "buyer" && (
        <p className="rounded-lg border p-4 text-sm text-muted-foreground">
          Only buyers can write reviews.
        </p>
      )}

      {fetching ? (
        <p className="py-6 text-center text-muted-foreground">
          Loading reviews...
        </p>
      ) : reviews.length === 0 ? (
        <p className="rounded-xl border p-6 text-center text-muted-foreground">
          No reviews yet. Be the first to review this product!
        </p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {reviews.map((review) => {
            const isMine = Boolean(
              (review as any).isMine ||
              (user?.id && review.buyerId === user.id)
            );

            return (
              <article
                key={review.id}
                className="rounded-xl border bg-card p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold">
                      {review.buyerName || "Buyer"}
                    </p>

                    <p className="mt-1 text-sm text-amber-500">
                      {"★".repeat(Math.max(0, Math.min(5, review.rating)))}
                      {"☆".repeat(5 - Math.max(0, Math.min(5, review.rating)))}
                      <span className="ml-2 text-muted-foreground">
                        {review.rating}/5
                      </span>
                    </p>
                  </div>

                  {isMine && (
                    <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                      Your Review
                    </span>
                  )}
                </div>

                <p className="mt-4 whitespace-pre-wrap text-sm text-muted-foreground">
                  {review.comment}
                </p>

                {review.createdAt && (
                  <p className="mt-3 text-xs text-muted-foreground">
                    {new Date(review.createdAt).toLocaleDateString()}
                  </p>
                )}

                {isMine && (
                  <div className="mt-4 flex flex-wrap gap-2 border-t pt-4">
                    <button
                      type="button"
                      onClick={() => startEdit(review)}
                      disabled={loading}
                      className="rounded-lg border px-4 py-2 text-sm disabled:opacity-50"
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => deleteReview(review.id)}
                      disabled={loading}
                      className="rounded-lg border px-4 py-2 text-sm text-red-500 disabled:opacity-50"
                    >
                      Delete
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
