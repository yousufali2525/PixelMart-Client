"use client";

import Link from "next/link";
import { Mail, Phone } from "lucide-react";
import { Logo } from "./Logo";

const quickLinks = [
  { href: "/", label: "Home" },
  { href: "/explore", label: "Explore Products" },
  { href: "/become-seller", label: "Become a Seller" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

const legalLinks = [
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms & Conditions" },
];

function XIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="currentColor">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function GitHubIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="currentColor">
      <path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2.2c-3.2.7-3.88-1.54-3.88-1.54-.52-1.34-1.28-1.7-1.28-1.7-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.56-.29-5.25-1.28-5.25-5.69 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11 11 0 0 1 5.79 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.12 3.05.74.81 1.18 1.84 1.18 3.1 0 4.42-2.69 5.39-5.26 5.68.41.36.78 1.07.78 2.16v3.2c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z" />
    </svg>
  );
}

function LinkedInIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="currentColor">
      <path d="M20.45 2H3.55C2.69 2 2 2.69 2 3.55v16.9c0 .86.69 1.55 1.55 1.55h16.9c.86 0 1.55-.69 1.55-1.55V3.55c0-.86-.69-1.55-1.55-1.55ZM8 18.75H5.2V9.6H8v9.15ZM6.6 8.35a1.62 1.62 0 1 1 0-3.25 1.62 1.62 0 0 1 0 3.25ZM18.8 18.75H16v-4.44c0-1.06-.02-2.43-1.48-2.43-1.49 0-1.72 1.16-1.72 2.35v4.52H10V9.6h2.68v1.25h.04c.37-.7 1.28-1.44 2.63-1.44 2.82 0 3.45 1.85 3.45 4.26v5.08Z" />
    </svg>
  );
}

const socials = [
  { href: "https://x.com/yousufali2525", label: "X", icon: XIcon },
  { href: "https://github.com/yousufali2525", label: "GitHub", icon: GitHubIcon },
  { href: "https://www.linkedin.com/in/yousufali2525/", label: "LinkedIn", icon: LinkedInIcon },
];

export function Footer() {
  return (
    <footer className="mt-auto border-t border-border bg-muted/40">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8 lg:py-16">
        <div className="min-w-0">
          <Logo />
          <p className="mt-4 max-w-xs text-sm leading-6 text-muted-foreground">
            PixelMart is a multi-vendor digital marketplace where creators sell and buyers discover premium digital products.
          </p>
        </div>

        <nav className="flex min-w-0 flex-col gap-3 text-sm" aria-label="Quick links">
          <h2 className="font-heading text-sm font-semibold uppercase tracking-wide text-foreground">Quick Links</h2>
          {quickLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="w-fit rounded text-muted-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <nav className="flex min-w-0 flex-col gap-3 text-sm" aria-label="Legal">
          <h2 className="font-heading text-sm font-semibold uppercase tracking-wide text-foreground">Legal</h2>
          {legalLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="w-fit rounded text-muted-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex min-w-0 flex-col gap-3 text-sm">
          <h2 className="font-heading text-sm font-semibold uppercase tracking-wide text-foreground">Contact</h2>
          <a
            href="mailto:yousufali025250@gmail.com"
            className="inline-flex w-fit max-w-full items-center gap-2 break-all text-muted-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <Mail className="size-4 shrink-0" aria-hidden="true" />
            <span className="min-w-0 break-all">yousufali025250@gmail.com</span>
          </a>
          <a
            href="tel:+8801521748537"
            className="inline-flex w-fit items-center gap-2 text-muted-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <Phone className="size-4 shrink-0" aria-hidden="true" />
            <span>01521748537</span>
          </a>
          <p className="text-muted-foreground">Rajshahi, Bangladesh</p>
          <div className="flex items-center gap-3 pt-1">
            {socials.map((item) => {
              const Icon = item.icon;
              return (
                <a
                  key={item.label}
                  href={item.href}
                  target="_blank"
                  rel="noreferrer noopener"
                  aria-label={item.label}
                  className="inline-flex size-10 items-center justify-center rounded-full border border-border bg-background text-muted-foreground transition-colors hover:border-primary hover:text-primary focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  <Icon className="size-4" />
                </a>
              );
            })}
          </div>
        </div>
      </div>
      <div className="border-t border-border">
        <div className="mx-auto max-w-7xl px-4 py-5 text-center text-sm text-muted-foreground sm:px-6 lg:px-8">
          &copy; {new Date().getFullYear()} PixelMart. All rights reserved.
        </div>
      </div>
    </footer>
  );
}