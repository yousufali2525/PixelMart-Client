"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { RefreshCw, Star } from "lucide-react";
import { toast } from "sonner";
import { api, endpoints } from "@/lib/api";
import { readPagination, type PaginationMeta } from "@/lib/pagination";
import { Pagination } from "@/components/shared/Pagination";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";

type Review = {
  id: string;
  productId?: string;
  productName?: string;
  reviewerName?: string;
  buyerName?: string;
  rating: number;
  comment: string;
  createdAt?: string;
  status?: string;
};

type ReviewsPayload = {
  reviews?: Review[];
  pagination?: Partial<PaginationMeta>;
};

const fallbackMeta: PaginationMeta = {
  total: 0,
  page: 1,
  limit: 10,
  totalPages: 1,
};

function extractReviews(response: unknown): {
  reviews: Review[];
  pagination: PaginationMeta;
} {
  if (Array.isArray(response)) {
    return {
      reviews: response as Review[],
      pagination: { ...fallbackMeta, total: response.length },
    };
  }

  const root =
    response && typeof response === "object"
      ? (response as Record<string, unknown>)
      : {};
  const data =
    root.data && typeof root.data === "object" && !Array.isArray(root.data)
      ? (root.data as Record<string, unknown>)
      : root;
  const reviews = Array.isArray(data.reviews) ? (data.reviews as Review[]) : [];

  return {
    reviews,
    pagination: readPagination(data),
  };
}

