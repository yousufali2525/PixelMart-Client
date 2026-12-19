"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { GitCompareArrows, RefreshCw, Star } from "lucide-react";
import { ProductCard, ProductCardSkeleton } from "@/components/shared/ProductCard";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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

  function reload() {
    setLoading(true);
    setRefresh((value) => value + 1);
  }

  if (!hydrated || (!items.length && loading)) {
    return (
      <main className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8 lg:py-16">
        <div className="mb-8">
          <h1 className="page-heading">Compare products</h1>
          <p className="mt-2 max-w-2xl text-base leading-7 text-muted-foreground">
            Compare price, category, file type, and rating side by side.
          </p>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((value) => <ProductCardSkeleton key={value} />)}
        </div>
      </main>
    );
  }

  if (items.length === 0) {
    return (
      <main className="mx-auto w-full max-w-xl px-4 py-16 sm:px-6 sm:py-20">
        <Card className="rounded-2xl">
          <CardContent className="flex flex-col items-center p-8 text-center sm:p-12">
            <div className="flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <GitCompareArrows className="size-7" aria-hidden="true" />
            </div>
            <h1 className="mt-4 font-heading text-2xl font-bold tracking-tight text-foreground">Nothing to compare yet</h1>
            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
              Add up to 3 products from Explore, then come back to compare them.
            </p>
            <Link href="/explore" className={cn(buttonVariants(), "mt-6")}>
              Browse Products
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
    <main className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8 lg:py-16">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="page-heading">Compare products</h1>
          <p className="mt-2 max-w-2xl text-base leading-7 text-muted-foreground">
            Compare price, category, file type, and rating side by side.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            onClick={reload}
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="mr-2 size-4 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden="true" />
                Refreshing...
              </>
            ) : (
              <>
                <RefreshCw className="mr-2 size-4" /> Refresh
              </>
            )}
          </Button>
          <Button variant="outline" onClick={clear}>
            Clear all
          </Button>
        </div>
      </div>

      {error ? (
        <Card className="rounded-2xl">
          <CardContent className="space-y-4 p-8 text-center sm:p-10">
            <p className="break-words text-sm leading-6 text-destructive" role="alert">{error}</p>
            <Button onClick={reload} disabled={loading}>Try Again</Button>
          </CardContent>
        </Card>
      ) : loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: Math.min(Math.max(items.length, 1), 3) }).map((_, index) => (
            <ProductCardSkeleton key={index} />
          ))}
        </div>
      ) : products.length === 0 ? (
        <Card className="rounded-2xl">
          <CardContent className="p-8 text-center text-sm leading-6 text-muted-foreground sm:p-10">
            No approved products were found for this comparison.
          </CardContent>
        </Card>
      ) : (
        <>
          {products.length < items.length && (
            <p className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm leading-6 text-amber-800">
              Some selected products are no longer available and were removed from the comparison.
            </p>
          )}

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
              <div key={product.id} className="flex h-full min-w-0 flex-col gap-4">
                <ProductCard
                  product={product}
                  className="h-auto"
                  action={
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="h-10 px-4"
                      onClick={() => remove(product.id)}
                    >
                      Remove
                    </Button>
                  }
                />
                <Card className="flex-1 rounded-2xl">
                  <CardContent className="p-4 sm:p-5">
                    <dl className="space-y-2.5 text-sm">
                      {rows.map((row) => (
                        <div key={row.label} className="flex items-start justify-between gap-4">
                          <dt className="shrink-0 text-muted-foreground">{row.label}</dt>
                          <dd className="min-w-0 break-words text-right font-medium">{row.render(product)}</dd>
                        </div>
                      ))}
                    </dl>
                  </CardContent>
                </Card>
              </div>
            ))}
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
