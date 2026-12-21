"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { buttonVariants } from "@/components/ui/button";
import { api, endpoints } from "@/lib/api";
import type { ApiResponse, Order } from "@/types";

const POLL_INTERVAL_MS = 1000;
const POLL_TIMEOUT_MS = 18000;

function Cancelled() {
  const orderId = useSearchParams().get("order_id");
  const router = useRouter();
  const [checking, setChecking] = useState(Boolean(orderId));

  useEffect(() => {
    if (!orderId) return;

    let active = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const deadline = Date.now() + POLL_TIMEOUT_MS;

    async function checkPaymentStatus() {
      if (!active) return;

      try {
        const response = await api.get<ApiResponse<Order>>(
          endpoints.orders.detail(orderId!)
        );

        if (!active) return;

        const paymentStatus = response.data?.payment?.status;

        if (paymentStatus === "failed") {
          router.replace("/payment/failed");
          return;
        }

        if (paymentStatus === "paid") {
          router.replace("/payment/success");
          return;
        }
      } catch {
        // Keep the Cancelled page visible and retry in the background.
      }

      if (active) setChecking(false);

      if (active && Date.now() < deadline) {
        timer = setTimeout(() => {
          void checkPaymentStatus();
        }, POLL_INTERVAL_MS);
      }
    }

    void checkPaymentStatus();

    return () => {
      active = false;
      if (timer) clearTimeout(timer);
    };
  }, [orderId, router]);

  return (
    <main className="flex min-h-[60vh] w-full flex-col items-center justify-center px-4 py-16 text-center sm:px-6 sm:py-20">
      <div className="mx-auto w-full max-w-lg">
        {checking ? (
          <>
            <h1 className="page-heading">Checking payment status</h1>
            <p className="mx-auto mt-3 max-w-md text-base leading-7 text-muted-foreground">
              Please wait...
            </p>
          </>
        ) : (
          <>
            <h1 className="page-heading">Payment cancelled</h1>

            <p className="mx-auto mt-3 max-w-md text-base leading-7 text-muted-foreground">
              Your cart is still saved.
            </p>

            <Link
              href="/cart"
              className={`${buttonVariants()} mt-7 min-w-40`}
            >
              Back to cart
            </Link>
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
            <p className="mx-auto mt-3 max-w-md text-base leading-7 text-muted-foreground">
              Please wait...
            </p>
          </div>
        </main>
      }
    >
      <Cancelled />
    </Suspense>
  );
}