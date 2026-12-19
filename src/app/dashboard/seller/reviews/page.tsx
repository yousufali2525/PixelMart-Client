"use client";

import { useCallback, useEffect, useState } from "react";
import { RefreshCw, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { api, endpoints } from "@/lib/api";

type Review = {
  id: string;
  productId?: string;
  productName?: string;
  buyerName?: string;
  rating: number;
  comment: string;
  createdAt?: string;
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

export default function SellerReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [productNames, setProductNames] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [rating, setRating] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await api.get(endpoints.products.mine);
      const products = rowsFrom(response).map((item) => item as unknown as { id?: string; _id?: string; name?: string });
      const names: Record<string, string> = {};
      for (const product of products) {
        const id = String(product.id ?? product._id ?? "");
        if (id && product.name) names[id] = product.name;
      }
      setProductNames(names);
      const results = await Promise.allSettled(
        Object.keys(names).map((id) => api.get(endpoints.reviews.byProduct(id)))
      );
      setReviews(
        results.flatMap((result) => result.status === "fulfilled" ? rowsFrom(result.value) : [])
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load seller reviews");
      setReviews([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const filtered = reviews.filter((review) => {
    const matchesSearch = `${review.buyerName ?? ""} ${review.comment} ${review.productName ?? productNames[review.productId ?? ""] ?? ""}`
      .toLowerCase()
      .includes(search.toLowerCase());
    const matchesRating = !rating || Number(review.rating) >= Number(rating);
    return matchesSearch && matchesRating;
  });

  return (
    <main className="mx-auto min-h-screen max-w-6xl px-4 py-10">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-3xl font-bold">Product Reviews</h1>
          <p className="mt-2 text-muted-foreground">Customer feedback across all your products.</p>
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

      <div className="mb-6 grid gap-3 sm:grid-cols-[1fr_180px]">
        <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by buyer, product, or comment" />
        <select
          value={rating}
          onChange={(e) => setRating(e.target.value)}
          className="h-10 w-full rounded-lg border bg-background px-3 text-sm"
          aria-label="Filter by rating"
        >
          <option value="">All ratings</option>
          {[5, 4, 3, 2, 1].map((value) => <option key={value} value={value}>{value} stars and up</option>)}
        </select>
      </div>

      {error && <p className="mb-4 text-sm text-destructive" role="alert">{error}</p>}

      {loading ? (
        <p className="text-muted-foreground">Loading reviews...</p>
      ) : filtered.length === 0 ? (
        <Card><CardContent className="p-10 text-center text-muted-foreground">No reviews match your filters.</CardContent></Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((review) => (
            <Card key={review.id}>
              <CardContent className="space-y-3 p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-semibold">{review.productName ?? productNames[review.productId ?? ""] ?? "Product"}</h2>
                    <p className="mt-1 text-sm text-muted-foreground">{review.buyerName ?? "Buyer"}</p>
                  </div>
                  <div className="flex items-center gap-1 text-amber-500">
                    <Star className="size-4 fill-current" />
                    <span className="text-sm font-medium">{review.rating}/5</span>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground">{review.comment}</p>
                {review.createdAt && <p className="text-xs text-muted-foreground">{new Date(review.createdAt).toLocaleDateString()}</p>}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </main>
  );
}
