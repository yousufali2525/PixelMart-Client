import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export default function PaymentFailedPage() {
  return (
    <main className="flex min-h-[60vh] w-full flex-col items-center justify-center px-4 py-16 text-center sm:px-6 sm:py-20">
      <div className="mx-auto w-full max-w-lg">
        <h1 className="page-heading">Payment failed</h1>
        <p className="mx-auto mt-3 max-w-md text-base leading-7 text-muted-foreground">Something went wrong. You were not charged.</p>
        <Link href="/cart" className={`${buttonVariants()} mt-7 min-w-40`}>Try again</Link>
      </div>
    </main>
  );
}
