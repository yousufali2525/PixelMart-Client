"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useEffect, useState } from "react";
import { Pagination } from "@/components/shared/Pagination";
import { ProductCard, ProductCardSkeleton } from "@/components/shared/ProductCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api, endpoints } from "@/lib/api";
import type { ApiResponse, Category, ProductList } from "@/types";

const selectClass = "h-9 w-full rounded-md border bg-background px-3 text-sm";

function Explore() {
  const router = useRouter();
  const params = useSearchParams();
  const query = params.toString();
  const [result, setResult] = useState<{ query: string; data?: ProductList; error?: string }>();
  const [categories, setCategories] = useState<Category[]>([]);
  const get = (key: string) => params.get(key) ?? "";

  useEffect(() => {
    api
      .get<ApiResponse<Category[]>>(endpoints.categories.list)
      .then((res) => setCategories(Array.isArray(res.data) ? res.data : []))
      .catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    let active = true;
    api
      .get<ApiResponse<ProductList>>(`${endpoints.products.list}?${query}`)
      .then((res) => active && setResult({ query, data: res.data }))
      .catch((error: Error) => active && setResult({ query, error: error.message }));
    return () => {
      active = false;
    };
  }, [query]);

  function applyFilters(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const next = new URLSearchParams();
    new FormData(e.currentTarget).forEach((value, key) => {
      if (value) next.set(key, String(value));
    });
    router.push(`/explore?${next}`);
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
      <h1 className="font-heading text-3xl font-bold">Explore products</h1>

      <form
        key={`${query}-${categories.length}`}
        onSubmit={applyFilters}
        className="my-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
      >
        <Input name="search" placeholder="Search" defaultValue={get("search")} />
        <select name="category" defaultValue={get("category")} className={selectClass}>
          <option value="">All categories</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>{category.name}</option>
          ))}
        </select>
        <Input name="minPrice" type="number" min="0" placeholder="Min price" defaultValue={get("minPrice")} />
        <Input name="maxPrice" type="number" min="0" placeholder="Max price" defaultValue={get("maxPrice")} />
        <select name="rating" defaultValue={get("rating")} className={selectClass}>
          <option value="">Any rating</option>
          {[4, 3, 2, 1].map((n) => (
            <option key={n} value={n}>{n} and up</option>
          ))}
        </select>
        <Input name="fileType" placeholder="File type, e.g. zip" defaultValue={get("fileType")} />
        <select name="sort" defaultValue={get("sort")} className={selectClass}>
          <option value="">Recently added</option>
          <option value="price_asc">Price: low to high</option>
          <option value="price_desc">Price: high to low</option>
          <option value="popular">Best selling</option>
        </select>
        <Button type="submit">Apply</Button>
      </form>

      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => <ProductCardSkeleton key={n} />)}
        </div>
      ) : result?.error ? (
        <p role="alert">{result.error}</p>
      ) : !data?.products.length ? (
        <p className="text-muted-foreground">No products match. Change the search or filters.</p>
      ) : (
        <>
          <p className="mb-4 text-sm">{data.pagination.total} results</p>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {data.products.map((product) => <ProductCard key={product.id} product={product} />)}
          </div>
          <Pagination
            className="mt-8"
            currentPage={data.pagination.page}
            totalPages={data.pagination.totalPages}
            onPageChange={changePage}
          />
        </>
      )}
    </div>
  );
}

export default function ExplorePage() {
  return (
    <Suspense>
      <Explore />
    </Suspense>
  );
}