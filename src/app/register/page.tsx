"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { GuestOnly } from "@/components/guards/GuestOnly";
import { signUp } from "@/lib/auth-client";

const fields = [
  { name: "name", label: "Full name", type: "text", autoComplete: "name" },
  { name: "email", label: "Email", type: "email", autoComplete: "email" },
  { name: "image", label: "Profile photo URL", type: "url", autoComplete: "url" },
  { name: "password", label: "Password", type: "password", autoComplete: "new-password" },
];

function safeRedirect(target: string | null): string | null {
  if (!target) return null;
  if (target.startsWith("/") && !target.startsWith("//")) return target;
  return null;
}

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [busy, setBusy] = useState(false);
  const redirect = safeRedirect(searchParams.get("redirect"));
  const loginHref = redirect ? `/login?redirect=${encodeURIComponent(redirect)}` : "/login";

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const password = String(form.get("password"));

    if (!/^(?=.*[a-z])(?=.*[A-Z]).{6,}$/.test(password)) {
      toast.error("Password must be at least 6 characters and include one uppercase and one lowercase letter.");
      return;
    }

    setBusy(true);
    try {
      const { data, error } = await signUp.email({
        name: String(form.get("name")),
        email: String(form.get("email")),
        image: String(form.get("image")),
        password,
      });
      if (error) {
        toast.error(error.message ?? "Registration failed");
        return;
      }
      const user = data?.user as { role?: string } | undefined;
      toast.success("Account created successfully");
      router.push(redirect ?? `/dashboard/${user?.role ?? "buyer"}`);
      router.refresh();
    } catch {
      toast.error("Cannot reach the server. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <GuestOnly>
      <div className="mx-auto w-full max-w-sm px-4 py-16">
        <h1 className="font-heading text-3xl font-bold">Create your account</h1>
        <p className="mt-2 text-sm text-muted-foreground">Join PixelMart to buy and sell digital products.</p>
        <form onSubmit={handleSubmit} className="mt-8 space-y-4">
          {fields.map((field) => (
            <div key={field.name} className="space-y-2">
              <Label htmlFor={field.name}>{field.label}</Label>
              <Input id={field.name} name={field.name} type={field.type} autoComplete={field.autoComplete} required />
            </div>
          ))}
          <p className="text-xs text-muted-foreground">Password must be at least 6 characters and include one uppercase and one lowercase letter.</p>
          <Button type="submit" className="w-full" disabled={busy}>
            {busy ? "Creating account..." : "Create account"}
          </Button>
        </form>
        <p className="mt-6 text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link href={loginHref} className="font-medium text-primary underline underline-offset-4">
            Log in
          </Link>
        </p>
      </div>
    </GuestOnly>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="mx-auto w-full max-w-sm px-4 py-16 text-sm text-muted-foreground">Loading...</div>}>
      <RegisterForm />
    </Suspense>
  );
}