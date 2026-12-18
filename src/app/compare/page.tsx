"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { GitCompareArrows, RefreshCw, Star, X } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { SafeImage } from "@/components/shared/SafeImage";
import { api, endpoints } from "@/lib/api";
import { cn } from "@/lib/utils";
import { useCompare } from "@/store/compare";
import type { ApiResponse, Product } from "@/types";

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

function isProduct(value: unknown): value is Product {
  return Boolean(
    value &&
      typeof value === "object" &&
      typeof (value as { id?: unknown }).id === "string"
  );
}

function productsFrom(value: unknown): Product[] {
  if (Array.isArray(value)) return value.filter(isProduct);
  if (!value || typeof value !== "object") return [];
  const record = value as { products?: unknown; items?: unknown; data?: unknown };
  if (Array.isArray(record.products)) return record.products.filter(isProduct);
  if (Array.isArray(record.items)) return record.items.filter(isProduct);
  if (record.data !== undefined) return productsFrom(record.data);
  return [];
}

export default function ComparePage() {
  const [hydrated, setHydrated] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(0);
  const items = useCompare((state) => state.items);
  const remove = useCompare((state) => state.remove);
  const clear = useCompare((state) => state.clear);
  const key = items.map((item) => item.id).join(",");

  useEffect(() => {
    setHydrated(true);
  }, []);

  useEffect(() => {
    let active = true;

    if (!key) {
      setProducts([]);
      setError("");
      setLoading(false);
      return () => {
        active = false;
      };
    }

    setLoading(true);
    setError("");

    api
      .post<ApiResponse<unknown>>(endpoints.products.compare, {
        productIds: key.split(","),
      })
      .then((response) => {
        if (active) setProducts(productsFrom(response.data));
      })
      .catch((cause: unknown) => {
        if (!active) return;
        setProducts([]);
        setError(cause instanceof Error ? cause.message : "Could not load products for comparison");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [key, refresh]);

  if (!hydrated || (!items.length && loading)) {
    return (
      <main className="mx-auto max-w-6xl px-4 py-16 text-center text-muted-foreground">
        Loading comparison...
      </main>
    );
  }

  if (items.length === 0) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16">
        <Card>
          <CardContent className="flex flex-col items-center p-12 text-center">
            <GitCompareArrows className="size-12 text-muted-foreground" />
            <h1 className="mt-4 text-2xl font-bold">Nothing to compare yet</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Add up to 3 products from Explore, then come back to compare them.
            </p>
            <Link href="/explore" className="mt-6 inline-flex">
              <Button>Browse Products</Button>
            </Link>
          </CardContent>
        </Card>
      </main>
    );
  }

  const rows = [
    {
      label: "Price",
      render: (product: Product) => (
        <span className="font-semibold">
          {money.format(product.discountPrice ?? product.price)}
          {product.discountPrice != null && (
            <s className="ml-2 text-sm font-normal text-muted-foreground">
              {money.format(product.price)}
            </s>
          )}
        </span>
      ),
    },
    {
      label: "Category",
      render: (product: Product) => product.categoryName || "-",
    },
    {
      label: "File type",
      render: (product: Product) => product.fileType || "-",
    },
    {
      label: "Rating",
      render: (product: Product) =>
        product.reviewCount > 0 ? (
          <span className="inline-flex items-center gap-1">
            <Star className="size-4 fill-amber-400 text-amber-400" aria-hidden="true" />
            {product.rating.toFixed(1)} ({product.reviewCount})
          </span>
        ) : (
          <span className="text-muted-foreground">No reviews</span>
        ),
    },
  ];

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold">Compare products</h1>
          <p className="mt-2 text-muted-foreground">
            Compare price, category, file type, and rating side by side.
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => setRefresh((value) => value + 1)}
            disabled={loading}
          >
            <RefreshCw className="mr-2 size-4" /> Refresh
          </Button>
          <Button variant="outline" onClick={clear}>
            Clear all
          </Button>
        </div>
      </div>

      {error ? (
        <Card>
          <CardContent className="space-y-4 p-10 text-center">
            <p className="text-sm text-destructive" role="alert">{error}</p>
            <Button onClick={() => setRefresh((value) => value + 1)}>Try Again</Button>
          </CardContent>
        </Card>
      ) : loading ? (
        <p className="text-muted-foreground">Loading comparison...</p>
      ) : products.length === 0 ? (
        <Card>
          <CardContent className="p-10 text-center text-muted-foreground">
            No approved products were found for this comparison.
          </CardContent>
        </Card>
      ) : (
        <>
          {products.length < items.length && (
            <p className="mb-4 text-sm text-amber-600">
              Some selected products are no longer available and were removed from the comparison.
            </p>
          )}

          <div className="overflow-x-auto rounded-xl border">
            <table className="w-full min-w-[720px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b bg-muted/30">
                  <th className="w-40 p-4 font-medium text-muted-foreground">Feature</th>
                  {products.map((product) => (
                    <th key={product.id} className="min-w-52 p-4 align-top">
                      <div className="flex items-start gap-3">
                        <div className="size-14 shrink-0 overflow-hidden rounded-lg bg-muted">
                          <SafeImage
                            src={product.thumbnail}
                            alt={product.name}
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <Link
                            href={`/products/${product.id}`}
                            className="line-clamp-2 font-heading font-semibold hover:text-primary"
                          >
                            {product.name}
                          </Link>
                          <p className="mt-1 truncate text-xs text-muted-foreground">
                            {product.sellerName}
                          </p>
                        </div>
                        <button
                          type="button"
                          aria-label={`Remove ${product.name} from comparison`}
                          onClick={() => remove(product.id)}
                          className="rounded p-1 text-muted-foreground hover:text-foreground"
                        >
                          <X className="size-4" />
                        </button>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.label} className="border-b last:border-0">
                    <th className="p-4 font-medium text-muted-foreground">{row.label}</th>
                    {products.map((product) => (
                      <td key={product.id} className={cn("p-4 align-top")}>
                        {row.render(product)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-8 text-right">
            <Link href="/explore" className={cn(buttonVariants({ variant: "outline" }))}>
              Continue exploring
            </Link>
          </div>
        </>
      )}
    </main>
  );
}
