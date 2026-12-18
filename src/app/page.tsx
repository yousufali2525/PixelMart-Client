"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { ArrowRight, Download, ShieldCheck, Sparkles, Store } from "lucide-react";
import { MediaImage } from "@/components/shared/MediaImage";
import { ProductCard } from "@/components/shared/ProductCard";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api, endpoints } from "@/lib/api";
import type { ApiResponse, Product, Review } from "@/types";

type Creator = { sellerId: string; name: string; image: string; productCount: number };

const assetTypes = [
  "Website Templates",
  "UI Kits",
  "Source Code",
  "Graphics",
  "E-books",
  "Presentations",
];

const reasons = [
  { title: "Secure payments", text: "Every payment is verified on the server before access is granted.", icon: ShieldCheck },
  { title: "Instant downloads", text: "Get your files right after a successful purchase.", icon: Download },
  { title: "Creator tools", text: "Sellers can manage products, track sales, and monitor earnings.", icon: Store },
  { title: "Smart discovery", text: "Search, filter, and get AI recommendations tailored to your needs.", icon: Sparkles },
];

function useData<T>(path: string) {
  const [data, setData] = useState<T | undefined>(undefined);
  useEffect(() => {
    let active = true;
    api
      .get<ApiResponse<T>>(path)
      .then((res) => {
        if (active) setData(res.data);
      })
      .catch(() => {
        if (active) setData(undefined);
      });
    return () => {
      active = false;
    };
  }, [path]);
  return data;
}

function Section({ title, children, action }: { title: string; children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.35 }}
      className="mx-auto max-w-6xl px-4 py-12"
    >
      <div className="mb-6 flex items-end justify-between gap-4">
        <h2 className="font-heading text-2xl font-bold tracking-tight md:text-3xl">{title}</h2>
        {action}
      </div>
      {children}
    </motion.section>
  );
}

function ProductSection({ title, path, limit }: { title: string; path: string; limit?: number }) {
  const products = useData<Product[]>(path);
  const items = limit && products ? products.slice(0, limit) : products;
  return (
    <Section
      title={title}
      action={
        <Link href="/explore" className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">
          View all <ArrowRight className="size-4" />
        </Link>
      }
    >
      {items?.length ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((product) => (
            <motion.div key={product.id} whileHover={{ y: -4 }} transition={{ duration: 0.2 }}>
              <ProductCard product={product} />
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed p-10 text-center text-muted-foreground">
          No products to show yet. Check back soon.
        </div>
      )}
    </Section>
  );
}

export default function HomePage() {
  const creators = useData<Creator[]>(endpoints.products.creators);
  const reviews = useData<Review[]>(endpoints.reviews.latest);

  return (
    <>
      <section className="overflow-hidden bg-primary text-primary-foreground">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 md:grid-cols-2 md:py-20">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
            <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-primary-foreground/80">Digital Marketplace</p>
            <h1 className="font-heading text-4xl font-bold leading-tight md:text-5xl">
              Premium digital products from independent creators
            </h1>
            <p className="mt-4 max-w-xl text-base text-primary-foreground/85">
              Discover templates, UI kits, code, graphics, and more. Buy with confidence and download instantly.
            </p>
            <form action="/explore" className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Input
                name="search"
                aria-label="Search products"
                placeholder="Search by name, creator, or type"
                className="h-11 bg-background text-foreground"
              />
              <Button type="submit" variant="secondary" className="h-11 px-6">
                Search
              </Button>
            </form>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link href="/explore" className={buttonVariants({ variant: "secondary" })}>
                Explore Products
              </Link>
              <Link href="/recommendations" className={buttonVariants({ variant: "outline", className: "border-primary-foreground/30 bg-transparent text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground" })}>
                Get AI Recommendations
              </Link>
            </div>
          </motion.div>
          <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.4, delay: 0.1 }}>
            <div className="grid grid-cols-2 gap-3">
              {assetTypes.map((type) => (
                <div key={type} className="flex min-h-24 items-end rounded-xl bg-background/95 p-4 font-semibold text-foreground shadow-sm">
                  <span>{type}</span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      <ProductSection title="Featured products" path={endpoints.products.featured} limit={6} />
      <ProductSection title="Trending products" path={endpoints.products.trending} />
      <ProductSection title="Recently added" path={endpoints.products.recent} />

      <Section title="Featured creators">
        {creators?.length ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-6">
            {creators.map((creator) => (
              <Link key={creator.sellerId} href={`/sellers/${creator.sellerId}`} className="group rounded-xl border p-4 text-center transition-colors hover:border-primary">
                <div className="mx-auto size-20 overflow-hidden rounded-full ring-2 ring-background">
                  <MediaImage
                    src={creator.image}
                    alt={creator.name}
                    className="size-full rounded-full object-cover"
                    fallback={
                      <div className="flex size-full items-center justify-center rounded-full bg-muted text-lg font-semibold text-muted-foreground">
                        {creator.name.charAt(0).toUpperCase() || "?"}
                      </div>
                    }
                  />
                </div>
                <p className="mt-3 font-semibold text-foreground group-hover:text-primary">{creator.name}</p>
                <p className="text-sm text-muted-foreground">{creator.productCount} products</p>
              </Link>
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed p-10 text-center text-muted-foreground">Creators will appear here as the marketplace grows.</div>
        )}
      </Section>

      <Section title="Why choose PixelMart">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {reasons.map((reason) => {
            const Icon = reason.icon;
            return (
              <motion.div key={reason.title} whileHover={{ y: -4 }} transition={{ duration: 0.2 }} className="rounded-xl border bg-card p-6">
                <div className="mb-4 flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Icon className="size-5" />
                </div>
                <h3 className="font-semibold">{reason.title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{reason.text}</p>
              </motion.div>
            );
          })}
        </div>
      </Section>

      <Section title="Customer reviews">
        {reviews?.length ? (
          <div className="grid gap-4 md:grid-cols-2">
            {reviews.slice(0, 4).map((review) => (
              <motion.blockquote key={review.id} whileHover={{ y: -2 }} className="rounded-xl border bg-muted/30 p-6">
                <div className="flex items-start gap-4">
                  <div className="size-11 shrink-0 overflow-hidden rounded-full">
                    <MediaImage
                      src={review.buyerImage}
                      alt={review.buyerName}
                      className="size-full rounded-full object-cover"
                      fallback={
                        <div className="flex size-full items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                          {(review.buyerName || "B").charAt(0).toUpperCase()}
                        </div>
                      }
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm leading-7 text-foreground">"{review.comment}"</p>
                    <footer className="mt-4 text-sm text-muted-foreground">
                      <span className="font-medium text-foreground">{review.buyerName}</span> rated {review.rating}/5 for {review.productName}
                    </footer>
                  </div>
                </div>
              </motion.blockquote>
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed p-10 text-center text-muted-foreground">Customer reviews will appear here after purchases.</div>
        )}
      </Section>

      <Section title="Sell your digital work on PixelMart">
        <div className="rounded-2xl border bg-muted/30 p-8 md:flex md:items-center md:justify-between md:gap-8">
          <div>
            <p className="max-w-2xl text-muted-foreground">
              Turn your templates, code, and design assets into a real product line. Apply as a seller, get approved by admin, and start earning.
            </p>
          </div>
          <Link href="/become-seller" className={`${buttonVariants({ size: "lg" })} mt-5 shrink-0 md:mt-0`}>
            Become a Seller
          </Link>
        </div>
      </Section>
    </>
  );
}
