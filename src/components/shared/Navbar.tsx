"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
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
  const [authLoadingTimedOut, setAuthLoadingTimedOut] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading) {
      setAuthLoadingTimedOut(false);
      return;
    }

    const timer = window.setTimeout(() => setAuthLoadingTimedOut(true), 3000);
    return () => window.clearTimeout(timer);
  }, [isLoading]);

  const links = [
    { href: "/", label: "Home" },
    { href: "/explore", label: "Explore Products" },
    { href: "/wishlist", label: "Wishlist" },
    ...(!isAuthenticated || role === "buyer" ? [{ href: "/become-seller", label: "Become a Seller" }] : []),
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

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Logo />

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className={cn(
                "rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                pathname === link.href && "bg-primary/10 text-primary hover:bg-primary/10 hover:text-primary"
              )}
            >
              {link.label}
            </Link>
          ))}
          {isAuthenticated ? (
            <div className="ml-2 flex items-center gap-2 border-l border-border pl-3">
              <Avatar src={user?.image} name={user?.name || user?.email} size="sm" />
              <Button variant="outline" size="sm" onClick={logout} disabled={loggingOut}>
                {loggingOut ? (
                  <>
                    <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden="true" />
                    Logging out...
                  </>
                ) : "Logout"}
              </Button>
            </div>
          ) : isLoading && !authLoadingTimedOut ? null : (
            <div className="ml-2 flex items-center gap-2 border-l border-border pl-3">
              <Link href="/login" onClick={() => setOpen(false)} className={buttonVariants({ variant: "outline", size: "sm" })}>
                Login
              </Link>
              <Link href="/register" onClick={() => setOpen(false)} className={buttonVariants({ size: "sm" })}>
                Register
              </Link>
            </div>
          )}
        </nav>

        <Button
          variant="ghost"
          size="icon"
          className="lg:hidden"
          aria-label="Toggle menu"
          aria-expanded={open}
          aria-controls="mobile-nav"
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </Button>
      </div>

      {open && (
        <nav
          id="mobile-nav"
          aria-label="Mobile navigation"
          className="max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-border bg-background/95 backdrop-blur-md lg:hidden"
        >
          <div className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-4 sm:px-6 lg:px-8">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className={cn(
                  "flex min-h-11 items-center rounded-lg px-3 text-base font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                  pathname === link.href && "bg-primary/10 text-primary"
                )}
              >
                {link.label}
              </Link>
            ))}
            {isAuthenticated ? (
              <div className="mt-3 flex flex-col gap-3 border-t border-border pt-4">
                <div className="flex items-center justify-between gap-3 px-1">
                  <Avatar src={user?.image} name={user?.name || user?.email} size="md" />
                  <Button variant="outline" className="min-w-32" onClick={logout} disabled={loggingOut}>
                    {loggingOut ? (
                      <>
                        <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden="true" />
                        Logging out...
                      </>
                    ) : "Logout"}
                  </Button>
                </div>
              </div>
            ) : isLoading && !authLoadingTimedOut ? null : (
              <div className="mt-3 grid grid-cols-2 gap-3 border-t border-border pt-4">
                <Link href="/login" onClick={() => setOpen(false)} className={cn(buttonVariants({ variant: "outline" }), "w-full")}>
                  Login
                </Link>
                <Link href="/register" onClick={() => setOpen(false)} className={cn(buttonVariants(), "w-full")}>
                  Register
                </Link>
              </div>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
