"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { AlertCircle, Loader2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import { SafeImage } from "@/components/shared/SafeImage";
import { api, endpoints } from "@/lib/api";
import { cn } from "@/lib/utils";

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
    if (loading) return;
    const value = query.trim();
    if (value.length < 3 || value.length > 300) {
      setError("Please describe what you need in 3 to 300 characters.");
      return;
    }
    setLoading(true);
    setError("");
    setSearched(true);
    setItems([]);
    setSummary("");
    try {
      const response = await api.post<{ data?: { summary?: string; recommendations?: Recommendation[] } }>(
        endpoints.ai.recommend,
        { query: value }
      );
      const data = response?.data ?? {};
      setSummary(data.summary ?? "");
      setItems(Array.isArray(data.recommendations) ? data.recommendations : []);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unable to get recommendations.";
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
      <div className="mx-auto max-w-3xl text-center">
        <p className="text-sm font-semibold uppercase tracking-widest text-primary">Smart Shopping</p>
        <h1 className="page-heading mt-3 text-balance">AI Product Recommendations</h1>
        <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-muted-foreground">
          Describe what you need and let our AI find matching digital products from the marketplace.
        </p>
      </div>

      <form onSubmit={search} className="mx-auto mt-8 flex max-w-3xl flex-col gap-3 sm:flex-row">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          minLength={3}
          maxLength={300}
          required
          aria-label="Describe what you need"
          placeholder="Example: modern portfolio website template"
          className="h-11 min-w-0 flex-1 rounded-lg border border-input bg-background px-3.5 text-base text-foreground outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 sm:text-sm"
        />
        <Button type="submit" size="lg" disabled={loading} className="h-11 w-full shrink-0 sm:w-auto">
          {loading ? <Loader2 className="size-5 animate-spin" /> : <Sparkles className="size-5" />}
          {loading ? "Finding..." : "Recommend"}
        </Button>
      </form>

      {error && (
        <div className="mx-auto mt-6 flex max-w-3xl items-start gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive" role="alert">
          <AlertCircle className="mt-0.5 size-5 shrink-0" />
          <div className="min-w-0">
            <p className="font-medium">We could not complete your request</p>
            <p className="mt-1 break-words">{error}</p>
          </div>
        </div>
      )}

      {loading && (
        <div className="mt-10 flex flex-col items-center gap-3 text-muted-foreground" role="status">
          <Loader2 className="size-8 animate-spin text-primary" />
          <p>AI is finding products for you...</p>
        </div>
      )}

      {summary && !loading && (
        <div className="mx-auto mt-8 max-w-3xl rounded-2xl border border-border bg-muted/20 p-5 sm:p-6">
          <h2 className="font-heading text-lg font-semibold text-foreground">AI Summary</h2>
          <p className="mt-2 break-words text-sm leading-6 text-muted-foreground">{summary}</p>
        </div>
      )}

      {!loading && items.length > 0 && (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((product) => (
            <motion.article
              key={product.id}
              whileHover={{ y: -4 }}
              className="group flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-shadow duration-200 hover:shadow-lg"
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-muted">
                <SafeImage src={product.thumbnail} alt={product.name} className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04]" />
              </div>
              <div className="flex flex-1 flex-col p-5">
                {product.categoryName && <p className="truncate text-xs font-medium text-primary">{product.categoryName}</p>}
                <h2 className="mt-2 line-clamp-2 font-heading text-lg font-semibold leading-snug text-foreground">{product.name}</h2>
                <p className="mt-2 line-clamp-3 flex-1 text-sm leading-6 text-muted-foreground">{product.reason ?? "Recommended for you"}</p>
                <p className="mt-3 text-lg font-bold tracking-tight text-foreground">${(product.discountPrice ?? product.price).toFixed(2)}</p>
                <p className="mt-1 text-sm text-muted-foreground">Rating: {(product.rating ?? 0).toFixed(1)}/5</p>
                <Link
                  href={`/products/${product.id}`}
                  className={cn(buttonVariants(), "mt-5 w-full")}
                >
                  View Product
                </Link>
              </div>
            </motion.article>
          ))}
        </div>
      )}

      {!loading && searched && items.length === 0 && !error && (
        <div className="mx-auto mt-10 max-w-3xl rounded-2xl border border-dashed border-border bg-muted/20 p-8 text-center text-sm leading-6 text-muted-foreground sm:p-10">
          {summary || "No matching products found. Try describing your needs differently."}
        </div>
      )}
    </main>
  );
}
