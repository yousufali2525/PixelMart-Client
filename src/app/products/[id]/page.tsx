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
    return <div className="mx-auto flex w-full max-w-7xl items-center justify-center px-4 py-16 text-muted-foreground sm:px-6 lg:px-8">Loading product details...</div>;
  }

  if (error || !product) {
    return <div className="mx-auto w-full max-w-7xl px-4 py-16 text-center text-sm text-destructive sm:px-6 lg:px-8" role="alert">{error || "Product not found"}</div>;
  }

  const finalPrice = product.discountPrice ?? product.price;
  const discount = Math.max(0, product.price - finalPrice);
  const images = [product.thumbnail, ...product.previewImages].filter(Boolean);
  const isOwnProduct = role === "seller" && user?.id === product.sellerId;

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8 lg:py-16">
      <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
        <div className="min-w-0">
          <SafeImage
            src={image || product.thumbnail}
            alt={product.name}
            className="aspect-[4/3] w-full rounded-2xl border border-border bg-muted object-cover shadow-sm"
          />
          {images.length > 1 && (
            <div className="mt-4 flex gap-2.5 overflow-x-auto pb-2">
              {images.map((src, index) => (
                <button
                  key={`${src}-${index}`}
                  onClick={() => setImage(src)}
                  aria-label={`Show preview image ${index + 1}`}
                  className={`shrink-0 rounded-lg border border-border bg-background p-0.5 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${image === src ? "ring-2 ring-primary ring-offset-2" : "hover:border-primary/50"}`}
                >
                  <div className="size-16 overflow-hidden rounded-md bg-muted sm:size-20">
                    <SafeImage src={src} alt={`${product.name} preview ${index + 1}`} className="h-full w-full object-cover" />
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="min-w-0">
          <Badge variant="secondary">{product.categoryName}</Badge>
          <h1 className="mt-3 break-words text-balance font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">{product.name}</h1>
          <p className="mt-3 text-base leading-7 text-muted-foreground">{product.shortDescription}</p>
          <p className="mt-4 break-words text-sm leading-6 text-muted-foreground">
            By{" "}
            <Link href={`/sellers/${product.sellerId}`} className="rounded font-semibold text-foreground underline underline-offset-4 transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
              {product.sellerName}
            </Link>
            {" - "}Rating {product.rating.toFixed(1)}/5 ({product.reviewCount} reviews)
          </p>

          <div className="mt-6 flex flex-wrap items-baseline gap-3">
            <span className="text-3xl font-bold tracking-tight text-foreground">${finalPrice.toFixed(2)}</span>
            {product.discountPrice !== null && (
              <span className="text-base text-muted-foreground line-through">${product.price.toFixed(2)}</span>
            )}
          </div>

          <dl className="mt-6 grid grid-cols-2 gap-4 rounded-xl border border-border bg-muted/20 p-4 text-sm sm:grid-cols-3">
            <div className="min-w-0">
              <dt className="text-muted-foreground">File type</dt>
              <dd className="mt-0.5 break-words font-medium text-foreground">{product.fileType}</dd>
            </div>
            <div className="min-w-0">
              <dt className="text-muted-foreground">File size</dt>
              <dd className="mt-0.5 break-words font-medium text-foreground">{product.fileSize} MB</dd>
            </div>
            <div className="min-w-0">
              <dt className="text-muted-foreground">Last updated</dt>
              <dd className="mt-0.5 break-words font-medium text-foreground">{new Date(product.updatedAt).toLocaleDateString()}</dd>
            </div>
          </dl>

          {product.tags.length > 0 && (
            <div className="mt-5">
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

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            <Button onClick={() => purchase(true)} disabled={isOwnProduct} className="w-full sm:w-auto">Buy Now</Button>
            <Button variant="outline" onClick={() => purchase(false)} disabled={isOwnProduct} className="w-full sm:w-auto">Add to Cart</Button>
            <WishlistButton product={product} variant="full" className="w-full sm:w-auto" />
            {isOwnProduct && (
              <p className="w-full text-sm text-muted-foreground">You cannot purchase your own product.</p>
            )}
          </div>

          <Card className="mt-8">
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Order Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5 text-sm">
              <div className="flex items-center justify-between gap-4">
                <span className="text-muted-foreground">Subtotal</span>
                <span>${product.price.toFixed(2)}</span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-muted-foreground">Discount</span>
                <span className="text-green-600">-${discount.toFixed(2)}</span>
              </div>
              <div className="flex items-center justify-between gap-4 border-t border-border pt-3 font-semibold">
                <span>Final amount</span>
                <span>${finalPrice.toFixed(2)}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <section className="mt-12 border-t border-border pt-10">
        <h2 className="section-heading">Description</h2>
        <p className="mt-4 max-w-3xl whitespace-pre-line break-words text-base leading-7 text-muted-foreground">{product.description}</p>
      </section>

      <ReviewPanel productId={id} />
    </div>
  );
}
