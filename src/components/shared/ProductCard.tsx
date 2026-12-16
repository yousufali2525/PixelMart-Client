import Link from "next/link";
import { Star } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import type { Product } from "@/types";

interface ProductCardProps {
  product: Product;
  className?: string;
  action?: React.ReactNode;
  href?: string;
}

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export function ProductCard({ product, className, action, href }: ProductCardProps) {
  const link = href ?? `/products/${product.id}`;

  return (
    <Card className={cn("flex h-full flex-col gap-0 overflow-hidden py-0", className)}>
      <Link href={link} className="relative block aspect-[4/3] bg-muted">
        <img src={product.thumbnail} alt={product.name} className="h-full w-full object-cover" />
        <Badge variant="secondary" className="absolute left-3 top-3">
          {product.categoryName}
        </Badge>
      </Link>

      <CardContent className="flex flex-1 flex-col gap-2 p-4">
        <h3 className="line-clamp-2 font-heading font-semibold">{product.name}</h3>
        <p className="truncate text-sm text-muted-foreground">by {product.sellerName}</p>
        <div className="mt-auto flex items-center justify-between gap-3">
          <p className="text-lg font-bold">
            {money.format(product.discountPrice ?? product.price)}
            {product.discountPrice != null && (
              <s className="ml-2 text-sm font-normal text-muted-foreground">
                {money.format(product.price)}
              </s>
            )}
          </p>
          {product.reviewCount > 0 ? (
            <span className="flex items-center gap-1 text-sm">
              <Star className="h-4 w-4 fill-amber-400 text-amber-400" aria-hidden="true" />
              {product.rating.toFixed(1)} ({product.reviewCount})
            </span>
          ) : (
            <span className="text-sm text-muted-foreground">No reviews</span>
          )}
        </div>
      </CardContent>

      <CardFooter className="p-4">
        {action ?? (
          <Link href={link} className={cn(buttonVariants({ variant: "outline" }), "w-full")}>
            View details
          </Link>
        )}
      </CardFooter>
    </Card>
  );
}

export function ProductCardSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn("flex h-full flex-col gap-3 rounded-xl border p-4", className)}>
      <Skeleton className="aspect-[4/3] w-full" />
      <Skeleton className="h-5 w-4/5" />
      <Skeleton className="h-4 w-2/5" />
      <Skeleton className="h-9 w-full" />
    </div>
  );
}