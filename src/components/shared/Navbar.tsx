"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { signOut } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import { Avatar } from "./Avatar";
import { Logo } from "./Logo";

export function Navbar() {
  const { isAuthenticated, isLoading, role, user } = useAuth();
  const [open, setOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  const links = [
    { href: "/", label: "Home" },
    { href: "/explore", label: "Explore Products" },
    ...(isAuthenticated && role === "buyer" ? [{ href: "/wishlist", label: "Wishlist" }] : []),
    { href: "/become-seller", label: "Become a Seller" },
    ...(isAuthenticated ? [{ href: `/dashboard/${role}`, label: "Dashboard" }] : []),
  ];

  async function logout() {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await signOut();
      setOpen(false);
      router.push("/");
    } finally {
      setLoggingOut(false);
    }
  }

  const items = (
    <>
      {links.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          onClick={() => setOpen(false)}
          className={cn(
            "text-sm font-medium hover:text-primary",
            pathname === link.href && "text-primary"
          )}
        >
          {link.label}
        </Link>
      ))}
      {isLoading ? null : isAuthenticated ? (
        <div className="flex items-center gap-2">
          <Avatar src={user?.image} name={user?.name || user?.email} size="sm" />
          <Button variant="outline" onClick={logout} disabled={loggingOut}>
            {loggingOut ? (
              <>
                <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden="true" />
                Logging out...
              </>
            ) : "Logout"}
          </Button>
        </div>
      ) : (
        <>
          <Link href="/login" onClick={() => setOpen(false)} className={buttonVariants({ variant: "outline" })}>
            Login
          </Link>
          <Link href="/register" onClick={() => setOpen(false)} className={buttonVariants()}>
            Register
          </Link>
        </>
      )}
    </>
  );

  return (
    <header className="sticky top-0 z-40 border-b bg-background">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Logo />
        <nav className="hidden items-center gap-6 md:flex">{items}</nav>
        <Button
          variant="ghost"
          size="icon"
          className="md:hidden"
          aria-label="Toggle menu"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </Button>
      </div>
      {open && <nav className="flex flex-col gap-4 border-t p-4 md:hidden">{items}</nav>}
    </header>
  );
}