"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuthContext } from "@/components/providers/AuthProvider";
import { api, endpoints } from "@/lib/api";
import { SafeImage } from "@/components/shared/SafeImage";
import { WishlistButton } from "@/components/shared/WishlistButton";
import { useCart } from "@/store/cart";
import type { ApiResponse, Product } from "@/types";
import ReviewPanel from "@/components/products/ReviewPanel";

export default function ProductDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { isAuthenticated, isLoading, role, user } = useAuthContext();
  const add = useCart((s) => s.add);

  const [product, setProduct] = useState<Product | null>(null);
  const [image, setImage] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    api
      .get<ApiResponse<Product>>(endpoints.products.detail(id))
      .then((res) => {
        if (!active) return;
        setProduct(res.data);
        setImage(res.data.thumbnail);
      })
      .catch((e: Error) => {
        if (active) setError(e.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  function purchase(goToCart: boolean) {
    if (!product || isLoading) return;
    if (!isAuthenticated) {
      toast.info("Please log in to continue your purchase");
      router.push(`/login?redirect=${encodeURIComponent(`/products/${id}`)}`);
      return;
    }
    if (role === "seller" && user?.id === product.sellerId) {
      toast.error("You cannot purchase your own product");
      return;
    }
    if (role !== "buyer") {
      toast.error("Only buyer accounts can purchase products");
      return;
    }
    add(product);
    toast.success("Added to cart");
    if (goToCart) router.push("/cart");
  }

  if (loading) {
    return <div className="mx-auto max-w-6xl px-4 py-16 text-muted-foreground">Loading product details...</div>;
  }

  if (error || !product) {
    return <div className="mx-auto max-w-6xl px-4 py-16 text-destructive" role="alert">{error || "Product not found"}</div>;
  }

  const finalPrice = product.discountPrice ?? product.price;
  const discount = Math.max(0, product.price - finalPrice);
  const images = [product.thumbnail, ...product.previewImages].filter(Boolean);
  const isOwnProduct = role === "seller" && user?.id === product.sellerId;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="grid gap-10 lg:grid-cols-2">
        <div>
          <SafeImage src={image || product.thumbnail} alt={product.name} className="aspect-[4/3] w-full rounded-xl border bg-muted object-cover" />
          {images.length > 1 && (
            <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
              {images.map((src, index) => (
                <button
                  key={`${src}-${index}`}
                  onClick={() => setImage(src)}
                  aria-label={`Show preview image ${index + 1}`}
                  className={`shrink-0 rounded-md border ${image === src ? "ring-2 ring-primary" : ""}`}
                >
                  <div className="size-16 overflow-hidden rounded-md bg-muted">
                    <SafeImage src={src} alt={`${product.name} preview ${index + 1}`} className="h-full w-full object-cover" />
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <Badge variant="secondary">{product.categoryName}</Badge>
          <h1 className="mt-3 font-heading text-3xl font-bold">{product.name}</h1>
          <p className="mt-2 text-muted-foreground">{product.shortDescription}</p>
          <p className="mt-3 text-sm text-muted-foreground">
            By{" "}
            <Link href={`/sellers/${product.sellerId}`} className="font-semibold text-foreground underline underline-offset-4">
              {product.sellerName}
            </Link>
            {" - "}Rating {product.rating.toFixed(1)}/5 ({product.reviewCount} reviews)
          </p>

          <div className="mt-5 flex items-baseline gap-3">
            <span className="text-3xl font-bold">${finalPrice.toFixed(2)}</span>
            {product.discountPrice !== null && (
              <span className="text-muted-foreground line-through">${product.price.toFixed(2)}</span>
            )}
          </div>

          <dl className="mt-5 grid grid-cols-2 gap-3 text-sm">
            <div>
              <dt className="text-muted-foreground">File type</dt>
              <dd className="font-medium">{product.fileType}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">File size</dt>
              <dd className="font-medium">{product.fileSize} MB</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Last updated</dt>
              <dd className="font-medium">{new Date(product.updatedAt).toLocaleDateString()}</dd>
            </div>
          </dl>

          {product.tags.length > 0 && (
            <div className="mt-4">
              <p className="text-sm font-medium text-muted-foreground">Tags</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {product.tags.map((tag) => (
                  <Badge
                    key={tag}
                    variant="secondary"
                    className="rounded-full px-2.5 py-0.5 text-xs font-medium"
                  >
                    {tag}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          <div className="mt-6 flex flex-wrap gap-3">
            <Button onClick={() => purchase(true)} disabled={isOwnProduct}>Buy Now</Button>
            <Button variant="outline" onClick={() => purchase(false)} disabled={isOwnProduct}>Add to Cart</Button>
            <WishlistButton product={product} variant="full" />
            {isOwnProduct && (
              <p className="w-full text-sm text-muted-foreground">You cannot purchase your own product.</p>
            )}
          </div>

          <Card className="mt-6">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Order Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span>${product.price.toFixed(2)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Discount</span>
                <span className="text-green-600">-${discount.toFixed(2)}</span>
              </div>
              <div className="flex items-center justify-between border-t pt-2 font-semibold">
                <span>Final amount</span>
                <span>${finalPrice.toFixed(2)}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <section className="mt-12">
        <h2 className="font-heading text-2xl font-bold">Description</h2>
        <p className="mt-3 whitespace-pre-line leading-7 text-muted-foreground">{product.description}</p>
      </section>

      <ReviewPanel productId={id} />
    </div>
  );
}
