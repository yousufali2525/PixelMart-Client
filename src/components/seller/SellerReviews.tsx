"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  Loader2,
  MessageSquare,
  RefreshCw,
  Star,
  X,
} from "lucide-react";
import { SellerPageHeader } from "@/components/seller/SellerPageHeader";
import {
  SellerEmptyState,
  SellerErrorState,
  SellerLoadingState,
} from "@/components/seller/SellerStates";
import { Avatar } from "@/components/shared/Avatar";
import { Pagination } from "@/components/shared/Pagination";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { api, endpoints } from "@/lib/api";
import { pageRange, readPagination, type PaginationMeta } from "@/lib/pagination";
import type { ApiResponse } from "@/types";

type SellerReview = {
  id?: string;
  productId?: string;
  productName?: string;
  buyerName?: string;
  buyerImage?: string;
  rating?: number;
  comment?: string;
  createdAt?: string;
};

type ReviewsPayload = {
  reviews?: SellerReview[];
  pagination?: unknown;
};

type ReviewProduct = {
  id?: string;
  name?: string;
};

type ProductsPayload =
  | { products?: ReviewProduct[] }
  | ReviewProduct[];

const fallbackMeta: PaginationMeta = {
  total: 0,
  page: 1,
  limit: 10,
  totalPages: 1,
};

const DATE_FORMAT = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
});

const selectClassName =
  "h-10 w-full min-w-0 rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50";

function formatDate(value?: string): string {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : DATE_FORMAT.format(date);
}

function RatingStars({ rating }: { rating: number }) {
  const safe = Math.max(0, Math.min(5, Math.round(rating)));
  return (
    <span
      className="inline-flex items-center gap-0.5"
      aria-label={`${rating} out of 5 stars`}
    >
      {Array.from({ length: 5 }).map((_, index) => (
        <Star
          key={index}
          className={
            index < safe
              ? "size-3.5 fill-amber-400 text-amber-400"
              : "size-3.5 text-muted-foreground/30"
          }
          aria-hidden="true"
        />
      ))}
    </span>
  );
}

