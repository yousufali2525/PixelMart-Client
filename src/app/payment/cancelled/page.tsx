"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { buttonVariants } from "@/components/ui/button";
import { api, endpoints } from "@/lib/api";
import type { ApiResponse, Order } from "@/types";

function Cancelled() {
  const orderId = useSearchParams().get("order_id");
  const router = useRouter();
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    let active = true;

    async function checkPaymentStatus() {
      if (!orderId) {
        if (active) setChecking(false);
        return;
      }

      try {
        const response = await api.get<ApiResponse<Order>>(
          endpoints.orders.detail(orderId)
        );

        if (!active) return;

        if (response.data?.payment?.status === "failed") {
          router.replace("/payment/failed");
          return;
        }
      } catch {
        // Fall back to the cancelled page if the order cannot be checked.
      }

      if (active) setChecking(false);
    }

    void checkPaymentStatus();

    return () => {
      active = false;
    };
  }, [orderId, router]);

  return (
    <main className="flex min-h-[60vh] w-full flex-col items-center justify-center px-4 py-16 text-center sm:px-6 sm:py-20">
      <div className="mx-auto w-full max-w-lg">
        {checking ? (
          <>
            <h1 className="page-heading">Checking payment status</h1>
            <p className="mx-auto mt-3 max-w-md text-base leading-7 text-muted-foreground">Please wait...</p>
          </>
        ) : (
          <>
            <h1 className="page-heading">Payment cancelled</h1>
            <p className="mx-auto mt-3 max-w-md text-base leading-7 text-muted-foreground">Your cart is still saved.</p>
            <Link href="/cart" className={`${buttonVariants()} mt-7 min-w-40`}>Back to cart</Link>
          </>
        )}
      </div>
    </main>
  );
}

export default function PaymentCancelledPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-[60vh] w-full flex-col items-center justify-center px-4 py-16 text-center sm:px-6 sm:py-20">
          <div className="mx-auto w-full max-w-lg">
            <h1 className="page-heading">Checking payment status</h1>
            <p className="mx-auto mt-3 max-w-md text-base leading-7 text-muted-foreground">Please wait...</p>
          </div>
        </main>
      }
    >
      <Cancelled />
    </Suspense>
  );
}
