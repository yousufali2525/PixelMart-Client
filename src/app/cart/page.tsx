"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useAuthContext } from "@/components/providers/AuthProvider";
import { api, endpoints } from "@/lib/api";
import { useCart } from "@/store/cart";
import type { ApiResponse } from "@/types";

export default function CartPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading, isBlocked, role } = useAuthContext();
  const { items, remove } = useCart();
  const [paying, setPaying] = useState(false);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace("/login?redirect=/cart");
    }
  }, [isLoading, isAuthenticated, router]);

  const subtotal = items.reduce((sum, item) => sum + item.price, 0);
  const total = items.reduce(
    (sum, item) => sum + (item.discountPrice ?? item.price),
    0
  );
  const discount = Math.max(0, subtotal - total);

  async function pay() {
    if (!isAuthenticated || role !== "buyer") {
      toast.error("Only buyers can purchase products");
      return;
    }

    if (isBlocked) {
      toast.error("Your account is blocked");
      return;
    }

    if (items.length === 0) {
      toast.error("Your cart is empty");
      return;
    }

    if (items.length > 10) {
      toast.error("You can purchase up to 10 products at once");
      return;
    }

    setPaying(true);

    try {
      const response = await api.post<ApiResponse<{ url: string }>>(
        endpoints.orders.create,
        {
          productIds: items.map((item) => item.id),
        }
      );

      const checkoutUrl = response.data?.url;

      if (!checkoutUrl) {
        throw new Error("Payment checkout URL was not received");
      }

      window.location.assign(checkoutUrl);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not start checkout"
      );
      setPaying(false);
    }
  }

  if (isLoading || !isAuthenticated) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center">
        Loading your cart...
      </div>
    );
  }

  if (role !== "buyer") {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold">Buyer account required</h1>
        <p className="mt-3 text-muted-foreground">
          Only buyer accounts can purchase products.
        </p>
      </div>
    );
  }

  return (
    <main className="mx-auto min-h-screen max-w-5xl px-4 py-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold">Your Cart</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {items.length} product(s) in your shopping cart
          </p>
        </div>

        <Button variant="outline" onClick={() => router.push("/explore")}>
          Continue Shopping
        </Button>
      </div>

      {items.length === 0 ? (
        <div className="mt-10 rounded-2xl border p-10 text-center">
          <h2 className="text-xl font-semibold">Your cart is empty</h2>
          <p className="mt-2 text-muted-foreground">
            Explore our marketplace and discover digital products.
          </p>
          <Button className="mt-6" onClick={() => router.push("/explore")}>
            Explore Products
          </Button>
        </div>
      ) : (
        <div className="mt-8 grid gap-8 md:grid-cols-[1fr_320px]">
          <section className="space-y-4">
            {items.map((item) => (
              <article
                key={item.id}
                className="flex flex-wrap items-center gap-4 rounded-xl border p-4"
              >
                <img
                  src={item.thumbnail}
                  alt={item.name}
                  className="h-20 w-20 rounded-lg object-cover"
                />

                <div className="min-w-0 flex-1">
                  <h2 className="font-semibold">{item.name}</h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {item.sellerName}
                  </p>
                  <p className="mt-2 font-bold">
                    ${(item.discountPrice ?? item.price).toFixed(2)}
                  </p>
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  disabled={paying}
                  onClick={() => remove(item.id)}
                >
                  Remove
                </Button>
              </article>
            ))}
          </section>

          <aside className="h-fit space-y-4 rounded-xl border p-5">
            <h2 className="text-lg font-bold">Order Summary</h2>

            <div className="flex justify-between text-sm">
              <span>Subtotal</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>

            <div className="flex justify-between text-sm">
              <span>Discount</span>
              <span className="text-green-600">
                -${discount.toFixed(2)}
              </span>
            </div>

            <div className="flex justify-between border-t pt-4 font-bold">
              <span>Total</span>
              <span>${total.toFixed(2)}</span>
            </div>

            <Button
              className="w-full"
              onClick={pay}
              disabled={paying || isBlocked}
            >
              {paying ? "Redirecting to Stripe..." : "Proceed to Payment"}
            </Button>

            <p className="text-center text-xs text-muted-foreground">
              Secure payment powered by Stripe.
            </p>
          </aside>
        </div>
      )}
    </main>
  );
}
