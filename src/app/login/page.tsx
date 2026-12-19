"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useEffect, useRef, useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AuthLoading } from "@/components/guards/AuthLoading";
import { Logo } from "@/components/shared/Logo";
import { PasswordInput } from "@/components/shared/PasswordInput";
import { useAuth } from "@/hooks/useAuth";
import { signIn, signOut } from "@/lib/auth-client";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type LoginErrors = {
  email?: string;
  password?: string;
};

function safeRedirect(target: string | null): string | null {
  if (!target) return null;
  if (!target.startsWith("/") || target.startsWith("//") || target.startsWith("/\\")) return null;
  if (target === "/login" || target.startsWith("/login?") || target === "/register" || target.startsWith("/register?")) return null;
  return target;
}

function normalizeRole(value: unknown): "admin" | "seller" | "buyer" {
  return value === "admin" || value === "seller" || value === "buyer" ? value : "buyer";
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
    </svg>
  );
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { isLoading, isAuthenticated, isBlocked, role, refetch } = useAuth();
  const redirectingRef = useRef(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<LoginErrors>({});
  const [busy, setBusy] = useState(false);
  const [googleBusy, setGoogleBusy] = useState(false);
  const redirect = safeRedirect(searchParams.get("redirect"));
  const registerHref = redirect ? `/register?redirect=${encodeURIComponent(redirect)}` : "/register";

  useEffect(() => {
    if (isLoading || !isAuthenticated || redirectingRef.current) return;
    if (isBlocked) {
      router.replace("/unauthorized?reason=blocked");
      return;
    }
    router.replace(`/dashboard/${role ?? "buyer"}`);
  }, [isLoading, isAuthenticated, isBlocked, role, router]);

  function clearError(field: keyof LoginErrors) {
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy || googleBusy) return;
    const nextErrors: LoginErrors = {};
    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      nextErrors.email = "Email is required.";
    } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
      nextErrors.email = "Enter a valid email address.";
    }

    if (!password) {
      nextErrors.password = "Password is required.";
    } else if (password.length < 6) {
      nextErrors.password = "Password must be at least 6 characters.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      toast.error(nextErrors.email ?? nextErrors.password ?? "Please check your email and password.");
      return;
    }

    setErrors({});
    setBusy(true);
    redirectingRef.current = true;

    try {
      const { data, error } = await signIn.email({
        email: trimmedEmail,
        password,
      });

      if (error) {
        redirectingRef.current = false;
        toast.error(error.message ?? "Invalid email or password.");
        return;
      }

      const user = data?.user as { role?: string; status?: string } | undefined;

      if (user?.status === "blocked") {
        await signOut();
        redirectingRef.current = false;
        toast.error("Your account is blocked. Contact support.");
        return;
      }

      await refetch().catch(() => undefined);
      const nextRole = normalizeRole(user?.role);
      toast.success("Logged in successfully");
      router.replace(redirect ?? `/dashboard/${nextRole}`);
      router.refresh();
    } catch {
      redirectingRef.current = false;
      toast.error("Cannot reach the server. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function handleGoogle() {
    if (busy || googleBusy) return;
    setGoogleBusy(true);
    redirectingRef.current = true;

    try {
      const { error } = await signIn.social({
        provider: "google",
        callbackURL: `${window.location.origin}${redirect ?? "/dashboard"}`,
      });

      if (error) {
        redirectingRef.current = false;
        setGoogleBusy(false);
        toast.error(error.message ?? "Google sign-in failed. Please try again.");
      }
    } catch {
      redirectingRef.current = false;
      setGoogleBusy(false);
      toast.error("Cannot reach the server. Please try again.");
    }
  }

  if (isLoading || isAuthenticated) {
    return <AuthLoading label={isLoading ? "Checking your session..." : "Redirecting..."} />;
  }

  return (
    <main className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-gradient-to-b from-background via-background to-surface px-4 py-10 sm:px-6 sm:py-16">
      <Card className="w-full max-w-md rounded-2xl">
        <CardHeader className="items-center gap-3 px-5 pt-6 text-center sm:px-6">
          <Logo asLink={false} />
          <div className="space-y-1.5">
            <CardTitle className="font-heading text-2xl font-bold">Log in to PixelMart</CardTitle>
            <CardDescription>Welcome back. Access your purchases and dashboard.</CardDescription>
          </div>
        </CardHeader>
        <CardContent className="px-5 pb-6 sm:px-6">
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  clearError("email");
                }}
                className="h-10"
                aria-invalid={Boolean(errors.email) || undefined}
                aria-describedby={errors.email ? "email-error" : undefined}
                disabled={busy || googleBusy}
                required
              />
              {errors.email ? (
                <p id="email-error" className="text-sm font-medium text-destructive">
                  {errors.email}
                </p>
              ) : null}
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <PasswordInput
                id="password"
                name="password"
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  clearError("password");
                }}
                className="h-10"
                aria-invalid={Boolean(errors.password) || undefined}
                aria-describedby={errors.password ? "password-error" : undefined}
                disabled={busy || googleBusy}
                required
              />
              {errors.password ? (
                <p id="password-error" className="text-sm font-medium text-destructive">
                  {errors.password}
                </p>
              ) : null}
            </div>
            <Button type="submit" className="h-10 w-full" disabled={busy || googleBusy}>
              {busy ? <Loader2 className="size-4 animate-spin" /> : null}
              {busy ? "Logging in..." : "Log in"}
            </Button>
          </form>

          <div className="my-6 flex items-center gap-3">
            <span className="h-px flex-1 bg-border" />
            <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">or</span>
            <span className="h-px flex-1 bg-border" />
          </div>

          <Button
            type="button"
            variant="outline"
            className="h-10 w-full"
            onClick={handleGoogle}
            disabled={busy || googleBusy}
          >
            {googleBusy ? <Loader2 className="size-4 animate-spin" /> : <GoogleIcon />}
            {googleBusy ? "Connecting to Google..." : "Continue with Google"}
          </Button>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            New here?{" "}
            <Link href={registerHref} className="rounded font-medium text-primary underline underline-offset-4 transition-colors hover:text-primary/80 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
              Create an account
            </Link>
          </p>
        </CardContent>
      </Card>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<AuthLoading label="Loading..." />}>
      <LoginForm />
    </Suspense>
  );
}

