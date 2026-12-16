import Link from "next/link";
import { Logo } from "./Logo";

const quickLinks = [
  { href: "/explore", label: "Explore Products" },
  { href: "/become-seller", label: "Become a Seller" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

const legalLinks = [
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms & Conditions" },
];

const socials = [
  { href: "https://x.com", label: "X" },
  { href: "https://github.com", label: "GitHub" },
  { href: "https://linkedin.com", label: "LinkedIn" },
];

export function Footer() {
  return (
    <footer className="mt-auto border-t bg-muted/40">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Logo />
          <p className="mt-3 text-sm text-muted-foreground">
            Buy and sell templates, UI kits, code and other digital products.
          </p>
        </div>

        <nav className="flex flex-col gap-2 text-sm">
          <h2 className="font-semibold">Quick links</h2>
          {quickLinks.map((link) => (
            <Link key={link.href} href={link.href} className="hover:text-primary">
              {link.label}
            </Link>
          ))}
        </nav>

        <nav className="flex flex-col gap-2 text-sm">
          <h2 className="font-semibold">Legal</h2>
          {legalLinks.map((link) => (
            <Link key={link.href} href={link.href} className="hover:text-primary">
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex flex-col gap-2 text-sm">
          <h2 className="font-semibold">Contact</h2>
          <a href="mailto:support@example.com">support@example.com</a>
          {socials.map((item) => (
            <a key={item.label} href={item.href} target="_blank" rel="noreferrer" className="hover:text-primary">
              {item.label}
            </a>
          ))}
        </div>
      </div>
      <p className="border-t py-4 text-center text-sm text-muted-foreground">
        © {new Date().getFullYear()} PixelMart. All rights reserved.
      </p>
    </footer>
  );
}