function formatDate(value?: string): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>(fallbackMeta);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [rating, setRating] = useState("");
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);

  const [removeTarget, setRemoveTarget] = useState<Review | null>(null);
  const [reason, setReason] = useState("");
  const [reasonError, setReasonError] = useState("");
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams();
      params.set("page", String(page));
      params.set("limit", "10");
      if (search) params.set("search", search);
      if (rating) params.set("rating", rating);

      const response = await api.get<unknown>(
        `${endpoints.reviews.all}?${params.toString()}`
      );
      const parsed = extractReviews(response);
      setReviews(parsed.reviews.filter((review) => review.status !== "removed"));
      setMeta(parsed.pagination);
    } catch (err) {
      setReviews([]);
      setError(err instanceof Error ? err.message : "Unable to load reviews");
    } finally {
      setLoading(false);
    }
  }, [page, search, rating]);

  useEffect(() => {
    void load();
  }, [load, reloadKey]);

  function applySearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading) return;
    setPage(1);
    setSearch(searchInput.trim());
    setReloadKey((key) => key + 1);
  }

  function changeRating(value: string) {
    setPage(1);
    setRating(value);
  }

  function openRemoveDialog(review: Review) {
    setRemoveTarget(review);
    setReason("");
    setReasonError("");
  }

  function closeRemoveDialog() {
    if (deleting) return;
    setRemoveTarget(null);
    setReason("");
    setReasonError("");
  }

  async function confirmRemove(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!removeTarget || deleting) return;

    const trimmedReason = reason.trim();
    if (!trimmedReason) {
      setReasonError("Moderation reason is required.");
      return;
    }

    setDeleting(true);
    try {
      await api.delete(endpoints.reviews.adminRemove(removeTarget.id), {
        body: { reason: trimmedReason },
      });
      toast.success("Review removed successfully");
      setRemoveTarget(null);
      setReason("");
      setReasonError("");

      if (reviews.length === 1 && page > 1) {
        setPage(page - 1);
      } else {
        setReloadKey((key) => key + 1);
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Unable to remove review");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <main className="mx-auto min-h-screen max-w-6xl px-4 py-10">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-3xl font-bold">Marketplace Reviews</h1>
          <p className="mt-2 text-muted-foreground">
            Moderate reviews submitted across PixelMart.
          </p>
        </div>
        <Button
          variant="outline"
          onClick={() => setReloadKey((key) => key + 1)}
          disabled={loading}
        >
          {loading ? (
            <span className="mr-2 size-4 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden="true" />
          ) : (
            <RefreshCw className="mr-2 size-4" />
          )}
          {loading ? "Refreshing..." : "Refresh"}
        </Button>
      </div>

      <form
        onSubmit={applySearch}
        className="mb-6 grid gap-3 sm:grid-cols-[1fr_180px_auto]"
      >
        <Input
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder="Search reviewer, product, or comment"
          aria-label="Search reviews"
        />
        <select
          value={rating}
          onChange={(e) => changeRating(e.target.value)}
          className="h-10 w-full rounded-lg border bg-background px-3 text-sm"
          aria-label="Filter by rating"
        >
          <option value="">All ratings</option>
          {[5, 4, 3, 2, 1].map((value) => (
            <option key={value} value={value}>
              {value} stars
            </option>
          ))}
        </select>
        <Button type="submit" disabled={loading}>
          {loading && (
            <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden="true" />
          )}
          {loading ? "Searching..." : "Search"}
        </Button>
      </form>

      {loading ? (
        <Card>
          <CardContent className="p-10 text-center text-muted-foreground">
            Loading reviews...
          </CardContent>
        </Card>
      ) : error ? (
        <Card>
          <CardContent className="space-y-3 p-10 text-center" role="alert">
            <p className="font-semibold text-destructive">Unable to load reviews</p>
            <p className="text-sm text-muted-foreground">{error}</p>
            <Button
              variant="outline"
              onClick={() => setReloadKey((key) => key + 1)}
              disabled={loading}
            >
              Try again
            </Button>
          </CardContent>
        </Card>
      ) : reviews.length === 0 ? (
        <Card>
          <CardContent className="p-10 text-center text-muted-foreground">
            No reviews found.
          </CardContent>
        </Card>
      ) : (
        <>
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="px-4">Reviewer Name</TableHead>
                    <TableHead className="px-4">Product Name</TableHead>
                    <TableHead className="px-4">Rating</TableHead>
                    <TableHead className="px-4">Comment</TableHead>
                    <TableHead className="px-4">Review Date</TableHead>
                    <TableHead className="px-4 text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {reviews.map((review) => (
                    <TableRow key={review.id}>
                      <TableCell className="px-4 font-medium">
                        {review.reviewerName || review.buyerName || "Anonymous"}
                      </TableCell>
                      <TableCell className="px-4">
                        {review.productName || "—"}
                      </TableCell>
                      <TableCell className="px-4">
                        <span className="inline-flex items-center gap-1 text-amber-500">
                          <Star className="size-4 fill-current" />
                          <span className="font-medium text-foreground">
                            {review.rating}/5
                          </span>
                        </span>
                      </TableCell>
                      <TableCell className="max-w-md min-w-64 whitespace-normal break-words px-4 text-muted-foreground">
                        {review.comment}
                      </TableCell>
                      <TableCell className="px-4 text-muted-foreground">
                        {formatDate(review.createdAt)}
                      </TableCell>
                      <TableCell className="px-4 text-right">
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => openRemoveDialog(review)}
                        >
                          Remove
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <Pagination
            currentPage={meta.page}
            totalPages={meta.totalPages}
            onPageChange={setPage}
            className="mt-6"
          />
        </>
      )}

      <Dialog
        open={Boolean(removeTarget)}
        onOpenChange={(open) => {
          if (!open) closeRemoveDialog();
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Remove review</DialogTitle>
            <DialogDescription>
              This will remove the review by{" "}
              {removeTarget?.reviewerName ||
                removeTarget?.buyerName ||
                "this reviewer"}{" "}
              for {removeTarget?.productName || "this product"}. Provide a
              moderation reason for the audit record.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={confirmRemove} noValidate className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="moderation-reason">
                Moderation reason <span className="text-destructive">*</span>
              </Label>
              <Textarea
                id="moderation-reason"
                value={reason}
                onChange={(e) => {
                  setReason(e.target.value);
                  if (reasonError && e.target.value.trim()) setReasonError("");
                }}
                placeholder="Explain why this review is being removed"
                rows={4}
                maxLength={500}
                required
                disabled={deleting}
                aria-invalid={Boolean(reasonError) || undefined}
                aria-describedby={reasonError ? "moderation-reason-error" : undefined}
              />
              {reasonError ? (
                <p
                  id="moderation-reason-error"
                  className="text-xs font-medium text-destructive"
                  role="alert"
                >
                  {reasonError}
                </p>
              ) : null}
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={closeRemoveDialog}
                disabled={deleting}
              >
                Cancel
              </Button>
              <Button type="submit" variant="destructive" disabled={deleting}>
                {deleting && (
                  <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden="true" />
                )}
                {deleting ? "Removing..." : "Remove review"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </main>
  );
}
