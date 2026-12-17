"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { ProductCard } from "@/components/shared/ProductCard";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api, endpoints } from "@/lib/api";
import type { ApiResponse, Product, Review } from "@/types";

type Creator = { sellerId: string; name: string; image: string; productCount: number };

const assetTypes = ["Website templates", "UI kits", "Source code", "Graphics", "E-books", "Presentations"];

const reasons = [
  ["Secure payments", "Every payment is verified on our server."],
  ["Instant downloads", "Get your files right after purchase."],
  ["Creator tools", "Sellers can track sales and earnings."],
  ["Clear details", "See file type, size and reviews before buying."],
];

function useData<T>(path: string) {
  const [data, setData] = useState<T>();
  useEffect(() => {
    api.get<ApiResponse<T>>(path).then((res) => setData(res.data)).catch(() => setData(undefined));
  }, [path]);
  return data;
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="mx-auto max-w-6xl px-4 py-12"
    >
      <h2 className="mb-6 font-heading text-2xl font-bold">{title}</h2>
      {children}
    </motion.section>
  );
}

function ProductSection({ title, path }: { title: string; path: string }) {
  const products = useData<Product[]>(path);
  return (
    <Section title={title}>
      {products?.length ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <motion.div key={product.id} whileHover={{ y: -4 }}>
              <ProductCard product={product} />
            </motion.div>
          ))}
        </div>
      ) : (
        <p className="text-muted-foreground">No products to show yet.</p>
      )}
    </Section>
  );
}

export default function HomePage() {
  const creators = useData<Creator[]>(endpoints.products.creators);
  const reviews = useData<Review[]>(endpoints.reviews.latest);

  return (
    <>
      <div className="bg-primary text-primary-foreground">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 md:grid-cols-2">
          <div>
            <h1 className="font-heading text-4xl font-bold md:text-5xl">
              Digital products from independent creators
            </h1>
            <form action="/explore" className="mt-6 flex gap-2">
              <Input
                name="search"
                aria-label="Search products"
                placeholder="Search by name, creator or type"
                className="bg-background text-foreground"
              />
              <Button type="submit" variant="secondary">Search</Button>
            </form>
            <Link href="/explore" className={`${buttonVariants({ variant: "secondary" })} mt-4`}>
              Explore Products
            </Link>
          </div>
          <ul className="grid grid-cols-2 gap-3">
            {assetTypes.map((type) => (
              <li key={type} className="flex aspect-[5/3] items-end rounded-xl bg-background p-3 font-semibold text-foreground">
                {type}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <ProductSection title="Featured products" path={endpoints.products.featured} />
      <ProductSection title="Trending products" path={endpoints.products.trending} />
      <ProductSection title="Recently added" path={endpoints.products.recent} />

      <Section title="Featured creators">
        <div className="grid grid-cols-2 gap-4 md:grid-cols-6">
          {creators?.map((creator) => (
            <div key={creator.sellerId} className="text-center">
              {creator.image && (
                <img src={creator.image} alt={creator.name} className="mx-auto size-20 rounded-full object-cover" />
              )}
              <p className="mt-2 font-semibold">{creator.name}</p>
              <p className="text-sm text-muted-foreground">{creator.productCount} products</p>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Why choose PixelMart">
        <div className="grid gap-4 md:grid-cols-4">
          {reasons.map(([title, text]) => (
            <div key={title} className="rounded-xl border p-5">
              <h3 className="font-semibold">{title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{text}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Customer reviews">
        <div className="grid gap-4 md:grid-cols-2">
          {reviews?.map((review) => (
            <blockquote key={review.id} className="rounded-xl bg-muted p-5">
              <p>{review.comment}</p>
              <footer className="mt-3 text-sm text-muted-foreground">
                {review.buyerName}, {review.rating}/5 for {review.productName}
              </footer>
            </blockquote>
          ))}
        </div>
      </Section>

      <Section title="Sell your work">
        <Link href="/become-seller" className={buttonVariants()}>Become a Seller</Link>
      </Section>
    </>
  );
}