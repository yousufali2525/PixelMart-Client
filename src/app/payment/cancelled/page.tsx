import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export default function PaymentCancelledPage() {
  return (
    <main className="flex min-h-[60vh] w-full flex-col items-center justify-center px-4 py-16 text-center sm:px-6 sm:py-20">
      <div className="mx-auto w-full max-w-lg">
        <h1 className="page-heading">Payment cancelled</h1>
        <p className="mx-auto mt-3 max-w-md text-base leading-7 text-muted-foreground">Your cart is still saved.</p>
        <Link href="/cart" className={`${buttonVariants()} mt-7 min-w-40`}>Back to cart</Link>
      </div>
    </main>
  );
}
