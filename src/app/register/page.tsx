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
import { Avatar } from "@/components/shared/Avatar";
import { ImageUploadButton } from "@/components/shared/ImageUploadButton";
import { Logo } from "@/components/shared/Logo";
import { PasswordInput } from "@/components/shared/PasswordInput";
import { useAuth } from "@/hooks/useAuth";
import { signIn, signUp } from "@/lib/auth-client";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_PATTERN = /^(?=.*[a-z])(?=.*[A-Z]).{6,}$/;

type RegisterField = "name" | "email" | "image" | "password";

type RegisterValues = Record<RegisterField, string>;

type RegisterErrors = Partial<Record<RegisterField, string>>;

function safeRedirect(target: string | null): string | null {
  if (!target) return null;
  if (!target.startsWith("/") || target.startsWith("//") || target.startsWith("/\\")) return null;
  if (target === "/login" || target.startsWith("/login?") || target === "/register" || target.startsWith("/register?")) return null;
  return target;
}

function normalizeRole(value: unknown): "admin" | "seller" | "buyer" {
  return value === "admin" || value === "seller" || value === "buyer" ? value : "buyer";
}

function isValidImageUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "https:";
  } catch {
    return false;
  }
}

function authErrorMessage(message: string | undefined, fallback: string): string {
  if (!message) return fallback;
  const lower = message.toLowerCase();
  if (lower.includes("already exists") || lower.includes("already registered") || lower.includes("user exists")) {
    return "An account with this email already exists. Please log in instead.";
  }
  return message;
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

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { isLoading, isAuthenticated, isBlocked, role, refetch } = useAuth();
  const redirectingRef = useRef(false);
  const [values, setValues] = useState<RegisterValues>({
    name: "",
    email: "",
    image: "",
    password: "",
  });
  const [errors, setErrors] = useState<RegisterErrors>({});
  const [busy, setBusy] = useState(false);
  const [googleBusy, setGoogleBusy] = useState(false);
  const redirect = safeRedirect(searchParams.get("redirect"));
  const loginHref = redirect ? `/login?redirect=${encodeURIComponent(redirect)}` : "/login";

  useEffect(() => {
    if (isLoading || !isAuthenticated || redirectingRef.current) return;
    if (isBlocked) {
      router.replace("/unauthorized?reason=blocked");
      return;
    }
    router.replace(`/dashboard/${role ?? "buyer"}`);
  }, [isLoading, isAuthenticated, isBlocked, role, router]);

  function updateField(field: RegisterField, value: string) {
    setValues((prev) => ({ ...prev, [field]: value }));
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
    const nextErrors: RegisterErrors = {};
    const name = values.name.trim();
    const email = values.email.trim();
    const image = values.image.trim();
    const password = values.password;

    if (!name) {
      nextErrors.name = "Name is required.";
    } else if (name.length < 2) {
      nextErrors.name = "Name must be at least 2 characters.";
    }

    if (!email) {
      nextErrors.email = "Email is required.";
    } else if (!EMAIL_PATTERN.test(email)) {
      nextErrors.email = "Enter a valid email address.";
    }

    if (!image) {
      nextErrors.image = "Profile photo URL is required.";
    } else if (!isValidImageUrl(image)) {
      nextErrors.image = "Enter a valid image URL starting with https://.";
    }

    if (!password) {
      nextErrors.password = "Password is required.";
    } else if (!PASSWORD_PATTERN.test(password)) {
      nextErrors.password = "Password must be at least 6 characters and include one uppercase and one lowercase letter.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      toast.error(nextErrors.name ?? nextErrors.email ?? nextErrors.image ?? nextErrors.password ?? "Please check the form.");
      return;
    }

    setErrors({});
    setBusy(true);
    redirectingRef.current = true;

    try {
      const { data, error } = await signUp.email({
        name,
        email,
        image,
        password,
      });

      if (error) {
        redirectingRef.current = false;
        toast.error(authErrorMessage(error.message, "Unable to create your account. Please try again."));
        return;
      }

      const user = data?.user as { role?: string } | undefined;
      const nextRole = normalizeRole(user?.role);
      await refetch().catch(() => undefined);
      toast.success("Account created successfully");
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
        toast.error(error.message ?? "Google sign-up failed. Please try again.");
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
            <CardTitle className="font-heading text-2xl font-bold">Create your account</CardTitle>
            <CardDescription>Join PixelMart to buy and sell digital products.</CardDescription>
          </div>
        </CardHeader>
        <CardContent className="px-5 pb-6 sm:px-6">
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Full name</Label>
              <Input
                id="name"
                name="name"
                type="text"
                autoComplete="name"
                placeholder="Your name"
                value={values.name}
                onChange={(e) => updateField("name", e.target.value)}
                className="h-10"
                aria-invalid={Boolean(errors.name) || undefined}
                aria-describedby={errors.name ? "name-error" : undefined}
                disabled={busy || googleBusy}
                required
              />
              {errors.name ? (
                <p id="name-error" className="text-sm font-medium text-destructive">
                  {errors.name}
                </p>
              ) : null}
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={values.email}
                onChange={(e) => updateField("email", e.target.value)}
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
              <Label htmlFor="image">Profile photo</Label>
              <div className="flex items-center gap-3">
                <Avatar src={values.image} name={values.name} size="lg" />
                <div className="min-w-0 flex-1 space-y-2">
                  <Input
                    id="image"
                    name="image"
                    type="url"
                    autoComplete="url"
                    placeholder="https://example.com/photo.jpg"
                    value={values.image}
                    onChange={(e) => updateField("image", e.target.value)}
                    className="h-10"
                    aria-invalid={Boolean(errors.image) || undefined}
                    aria-describedby={errors.image ? "image-error" : undefined}
                    disabled={busy || googleBusy}
                    required
                  />
                  <ImageUploadButton
                    label="Upload photo"
                    onUploaded={(url) => updateField("image", url)}
                    disabled={busy || googleBusy}
                    className="h-10 border-transparent bg-primary text-primary-foreground shadow-sm enabled:hover:bg-[color-mix(in_oklch,var(--primary),black_10%)] enabled:hover:text-primary-foreground dark:border-transparent dark:bg-primary dark:enabled:hover:bg-[color-mix(in_oklch,var(--primary),black_10%)] dark:enabled:hover:text-primary-foreground"
                  />
                </div>
              </div>
              {errors.image ? (
                <p id="image-error" className="text-sm font-medium text-destructive">
                  {errors.image}
                </p>
              ) : (
                <p className="text-xs leading-5 text-muted-foreground">Paste a direct image link starting with https:// or upload a photo.</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <PasswordInput
                id="password"
                name="password"
                autoComplete="new-password"
                placeholder="Create a password"
                value={values.password}
                onChange={(e) => updateField("password", e.target.value)}
                className="h-10"
                aria-invalid={Boolean(errors.password) || undefined}
                aria-describedby={errors.password ? "password-error" : "password-hint"}
                disabled={busy || googleBusy}
                required
              />
              {errors.password ? (
                <p id="password-error" className="text-sm font-medium text-destructive">
                  {errors.password}
                </p>
              ) : (
                <p id="password-hint" className="text-xs leading-5 text-muted-foreground">
                  At least 6 characters with one uppercase and one lowercase letter.
                </p>
              )}
            </div>

            <Button type="submit" className="h-10 w-full" disabled={busy || googleBusy}>
              {busy ? <Loader2 className="size-4 animate-spin" /> : null}
              {busy ? "Creating account..." : "Create account"}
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
            Already have an account?{" "}
            <Link href={loginHref} className="rounded font-medium text-primary underline underline-offset-4 transition-colors hover:text-primary/80 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
              Log in
            </Link>
          </p>
        </CardContent>
      </Card>
    </main>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<AuthLoading label="Loading..." />}>
      <RegisterForm />
    </Suspense>
  );
}

