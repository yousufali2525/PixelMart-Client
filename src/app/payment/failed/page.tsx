import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export default function PaymentFailedPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-20 text-center">
      <h1 className="font-heading text-3xl font-bold">Payment failed</h1>
      <p className="mt-3 text-muted-foreground">Something went wrong. You were not charged.</p>
      <Link href="/cart" className={`${buttonVariants()} mt-6`}>Try again</Link>
    </div>
  );
}