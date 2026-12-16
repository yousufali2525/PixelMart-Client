import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="relative flex min-h-[75vh] w-full items-center justify-center overflow-hidden px-6 py-16">
      <div className="absolute inset-0 -z-10 bg-grid-pattern opacity-60" />
      <div className="mx-auto w-full max-w-xl text-center">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/15">
          <Compass className="h-8 w-8" aria-hidden="true" />
        </div>
        <p className="mb-3 text-sm font-semibold uppercase tracking-[0.25em] text-primary">404</p>
        <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          This page wandered off the map
        </h1>
        <p className="mx-auto mt-4 max-w-md text-base leading-7 text-muted-foreground">
          The page you&apos;re looking for doesn&apos;t exist or may have been moved. Let&apos;s get you back to
          the marketplace.
        </p>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Button className="min-w-40" render={<Link href="/" />}>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to home
          </Button>
          <Button variant="outline" className="min-w-40" render={<Link href="/products" />}>
            Browse products
          </Button>
        </div>
      </div>
    </div>
  );
}
