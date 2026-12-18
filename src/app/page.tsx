"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { ArrowRight, Download, ShieldCheck, Sparkles, Store } from "lucide-react";
import { Avatar } from "@/components/shared/Avatar";
import { ProductCard, ProductCardSkeleton } from "@/components/shared/ProductCard";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api, endpoints } from "@/lib/api";
import type { ApiResponse, Product, Review } from "@/types";

type Creator = { sellerId: string; name: string; image: string; productCount: number };

const assetTypes = [
  { title: "Website Templates", image: "/hero/templates.svg" },
  { title: "UI Kits", image: "/hero/ui-kits.svg" },
  { title: "Source Code", image: "/hero/source-code.svg" },
  { title: "Graphics", image: "/hero/graphics.svg" },
  { title: "E-books", image: "/hero/ebooks.svg" },
  { title: "Presentations", image: "/hero/presentations.svg" },
];

const reasons = [
  { title: "Secure payments", text: "Every payment is verified on the server before access is granted.", icon: ShieldCheck },
  { title: "Instant downloads", text: "Get your files right after a successful purchase.", icon: Download },
  { title: "Creator tools", text: "Sellers can manage products, track sales, and monitor earnings.", icon: Store },
  { title: "Smart discovery", text: "Search, filter, and get AI recommendations tailored to your needs.", icon: Sparkles },
];

function useData<T>(path: string) {
  const [state, setState] = useState<{ data?: T; loading: boolean }>({ loading: true });
  useEffect(() => {
    let active = true;
    setState({ loading: true });
    api
      .get<ApiResponse<T>>(path)
      .then((res) => {
        if (active) setState({ data: res.data, loading: false });
      })
      .catch(() => {
        if (active) setState({ data: undefined, loading: false });
      });
    return () => {
      active = false;
    };
  }, [path]);
  return state;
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
  const { data: products, loading } = useData<Product[]>(path);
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
      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: limit ?? 6 }).map((_, index) => (
            <ProductCardSkeleton key={index} />
          ))}
        </div>
      ) : items?.length ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((product) => (
            <ProductCard key={product.id} product={product} />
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
  const { data: creators } = useData<Creator[]>(endpoints.products.creators);
  const { data: reviews } = useData<Review[]>(endpoints.reviews.latest);

  return (
    <>
      <section className="relative overflow-hidden bg-[#031a1a] bg-cover bg-center text-white" style={{ backgroundImage: "url('/hero/hero-bg.jpg')" }}>
        <div className="absolute inset-0 bg-gradient-to-r from-[#031a1a]/90 to-[#031a1a]/40" aria-hidden="true" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 md:grid-cols-2 md:py-20">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
            <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-white/80">Digital Marketplace</p>
            <h1 className="font-heading text-4xl font-bold leading-tight md:text-5xl">
              Premium digital products from independent creators
            </h1>
            <p className="mt-4 max-w-xl text-base text-white/85">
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
              {assetTypes.map(({ title, image }) => (
                <motion.div key={title} whileHover={{ y: -4 }} transition={{ duration: 0.2 }}>
                  <Link
                    href={`/explore?search=${encodeURIComponent(title)}`}
                    className="group relative block aspect-[4/3] overflow-hidden rounded-xl shadow-sm"
                  >
                    <Image
                      src={image}
                      alt={title}
                      fill
                      unoptimized
                      sizes="(min-width: 768px) 220px, 45vw"
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <span className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                    <span className="absolute bottom-3 left-3 right-3 text-sm font-semibold text-white md:text-base">{title}</span>
                  </Link>
                </motion.div>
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
                <Avatar src={creator.image} name={creator.name} size="xl" className="mx-auto ring-2 ring-background" />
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
                  <Avatar src={review.buyerImage} name={review.buyerName} size="md" />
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
