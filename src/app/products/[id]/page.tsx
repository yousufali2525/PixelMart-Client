"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAuthContext } from "@/components/providers/AuthProvider";
import { api, endpoints } from "@/lib/api";
import { useCart } from "@/store/cart";
import type { ApiResponse, Product, Review } from "@/types";
import ReviewPanel from "@/components/products/ReviewPanel";

export default function ProductDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { isAuthenticated, role } = useAuthContext();
  const add = useCart((s) => s.add);

  const [product, setProduct] = useState<Product | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [image, setImage] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get<ApiResponse<Product>>(endpoints.products.detail(id))
      .then((res) => {
        setProduct(res.data);
        setImage(res.data.thumbnail);
      })
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
    api
      .get<ApiResponse<Review[]>>(endpoints.reviews.byProduct(id))
      .then((res) => setReviews(Array.isArray(res.data) ? res.data : []))
      .catch(() => setReviews([]));
  }, [id]);

  function purchase(goToCart: boolean) {
    if (!product) return;
    if (!isAuthenticated) {
      toast.info("Please login to purchase");
      router.push(`/login?redirect=/products/${id}`);
      return;
    }
    if (role !== "buyer") {
      toast.error("Only buyers can purchase products");
      return;
    }
    add(product);
    toast.success("Added to cart");
    if (goToCart) router.push("/cart");
  }

  if (loading) return <div className="mx-auto max-w-6xl px-4 py-16">Loading...</div>;
  if (error || !product)
    return <div className="mx-auto max-w-6xl px-4 py-16" role="alert">{error || "Product not found"}</div>;

  const finalPrice = product.discountPrice ?? product.price;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="grid gap-10 md:grid-cols-2">
        <div>
          <img src={image} alt={product.name} className="aspect-[4/3] w-full rounded-xl border object-cover" />
          <div className="mt-3 flex gap-2 overflow-x-auto">
            {[product.thumbnail, ...product.previewImages].map((src) => (
              <button key={src} onClick={() => setImage(src)} aria-label="Show image">
                <img src={src} alt="" className="size-16 rounded-md border object-cover" />
              </button>
            ))}
          </div>
        </div>

        <div>
          <Badge variant="secondary">{product.categoryName}</Badge>
          <h1 className="mt-3 font-heading text-3xl font-bold">{product.name}</h1>
          <p className="mt-2 text-muted-foreground">{product.shortDescription}</p>
          <p className="mt-3 text-sm">
            By{" "}
            <Link href={`/sellers/${product.sellerId}`} className="font-semibold underline">
              {product.sellerName}
            </Link>{" "}
            | Rating {product.rating.toFixed(1)}/5 ({product.reviewCount} reviews)
          </p>

          <div className="mt-5 flex items-baseline gap-3">
            <span className="text-3xl font-bold">${finalPrice}</span>
            {product.discountPrice !== null && (
              <span className="text-muted-foreground line-through">${product.price}</span>
            )}
          </div>

          <dl className="mt-5 grid grid-cols-2 gap-2 text-sm">
            <dt className="text-muted-foreground">File type</dt>
            <dd>{product.fileType}</dd>
            <dt className="text-muted-foreground">File size</dt>
            <dd>{product.fileSize} MB</dd>
            <dt className="text-muted-foreground">Last updated</dt>
            <dd>{new Date(product.updatedAt).toLocaleDateString()}</dd>
          </dl>

          <div className="mt-4 flex flex-wrap gap-2">
            {product.tags.map((t) => <Badge key={t} variant="outline">{t}</Badge>)}
          </div>

          <div className="mt-6 flex gap-3">
            <Button onClick={() => purchase(true)}>Buy now</Button>
            <Button variant="outline" onClick={() => purchase(false)}>Add to cart</Button>
          </div>
        </div>
      </div>

      <section className="mt-12">
        <h2 className="font-heading text-xl font-bold">Description</h2>
        <p className="mt-3 whitespace-pre-line text-muted-foreground">{product.description}</p>
      </section>

      <ReviewPanel productId={id} />
    </div>
  );
}
