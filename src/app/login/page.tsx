"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { GuestOnly } from "@/components/guards/GuestOnly";
import { signIn, signOut } from "@/lib/auth-client";

function safeRedirect(target: string | null): string | null {
  if (!target) return null;
  if (target.startsWith("/") && !target.startsWith("//")) return target;
  return null;
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [busy, setBusy] = useState(false);
  const redirect = safeRedirect(searchParams.get("redirect"));
  const registerHref = redirect ? `/register?redirect=${encodeURIComponent(redirect)}` : "/register";

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setBusy(true);
    try {
      const { data, error } = await signIn.email({
        email: String(form.get("email")),
        password: String(form.get("password")),
      });
      if (error) {
        toast.error(error.message ?? "Invalid email or password");
        return;
      }
      const user = data?.user as { role?: string; status?: string } | undefined;
      if (user?.status === "blocked") {
        await signOut();
        toast.error("Your account is blocked. Contact support.");
        return;
      }
      toast.success("Logged in successfully");
      router.push(redirect ?? `/dashboard/${user?.role ?? "buyer"}`);
      router.refresh();
    } catch {
      toast.error("Cannot reach the server. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function handleGoogle() {
    const { error } = await signIn.social({
      provider: "google",
      callbackURL: redirect ?? "/dashboard",
    });
    if (error) toast.error(error.message ?? "Google login failed");
  }

  return (
    <GuestOnly>
      <div className="mx-auto w-full max-w-sm px-4 py-16">
        <h1 className="font-heading text-3xl font-bold">Log in to PixelMart</h1>
        <p className="mt-2 text-sm text-muted-foreground">Welcome back. Access your purchases and dashboard.</p>
        <form onSubmit={handleSubmit} className="mt-8 space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" name="email" type="email" autoComplete="email" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input id="password" name="password" type="password" autoComplete="current-password" required />
          </div>
          <Button type="submit" className="w-full" disabled={busy}>
            {busy ? "Logging in..." : "Log in"}
          </Button>
        </form>
        <Button variant="outline" className="mt-3 w-full" onClick={handleGoogle} type="button">
          Continue with Google
        </Button>
        <p className="mt-6 text-sm text-muted-foreground">
          New here?{" "}
          <Link href={registerHref} className="font-medium text-primary underline underline-offset-4">
            Create an account
          </Link>
        </p>
      </div>
    </GuestOnly>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="mx-auto w-full max-w-sm px-4 py-16 text-sm text-muted-foreground">Loading...</div>}>
      <LoginForm />
    </Suspense>
  );
}