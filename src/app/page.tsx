import Link from "next/link";
import { ArrowRight, Sparkles, ShieldCheck, Store } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/shared/Logo";

const highlights = [
  {
    icon: Store,
    title: "Multi-vendor marketplace",
    description: "A dedicated space for creators to sell premium digital products.",
  },
  {
    icon: ShieldCheck,
    title: "Trusted & secure",
    description: "Role-based access, protected accounts, and safe checkout flows.",
  },
  {
    icon: Sparkles,
    title: "Built for digital goods",
    description: "Discover assets, tools, and downloads crafted by real creators.",
  },
];

export default function Home() {
  return (
    <main className="relative flex min-h-screen flex-1 flex-col overflow-hidden">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_80%_50%_at_50%_-10%,oklch(0.56_0.14_182/0.18),transparent)]" />
      <div className="absolute inset-0 -z-10 bg-grid-pattern opacity-40" />

      <header className="container-page flex h-20 items-center justify-between">
        <Logo />
        <div className="flex items-center gap-2">
          <Button variant="ghost" render={<Link href="/login" />}>
            Sign in
          </Button>
          <Button render={<Link href="/register" />}>
            Get started
          </Button>
        </div>
      </header>

      <section className="container-page flex flex-1 flex-col items-center justify-center py-16 text-center sm:py-24">
        <div className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-primary/5 px-4 py-1.5 text-sm font-medium text-primary">
          <span className="h-1.5 w-1.5 rounded-full bg-primary" aria-hidden="true" />
          The marketplace for digital creators
        </div>

        <h1 className="mt-6 max-w-4xl font-heading text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-6xl text-balance">
          Sell and discover{" "}
          <span className="text-primary">digital products</span> that actually ship.
        </h1>

        <p className="mt-6 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg">
          PixelMart connects creators and buyers in a modern marketplace for templates, assets, tools,
          and downloads. Built for speed, trust, and a smooth buying experience.
        </p>

        <div className="mt-10 flex flex-col items-center gap-3 sm:flex-row">
          <Button size="lg" className="min-w-44" render={<Link href="/products" />}>
            Browse marketplace
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
          <Button size="lg" variant="outline" className="min-w-44" render={<Link href="/register" />}>
            Become a seller
          </Button>
        </div>

        <div className="mt-16 grid w-full max-w-5xl gap-4 text-left sm:grid-cols-3">
          {highlights.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-2xl border border-border/80 bg-card/80 p-6 shadow-sm backdrop-blur-sm"
              >
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary ring-1 ring-primary/10">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h2 className="font-heading text-base font-semibold text-foreground">{item.title}</h2>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{item.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      <footer className="container-page border-t border-border/70 py-8">
        <div className="flex flex-col items-center justify-between gap-4 text-sm text-muted-foreground sm:flex-row">
          <p>© {new Date().getFullYear()} PixelMart. All rights reserved.</p>
          <p className="text-xs">Phase 0 foundation — UI &amp; marketplace features coming next.</p>
        </div>
      </footer>
    </main>
  );
}
