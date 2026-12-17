"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { api, endpoints } from "@/lib/api";
import { useCart } from "@/store/cart";

type PaymentState = "checking" | "ok" | "pending" | "error";

function Success() {
  const sessionId = useSearchParams().get("session_id");
  const clear = useCart((state) => state.clear);
  const [state, setState] = useState<PaymentState>("checking");

  useEffect(() => {
    let active = true;

    async function verify() {
      if (!sessionId) {
        setState("error");
        return;
      }

      try {
        const response = await api.get<{ data?: { payment?: { status?: string } } }>(
          `${endpoints.orders.verify}?session_id=${encodeURIComponent(sessionId)}`
        );

        const payload = (response?.data ?? response) as {
          payment?: { status?: string };
          data?: { payment?: { status?: string } };
        };
        const paymentStatus = payload?.payment?.status ?? payload?.data?.payment?.status;

        if (!active) return;

        if (paymentStatus === "paid") {
          clear();
          setState("ok");
        } else if (paymentStatus === "pending") {
          setState("pending");
        } else {
          setState("error");
        }
      } catch {
        if (active) setState("error");
      }
    }

    void verify();

    return () => {
      active = false;
    };
  }, [sessionId, clear]);

  return (
    <main className="mx-auto flex min-h-[65vh] max-w-md flex-col items-center justify-center px-4 py-16 text-center">
      {state === "checking" && (
        <>
          <Loader2 className="h-12 w-12 animate-spin text-primary" />
          <h1 className="mt-5 text-2xl font-bold">Verifying Payment</h1>
          <p className="mt-2 text-muted-foreground">
            Please wait while we verify your transaction.
          </p>
        </>
      )}

      {state === "ok" && (
        <>
          <CheckCircle2 className="h-16 w-16 text-green-600" />
          <h1 className="mt-5 text-3xl font-bold">Payment Successful!</h1>
          <p className="mt-3 text-muted-foreground">
            Your payment has been verified. Your purchased products are ready.
          </p>
          <Link
            href="/dashboard/buyer/purchases"
            className={`${buttonVariants()} mt-7`}
          >
            View My Purchases
          </Link>
          <Link
            href="/dashboard/buyer/downloads"
            className={`${buttonVariants({ variant: "outline" })} mt-3`}
          >
            My Downloads
          </Link>
        </>
      )}

      {state === "pending" && (
        <>
          <Loader2 className="h-12 w-12 text-amber-500" />
          <h1 className="mt-5 text-2xl font-bold">Payment Processing</h1>
          <p className="mt-3 text-muted-foreground">
            Your payment is not confirmed yet. Please refresh your purchases
            page shortly. Your cart has not been cleared.
          </p>
          <Link
            href="/dashboard/buyer/purchases"
            className={`${buttonVariants()} mt-7`}
          >
            View Purchases
          </Link>
        </>
      )}

      {state === "error" && (
        <>
          <AlertCircle className="h-16 w-16 text-destructive" />
          <h1 className="mt-5 text-3xl font-bold">
            Payment Verification Failed
          </h1>
          <p className="mt-3 text-muted-foreground">
            We could not confirm your payment. If money was deducted, contact
            support with your transaction details.
          </p>
          <Link
            href="/contact"
            className={`${buttonVariants({ variant: "outline" })} mt-7`}
          >
            Contact Support
          </Link>
          <Link
            href="/cart"
            className={`${buttonVariants()} mt-3`}
          >
            Return to Cart
          </Link>
        </>
      )}
    </main>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="py-20 text-center">Loading payment verification...</div>
      }
    >
      <Success />
    </Suspense>
  );
}
