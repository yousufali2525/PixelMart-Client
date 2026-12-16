import Image from "next/image";
import Link from "next/link";
import { Star, ShoppingBag } from "lucide-react";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import type { Product } from "@/types";

interface ProductCardProps {
  product: Product;
  className?: string;
  /** Optional action area (e.g. add to cart). Falls back to a "View" link. */
  action?: React.ReactNode;
  href?: string;
}

function formatPrice(price: number): string {
  if (Number.isNaN(price)) return "$0.00";
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(price);
}

export function ProductCard({ product, className, action, href }: ProductCardProps) {
  const id = product._id || product.id || "";
  const productHref = href || `/products/${id}`;
  const image = product.thumbnail || product.images?.[0] || null;
  const category = product.category || "Digital";
  const rating = typeof product.averageRating === "number" ? product.averageRating : null;
  const sellerName = product.seller?.name || "PixelMart Seller";
  const hasDiscount =
    typeof product.discountPrice === "number" && product.discountPrice >= 0 && product.discountPrice < product.price;
  const displayPrice = hasDiscount ? (product.discountPrice as number) : product.price;

  return (
    <Card
      className={cn(
        "group flex h-full flex-col overflow-hidden rounded-2xl border-border/80 bg-card py-0 gap-0 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md",
        className
      )}
    >
      <Link href={productHref} className="relative block overflow-hidden bg-muted">
        <div className="relative aspect-[4/3] w-full">
          {image ? (
            <Image
              src={image}
              alt={product.title}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
              className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-primary/10 via-background to-accent">
              <ShoppingBag className="h-10 w-10 text-primary/40" aria-hidden="true" />
            </div>
          )}
        </div>
        <div className="absolute left-3 top-3 flex flex-wrap gap-2">
          <Badge variant="secondary" className="bg-background/90 text-foreground backdrop-blur-sm">
            {category}
          </Badge>
          {product.isFeatured ? (
            <Badge className="bg-primary text-primary-foreground">Featured</Badge>
          ) : null}
        </div>
      </Link>

      <CardContent className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <Link href={productHref} className="block">
              <h3 className="line-clamp-2 font-heading text-base font-semibold leading-snug tracking-tight text-foreground transition-colors group-hover:text-primary">
                {product.title}
              </h3>
            </Link>
            <p className="mt-1 truncate text-xs text-muted-foreground">by {sellerName}</p>
          </div>
        </div>

        <div className="mt-auto flex items-center justify-between gap-3 pt-1">
          <div className="flex items-baseline gap-2">
            <span className="text-lg font-bold text-foreground">{formatPrice(displayPrice)}</span>
            {hasDiscount ? (
              <span className="text-sm text-muted-foreground line-through">{formatPrice(product.price)}</span>
            ) : null}
          </div>
          {rating !== null ? (
            <div className="flex items-center gap-1 text-sm text-muted-foreground">
              <Star className="h-4 w-4 fill-amber-400 text-amber-400" aria-hidden="true" />
              <span className="font-medium text-foreground">{rating.toFixed(1)}</span>
              {typeof product.totalReviews === "number" ? (
                <span className="text-xs">({product.totalReviews})</span>
              ) : null}
            </div>
          ) : (
            <span className="text-xs text-muted-foreground">New</span>
          )}
        </div>
      </CardContent>

      <CardFooter className="border-t border-border/70 p-4 pt-4">
        {action ?? (
          <Button className="w-full" variant="outline" render={<Link href={productHref} />}>
            View details
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}

export function ProductCardSkeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "flex h-full flex-col overflow-hidden rounded-2xl border border-border/80 bg-card",
        className
      )}
    >
      <Skeleton className="aspect-[4/3] w-full rounded-none" />
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="space-y-2">
          <Skeleton className="h-5 w-4/5" />
          <Skeleton className="h-4 w-2/5" />
        </div>
        <div className="mt-auto flex items-center justify-between gap-3 pt-2">
          <Skeleton className="h-6 w-20" />
          <Skeleton className="h-4 w-14" />
        </div>
      </div>
      <div className="border-t border-border/70 p-4">
        <Skeleton className="h-9 w-full rounded-lg" />
      </div>
    </div>
  );
}
