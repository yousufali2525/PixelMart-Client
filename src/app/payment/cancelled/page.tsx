import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export default function PaymentCancelledPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-20 text-center">
      <h1 className="font-heading text-3xl font-bold">Payment cancelled</h1>
      <p className="mt-3 text-muted-foreground">Your cart is still saved.</p>
      <Link href="/cart" className={`${buttonVariants()} mt-6`}>Back to cart</Link>
    </div>
  );
}