export default function SellerReviews() {
  const [reviews, setReviews] = useState<SellerReview[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>(fallbackMeta);
  const [products, setProducts] = useState<ReviewProduct[]>([]);
  const [page, setPage] = useState(1);
  const [rating, setRating] = useState("");
  const [productId, setProductId] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadedOnce, setLoadedOnce] = useState(false);
  const [error, setError] = useState("");
  const requestRef = useRef(0);

  useEffect(() => {
    let active = true;
    api
      .get<ApiResponse<ProductsPayload>>(`${endpoints.products.mine}?limit=50`)
      .then((response) => {
        if (!active) return;
        const payload = response.data;
        const rows = Array.isArray(payload)
          ? payload
          : Array.isArray(payload?.products)
            ? payload.products
            : [];
        setProducts(rows);
      })
      .catch(() => {
        if (active) setProducts([]);
      });
    return () => {
      active = false;
    };
  }, []);

  const fetchReviews = useCallback(
    async (targetPage: number, targetRating: string, targetProductId: string) => {
      const requestId = ++requestRef.current;
      setLoading(true);
      setError("");
      try {
        const params = new URLSearchParams();
        params.set("page", String(targetPage));
        params.set("limit", "10");
        if (targetRating) params.set("rating", targetRating);
        if (targetProductId) params.set("productId", targetProductId);
        const response = await api.get<ApiResponse<ReviewsPayload>>(
          `${endpoints.reviews.seller}?${params.toString()}`
        );
        if (requestId !== requestRef.current) return;
        const data = response.data;
        const rows = Array.isArray(data?.reviews) ? data.reviews : [];
        setReviews(rows);
        setMeta({ ...readPagination(data), page: targetPage });
      } catch (err) {
        if (requestId !== requestRef.current) return;
        setError(err instanceof Error ? err.message : "Unable to load your reviews.");
      } finally {
        if (requestId === requestRef.current) {
          setLoading(false);
          setLoadedOnce(true);
        }
      }
    },
    []
  );

  useEffect(() => {
    void fetchReviews(page, rating, productId);
  }, [fetchReviews, page, rating, productId]);

  function refresh() {
    if (loading) return;
    void fetchReviews(page, rating, productId);
  }

  function changeRating(value: string) {
    setRating(value);
    setPage(1);
  }

  function changeProduct(value: string) {
    setProductId(value);
    setPage(1);
  }

  function clearFilters() {
    setRating("");
    setProductId("");
    setPage(1);
  }

  function changePage(nextPage: number) {
    if (loading || nextPage === page) return;
    setPage(nextPage);
  }

  const initialLoading = loading && !loadedOnce;
  const hasFilters = Boolean(rating || productId);

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6">
      <SellerPageHeader
        title="Product Reviews"
        subtitle="Read-only feedback left by buyers on your products."
        action={
          <Button variant="outline" onClick={refresh} disabled={loading}>
            {loading ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <RefreshCw className="size-4" aria-hidden="true" />
            )}
            {loading ? "Refreshing..." : "Refresh"}
          </Button>
        }
      />

      <Card className="rounded-2xl py-0">
        <CardContent className="p-4 sm:p-5">
          <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_200px_auto]">
            <div className="space-y-2">
              <label
                htmlFor="review-product-filter"
                className="block text-sm font-medium text-foreground"
              >
                Product
              </label>
              <select
                id="review-product-filter"
                value={productId}
                onChange={(event) => changeProduct(event.target.value)}
                className={selectClassName}
                disabled={loading}
              >
                <option value="">All products</option>
                {products.map((product, index) => {
                  const id = String(product.id ?? "");
                  if (!id) return null;
                  return (
                    <option key={id || index} value={id}>
                      {product.name?.trim() || "Untitled product"}
                    </option>
                  );
                })}
              </select>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="review-rating-filter"
                className="block text-sm font-medium text-foreground"
              >
                Rating
              </label>
              <select
                id="review-rating-filter"
                value={rating}
                onChange={(event) => changeRating(event.target.value)}
                className={selectClassName}
                disabled={loading}
              >
                <option value="">All ratings</option>
                {[5, 4, 3, 2, 1].map((value) => (
                  <option key={value} value={value}>
                    {value} {value === 1 ? "star" : "stars"}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-end">
              <Button
                type="button"
                variant="outline"
                onClick={clearFilters}
                disabled={loading || !hasFilters}
                className="w-full sm:w-auto"
              >
                <X className="size-4" aria-hidden="true" />
                Clear filters
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {initialLoading ? (
        <SellerLoadingState label="Loading your reviews..." rows={5} />
      ) : error && !loadedOnce ? (
        <SellerErrorState
          title="Unable to load your reviews"
          message={error}
          onRetry={refresh}
          retrying={loading}
        />
      ) : (
        <div className="space-y-4">
          {error ? (
            <div
              role="alert"
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive"
            >
              <span>{error}</span>
              <Button
                variant="outline"
                size="sm"
                onClick={refresh}
                disabled={loading}
              >
                {loading ? (
                  <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <RefreshCw className="size-3.5" aria-hidden="true" />
                )}
                {loading ? "Retrying..." : "Retry"}
              </Button>
            </div>
          ) : null}

          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-muted-foreground">
              {pageRange(meta)} · {meta.limit} per page
            </p>
            {loading ? (
              <span className="inline-flex items-center gap-2 text-xs text-muted-foreground">
                <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                Updating...
              </span>
            ) : null}
          </div>

          {reviews.length === 0 && !error ? (
            <SellerEmptyState
              icon={<MessageSquare className="size-6" aria-hidden="true" />}
              title={hasFilters ? "No reviews match your filters" : "No reviews yet"}
              description={
                hasFilters
                  ? "Try a different product or rating filter to see more feedback."
                  : "Reviews from buyers who purchased your products will appear here once they leave feedback."
              }
              action={
                hasFilters ? (
                  <Button variant="outline" onClick={clearFilters} disabled={loading}>
                    Clear filters
                  </Button>
                ) : (
                  <Button
                    variant="outline"
                    render={<Link href="/dashboard/seller/products" />}
                  >
                    View my products
                  </Button>
                )
              }
            />
          ) : reviews.length > 0 ? (
            <Card className="rounded-2xl py-0">
              <CardContent className="p-0">
                <Table>
                  <TableHeader className="bg-muted/40 [&_th]:text-xs [&_th]:font-semibold [&_th]:uppercase [&_th]:tracking-wide [&_th]:text-muted-foreground">
                    <TableRow>
                      <TableHead className="px-4">Product</TableHead>
                      <TableHead className="px-4">Buyer</TableHead>
                      <TableHead className="px-4">Rating</TableHead>
                      <TableHead className="px-4">Review</TableHead>
                      <TableHead className="px-4">Date</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {reviews.map((review, index) => {
                      const productName =
                        review.productName?.trim() ||
                        products.find((product) => product.id === review.productId)?.name?.trim() ||
                        "Product";
                      const buyerName = review.buyerName?.trim() || "Anonymous buyer";
                      const reviewRating = Number(review.rating ?? 0);
                      return (
                        <TableRow
                          key={review.id ?? `review-${index}`}
                          className="hover:bg-muted/30"
                        >
                          <TableCell className="max-w-64 px-4 py-3">
                            <p
                              className="truncate font-medium text-foreground"
                              title={productName}
                            >
                              {productName}
                            </p>
                          </TableCell>
                          <TableCell className="px-4 py-3">
                            <div className="flex items-center gap-2.5">
                              <Avatar
                                src={review.buyerImage}
                                name={buyerName}
                                size="sm"
                              />
                              <span className="max-w-36 truncate text-sm text-foreground">
                                {buyerName}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell className="px-4 py-3">
                            <div className="flex flex-col gap-1">
                              <RatingStars rating={reviewRating} />
                              <span className="text-xs text-muted-foreground">
                                {reviewRating}/5
                              </span>
                            </div>
                          </TableCell>
                          <TableCell className="max-w-md min-w-64 px-4 py-3 whitespace-normal break-words text-muted-foreground">
                            {review.comment?.trim() || "No comment provided."}
                          </TableCell>
                          <TableCell className="px-4 py-3 text-muted-foreground">
                            {formatDate(review.createdAt)}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          ) : null}

          <Pagination
            currentPage={meta.page}
            totalPages={meta.totalPages}
            onPageChange={changePage}
            className={loading ? "pointer-events-none opacity-60" : undefined}
          />
        </div>
      )}
    </div>
  );
}
