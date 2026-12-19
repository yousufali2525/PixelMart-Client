"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useEffect, useRef, useState } from "react";
import { SearchX, SlidersHorizontal } from "lucide-react";
import { Pagination } from "@/components/shared/Pagination";
import { ProductCard, ProductCardSkeleton } from "@/components/shared/ProductCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api, endpoints } from "@/lib/api";
import type { ApiResponse, Category, ProductList } from "@/types";

const selectClass = "h-10 w-full rounded-lg border bg-background px-3 text-sm";

const FILTER_KEYS = ["search", "category", "sort", "minPrice", "maxPrice", "rating", "fileType"] as const;

type FilterKey = (typeof FILTER_KEYS)[number];
type Filters = Record<FilterKey, string>;

const readFilters = (params: { get: (key: string) => string | null }): Filters =>
  FILTER_KEYS.reduce((filters, key) => {
    filters[key] = params.get(key) ?? "";
    return filters;
  }, {} as Filters);

const toSearchParams = (filters: Filters) => {
  const next = new URLSearchParams();
  FILTER_KEYS.forEach((key) => {
    if (filters[key]) next.set(key, filters[key]);
  });
  return next;
};

function Explore() {
  const router = useRouter();
  const params = useSearchParams();
  const query = params.toString();
  const [result, setResult] = useState<{ query: string; data?: ProductList; error?: string }>();
  const [categories, setCategories] = useState<Category[]>([]);
  const [filters, setFilters] = useState<Filters>(() => readFilters(params));
  const queryRef = useRef(query);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    api
      .get<ApiResponse<Category[]>>(endpoints.categories.list)
      .then((res) => setCategories(Array.isArray(res.data) ? res.data : []))
      .catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    let active = true;
    api
      .get<ApiResponse<ProductList>>(`${endpoints.products.list}${query ? `?${query}` : ""}`)
      .then((res) => {
        if (active) setResult({ query, data: res.data });
      })
      .catch((error: Error) => {
        if (active) setResult({ query, error: error.message });
      });
    return () => {
      active = false;
    };
  }, [query]);

  useEffect(() => {
    if (query === queryRef.current) return;
    queryRef.current = query;
    setFilters(readFilters(new URLSearchParams(query)));
  }, [query]);

  useEffect(
    () => () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    },
    []
  );

  function pushFilters(nextFilters: Filters) {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
      debounceRef.current = undefined;
    }
    const next = toSearchParams(nextFilters);
    const nextQuery = next.toString();
    const currentQuery = queryRef.current;
    queryRef.current = nextQuery;
    if (nextQuery === currentQuery) return;
    router.push(`/explore${nextQuery ? `?${nextQuery}` : ""}`);
  }

  function updateFilter(key: FilterKey, value: string, debounced = false) {
    const nextFilters = { ...filters, [key]: value };
    setFilters(nextFilters);
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
      debounceRef.current = undefined;
    }
    if (debounced) {
      debounceRef.current = setTimeout(() => pushFilters(nextFilters), 400);
    } else {
      pushFilters(nextFilters);
    }
  }

  function applyFilters(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    pushFilters(filters);
  }

  function changePage(page: number) {
    const next = new URLSearchParams(query);
    next.set("page", String(page));
    router.push(`/explore?${next}`);
  }

  const loading = result?.query !== query;
  const data = result?.data;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="mb-8">
        <h1 className="font-heading text-3xl font-bold tracking-tight">Explore products</h1>
        <p className="mt-2 text-muted-foreground">Find the perfect digital asset with filters and sorting.</p>
      </div>

      <form
        onSubmit={applyFilters}
        className="mb-8 grid gap-3 rounded-xl border bg-muted/20 p-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        <div className="lg:col-span-2">
          <label className="mb-1.5 block text-xs font-medium text-muted-foreground" htmlFor="search">Search</label>
          <Input
            id="search"
            name="search"
            placeholder="Search products"
            value={filters.search}
            onChange={(e) => updateFilter("search", e.target.value, true)}
            className="h-10"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-muted-foreground" htmlFor="category">Category</label>
          <select
            id="category"
            name="category"
            value={filters.category}
            onChange={(e) => updateFilter("category", e.target.value)}
            className={selectClass}
          >
            <option value="">All categories</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>{category.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-muted-foreground" htmlFor="sort">Sort by</label>
          <select
            id="sort"
            name="sort"
            value={filters.sort}
            onChange={(e) => updateFilter("sort", e.target.value)}
            className={selectClass}
          >
            <option value="">Recently added</option>
            <option value="price_asc">Price: low to high</option>
            <option value="price_desc">Price: high to low</option>
            <option value="popular">Best selling</option>
            <option value="rating">Highest rated</option>
          </select>
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-muted-foreground" htmlFor="minPrice">Min price</label>
          <Input
            id="minPrice"
            name="minPrice"
            type="number"
            min="0"
            placeholder="0"
            value={filters.minPrice}
            onChange={(e) => updateFilter("minPrice", e.target.value, true)}
            className="h-10"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-muted-foreground" htmlFor="maxPrice">Max price</label>
          <Input
            id="maxPrice"
            name="maxPrice"
            type="number"
            min="0"
            placeholder="Any"
            value={filters.maxPrice}
            onChange={(e) => updateFilter("maxPrice", e.target.value, true)}
            className="h-10"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-muted-foreground" htmlFor="rating">Rating</label>
          <select
            id="rating"
            name="rating"
            value={filters.rating}
            onChange={(e) => updateFilter("rating", e.target.value)}
            className={selectClass}
          >
            <option value="">Any rating</option>
            {[4, 3, 2, 1].map((n) => (
              <option key={n} value={n}>{n} stars and up</option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-muted-foreground" htmlFor="fileType">File type</label>
          <Input
            id="fileType"
            name="fileType"
            placeholder="e.g. zip"
            value={filters.fileType}
            onChange={(e) => updateFilter("fileType", e.target.value, true)}
            className="h-10"
          />
        </div>
        <div className="flex items-end gap-2">
          <Button type="submit" className="h-10 flex-1" disabled={loading}>
            {loading ? (
              <>
                <span className="mr-2 size-4 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden="true" />
                Applying...
              </>
            ) : (
              <>
                <SlidersHorizontal className="mr-2 size-4" /> Apply
              </>
            )}
          </Button>
        </div>
      </form>

      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((n) => <ProductCardSkeleton key={n} />)}
        </div>
      ) : result?.error ? (
        <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-10 text-center text-destructive" role="alert">
          {result.error}
        </div>
      ) : !data?.products.length ? (
        <div className="flex flex-col items-center rounded-xl border border-dashed p-14 text-center">
          <SearchX className="mb-3 size-10 text-muted-foreground" />
          <h2 className="text-lg font-semibold">No products found</h2>
          <p className="mt-2 max-w-md text-sm text-muted-foreground">
            Try a different keyword or remove some filters to see more results.
          </p>
          <Button variant="outline" className="mt-5" onClick={() => router.push("/explore")}>
            Clear all filters
          </Button>
        </div>
      ) : (
        <>
          <p className="mb-4 text-sm text-muted-foreground">{data.pagination.total} results</p>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {data.products.map((product) => <ProductCard key={product.id} product={product} />)}
          </div>
          <Pagination
            className="mt-8"
            currentPage={data.pagination.page}
            totalPages={data.pagination.totalPages}
            onPageChange={changePage}
            showSinglePage
          />
        </>
      )}
    </div>
  );
}

export default function ExplorePage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-6xl px-4 py-10"><div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{[1, 2, 3, 4, 5, 6].map((n) => <ProductCardSkeleton key={n} />)}</div></div>}>
      <Explore />
    </Suspense>
  );
}
