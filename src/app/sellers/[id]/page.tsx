"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { api } from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";

export default function SellerProfilePage() {
  const params = useParams<{ id: string }>();
  const [seller, setSeller] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    api.get(`/api/sellers/${encodeURIComponent(params.id)}`)
      .then((response) => {
        const result = response as Record<string, unknown>;
        const data = (result.data ?? response) as Record<string, unknown>;
        if (active) setSeller(data);
      })
      .catch((err) => { if (active) setError(err instanceof Error ? err.message : "Seller not found."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [params.id]);

  if (loading) return <main className="mx-auto max-w-5xl px-4 py-16">Loading seller profile...</main>;
  if (error || !seller) return <main className="mx-auto max-w-5xl px-4 py-16"><p className="text-destructive">{error || "Seller not found."}</p></main>;

  const products = Array.isArray(seller.products) ? seller.products as Record<string, unknown>[] : [];
  return (
    <main className="mx-auto min-h-screen max-w-6xl px-4 py-12">
      <Card><CardContent className="flex flex-wrap items-center gap-5 p-8">
        {typeof seller.image === "string" && <img src={seller.image} alt="" className="h-20 w-20 rounded-full object-cover" />}
        <div><h1 className="text-3xl font-bold">{String(seller.storeName ?? seller.name ?? "Seller")}</h1><p className="mt-2 text-muted-foreground">{String(seller.storeDescription ?? seller.bio ?? "")}</p></div>
      </CardContent></Card>
      <h2 className="mb-5 mt-10 text-2xl font-bold">Products</h2>
      {products.length === 0 ? <p className="text-muted-foreground">No published products found.</p> : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product, index) => (
            <Link key={String(product.id ?? product._id ?? index)} href={`/products/${String(product.id ?? product._id)}`} className="rounded-xl border p-4 transition hover:shadow-lg">
              {typeof product.thumbnail === "string" && <img src={product.thumbnail} alt="" className="mb-3 aspect-video w-full rounded-lg object-cover" />}
              <h3 className="font-semibold">{String(product.name ?? "Digital product")}</h3>
              <p className="mt-2 font-bold">${Number(product.discountPrice ?? product.price ?? 0).toFixed(2)}</p>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}
