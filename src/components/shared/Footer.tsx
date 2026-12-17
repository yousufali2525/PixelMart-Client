import Link from "next/link";
import { Github, Linkedin, Mail } from "lucide-react";
import { Logo } from "./Logo";
import { env } from "@/lib/env";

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

const socials = [
  { href: "https://x.com", label: "X", icon: XIcon },
  { href: "https://github.com", label: "GitHub", icon: Github },
  { href: "https://www.linkedin.com", label: "LinkedIn", icon: Linkedin },
];

export function Footer() {
  return (
    <footer className="mt-auto border-t bg-muted/40">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Logo />
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            PixelMart is a multi-vendor digital marketplace where creators sell and buyers discover premium digital products.
          </p>
        </div>

        <nav className="flex flex-col gap-2 text-sm" aria-label="Quick links">
          <h2 className="font-semibold text-foreground">Quick Links</h2>
          {quickLinks.map((link) => (
            <Link key={link.href} href={link.href} className="text-muted-foreground transition-colors hover:text-primary">
              {link.label}
            </Link>
          ))}
        </nav>

        <nav className="flex flex-col gap-2 text-sm" aria-label="Legal">
          <h2 className="font-semibold text-foreground">Legal</h2>
          {legalLinks.map((link) => (
            <Link key={link.href} href={link.href} className="text-muted-foreground transition-colors hover:text-primary">
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex flex-col gap-3 text-sm">
          <h2 className="font-semibold text-foreground">Contact</h2>
          <a href={`mailto:${env.supportEmail}`} className="inline-flex items-center gap-2 text-muted-foreground transition-colors hover:text-primary">
            <Mail className="size-4" aria-hidden="true" />
            {env.supportEmail}
          </a>
          <p className="text-muted-foreground">Dhaka, Bangladesh</p>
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
                  className="inline-flex size-9 items-center justify-center rounded-full border bg-background text-muted-foreground transition-colors hover:border-primary hover:text-primary"
                >
                  <Icon className="size-4" />
                </a>
              );
            })}
          </div>
        </div>
      </div>
      <div className="border-t px-4 py-4 text-center text-sm text-muted-foreground">
        &copy; {new Date().getFullYear()} PixelMart. All rights reserved.
      </div>
    </footer>
  );
}