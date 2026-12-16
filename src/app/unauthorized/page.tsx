import Link from "next/link";
import { ShieldX, Home, LogIn } from "lucide-react";
import { Button } from "@/components/ui/button";

export const metadata = {
  title: "Unauthorized",
};

export default async function UnauthorizedPage({
  searchParams,
}: {
  searchParams: Promise<{ reason?: string }>;
}) {
  const params = await searchParams;
  const isBlocked = params?.reason === "blocked";

  return (
    <div className="flex min-h-[75vh] w-full items-center justify-center px-6 py-16">
      <div className="mx-auto w-full max-w-lg rounded-2xl border border-border bg-card p-8 text-center shadow-sm">
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-500/10 text-amber-600 ring-1 ring-amber-500/20">
          <ShieldX className="h-7 w-7" aria-hidden="true" />
        </div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-primary">
          {isBlocked ? "Account restricted" : "Access denied"}
        </p>
        <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          {isBlocked ? "Your account is blocked" : "You don\u2019t have access to this page"}
        </h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          {isBlocked
            ? "This account has been restricted from protected features. If you believe this is a mistake, please contact support."
            : "This area requires a different account role or permission level. If you think you should have access, sign in with the right account."}
        </p>
        <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Button className="min-w-36" render={<Link href="/" />}>
            <Home className="h-4 w-4" aria-hidden="true" />
            Go home
          </Button>
          <Button variant="outline" className="min-w-36" render={<Link href="/login" />}>
            <LogIn className="h-4 w-4" aria-hidden="true" />
            Sign in
          </Button>
        </div>
      </div>
    </div>
  );
}
