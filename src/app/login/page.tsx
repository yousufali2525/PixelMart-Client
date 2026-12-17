"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { signIn, signOut } from "@/lib/auth-client";

function redirectPath() {
  const path = new URLSearchParams(window.location.search).get("redirect");
  return path && /^\/(?![\/\\])/.test(path) ? path : null;
}

export default function LoginPage() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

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
      toast.success("Logged in");
      router.push(redirectPath() ?? `/dashboard/${user?.role ?? "buyer"}`);
    } catch {
      toast.error("Cannot reach the server");
    } finally {
      setBusy(false);
    }
  }

  async function handleGoogle() {
    const { error } = await signIn.social({
      provider: "google",
      callbackURL: redirectPath() ?? "/dashboard",
    });
    if (error) toast.error(error.message ?? "Google login failed");
  }

  return (
    <div className="mx-auto w-full max-w-sm px-4 py-16">
      <h1 className="font-heading text-3xl font-bold">Log in to PixelMart</h1>
      <form onSubmit={handleSubmit} className="mt-8 space-y-4">
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <Input id="password" name="password" type="password" required />
        </div>
        <Button type="submit" className="w-full" disabled={busy}>
          {busy ? "Logging in..." : "Log in"}
        </Button>
      </form>
      <Button variant="outline" className="mt-3 w-full" onClick={handleGoogle}>
        Continue with Google
      </Button>
      <p className="mt-6 text-sm">
        New here?{" "}
        <Link href="/register" className="text-primary underline">
          Create an account
        </Link>
      </p>
    </div>
  );
}