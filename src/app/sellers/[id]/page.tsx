"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { api, endpoints } from "@/lib/api";
import { Avatar } from "@/components/shared/Avatar";
import { ProductCard, ProductCardSkeleton } from "@/components/shared/ProductCard";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { Product } from "@/types";

function toProduct(
  raw: Record<string, unknown>,
  index: number,
  sellerId: string,
  sellerName: string
): Product {
  const price = Number(raw.price ?? 0);
  const rawDiscount = raw.discountPrice;
  const discountPrice =
    rawDiscount === null || rawDiscount === undefined || rawDiscount === ""
      ? null
      : Number.isFinite(Number(rawDiscount))
        ? Number(rawDiscount)
        : null;
  const rating = Number(raw.averageRating ?? raw.rating ?? 0);
  const status = ["pending", "approved", "rejected", "archived"].includes(String(raw.status))
    ? (raw.status as Product["status"])
    : "approved";
  const categoryName =
    typeof raw.categoryName === "string" && raw.categoryName.trim()
      ? raw.categoryName.trim()
      : typeof raw.category === "string" && raw.category.trim()
        ? raw.category.trim()
        : "Uncategorized";

  return {
    id: String(raw.id ?? raw._id ?? index),
    name: String(raw.name ?? "Digital product"),
    categoryId: String(raw.categoryId ?? ""),
    categoryName,
    shortDescription: String(raw.shortDescription ?? ""),
    description: String(raw.description ?? ""),
    thumbnail: String(raw.thumbnail ?? ""),
    previewImages: Array.isArray(raw.previewImages) ? raw.previewImages.map(String) : [],
    fileType: String(raw.fileType ?? ""),
    fileSize: Number(raw.fileSize ?? 0),
    price: Number.isFinite(price) ? price : 0,
    discountPrice,
    tags: Array.isArray(raw.tags) ? raw.tags.map(String) : [],
    sellerId: String(raw.sellerId ?? sellerId),
    sellerName: String(raw.sellerName ?? sellerName),
    sellerImage: String(raw.sellerImage ?? ""),
    status,
    rejectionReason: String(raw.rejectionReason ?? ""),
    totalSales: Number(raw.totalSales ?? 0),
    rating: Number.isFinite(rating) ? rating : 0,
    averageRating: raw.averageRating != null ? Number(raw.averageRating) : undefined,
    reviewCount: Number(raw.reviewCount ?? 0),
    createdAt: String(raw.createdAt ?? ""),
    updatedAt: String(raw.updatedAt ?? ""),
  };
}

export default function SellerProfilePage() {
  const params = useParams<{ id: string }>();
  const [seller, setSeller] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    api.get(endpoints.sellers.byId(params.id))
      .then((response) => {
        const result = response as {
          data?: { seller?: Record<string, unknown>; products?: Record<string, unknown>[] } | Record<string, unknown>;
        };
        const data = (result.data ?? response) as Record<string, unknown>;
        const profile = (data.seller && typeof data.seller === "object"
          ? data.seller
          : data) as Record<string, unknown>;
        const products = Array.isArray(data.products)
          ? data.products
          : Array.isArray(profile.products)
            ? profile.products
            : [];
        if (active) setSeller({ ...profile, products });
      })
      .catch((err) => { if (active) setError(err instanceof Error ? err.message : "Seller not found."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [params.id]);

  if (loading) {
    return (
      <main className="mx-auto min-h-screen max-w-6xl px-4 py-12">
        <Card>
          <CardContent className="flex flex-wrap items-center gap-5 p-8">
            <Skeleton className="size-16 rounded-full" />
            <div className="space-y-2">
              <Skeleton className="h-7 w-48" />
              <Skeleton className="h-4 w-72" />
            </div>
          </CardContent>
        </Card>
        <Skeleton className="mb-5 mt-10 h-8 w-36" />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((value) => (
            <ProductCardSkeleton key={value} />
          ))}
        </div>
      </main>
    );
  }
  if (error || !seller) return <main className="mx-auto max-w-5xl px-4 py-16"><p className="text-destructive">{error || "Seller not found."}</p></main>;

  const sellerName = String(seller.storeName ?? seller.name ?? "Seller");
  const rawProducts = Array.isArray(seller.products) ? seller.products as Record<string, unknown>[] : [];
  const products = rawProducts.map((product, index) =>
    toProduct(product, index, params.id, sellerName)
  );
  return (
    <main className="mx-auto min-h-screen max-w-6xl px-4 py-12">
      <Card><CardContent className="flex flex-wrap items-center gap-5 p-8">
        <Avatar src={typeof seller.image === "string" ? seller.image : ""} name={sellerName} size="xl" />
        <div><h1 className="text-3xl font-bold">{sellerName}</h1><p className="mt-2 text-muted-foreground">{String(seller.bio ?? seller.storeDescription ?? "")}</p></div>
      </CardContent></Card>
      <h2 className="mb-5 mt-10 text-2xl font-bold">Products</h2>
      {products.length === 0 ? <p className="text-muted-foreground">No published products found.</p> : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </main>
  );
}
