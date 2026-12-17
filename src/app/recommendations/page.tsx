"use client";

import { useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";

type Recommendation = {
  id: string;
  name: string;
  thumbnail?: string;
  categoryName?: string;
  price: number;
  discountPrice?: number | null;
  rating?: number;
  sellerName?: string;
  reason?: string;
};

export default function RecommendationsPage() {
  const [query, setQuery] = useState("");
  const [items, setItems] = useState<Recommendation[]>([]);
  const [summary, setSummary] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searched, setSearched] = useState(false);

  async function search(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (query.trim().length < 3 || query.trim().length > 300) {
      setError("Please enter between 3 and 300 characters.");
      return;
    }

    setLoading(true);
    setError("");
    setSearched(true);
    setItems([]);
    setSummary("");

    try {
      const response: any = await api.post("/api/ai/recommend", {
        query: query.trim(),
      });

      const data = response?.data ?? {};
      setSummary(data.summary ?? "");
      setItems(
        Array.isArray(data.recommendations)
          ? data.recommendations
          : []
      );
    } catch (err: any) {
      setError(err.message ?? "Unable to get recommendations.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-12">
      <div className="mx-auto max-w-3xl text-center">
        <p className="text-sm font-semibold uppercase tracking-widest text-primary">
          Smart Shopping
        </p>
        <h1 className="mt-3 text-3xl font-bold md:text-5xl">
          AI Product Recommendations
        </h1>
        <p className="mt-3 text-muted-foreground">
          Describe what you need and let AI find matching digital products.
        </p>
      </div>

      <form onSubmit={search} className="mx-auto mt-8 flex max-w-3xl flex-col gap-3 sm:flex-row">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          minLength={3}
          maxLength={300}
          required
          placeholder="Example: Modern portfolio website template"
          className="min-w-0 flex-1 rounded-xl border bg-background p-4"
        />
        <button
          type="submit"
          disabled={loading}
          className="rounded-xl bg-primary px-7 py-4 font-semibold text-primary-foreground disabled:opacity-50"
        >
          {loading ? "Finding..." : "Recommend"}
        </button>
      </form>

      {error && (
        <p className="mx-auto mt-5 max-w-3xl text-center text-red-500">
          {error}
        </p>
      )}

      {summary && (
        <div className="mx-auto mt-8 max-w-3xl rounded-xl border p-5">
          <h2 className="font-bold">AI Summary</h2>
          <p className="mt-2 text-muted-foreground">{summary}</p>
        </div>
      )}

      {loading && (
        <p className="mt-10 text-center text-muted-foreground">
          AI is finding products for you...
        </p>
      )}

      {!loading && items.length > 0 && (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((product) => (
            <article key={product.id} className="overflow-hidden rounded-xl border">
              {product.thumbnail && (
                <img
                  src={product.thumbnail}
                  alt={product.name}
                  className="aspect-video w-full object-cover"
                />
              )}
              <div className="p-5">
                <p className="text-xs text-primary">{product.categoryName}</p>
                <h2 className="mt-2 text-lg font-bold">{product.name}</h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  {product.reason}
                </p>
                <p className="mt-3 font-bold">
                  ${product.discountPrice ?? product.price}
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Rating: {product.rating ?? 0}/5
                </p>
                <Link
                  href={`/products/${product.id}`}
                  className="mt-4 inline-block rounded-lg bg-primary px-5 py-2 text-primary-foreground"
                >
                  View Product
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}

      {!loading && searched && items.length === 0 && !error && (
        <p className="mt-10 text-center text-muted-foreground">
          {summary || "No matching products found. Try another description."}
        </p>
      )}
    </main>
  );
}
