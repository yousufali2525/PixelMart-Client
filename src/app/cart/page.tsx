"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuthContext } from "@/components/providers/AuthProvider";
import { api, endpoints } from "@/lib/api";
import { SafeImage } from "@/components/shared/SafeImage";
import { useCart } from "@/store/cart";
import type { ApiResponse } from "@/types";

type CheckoutData = {
  url: string;
  orderId?: string;
  sessionId?: string;
};

type OrderDetail = {
  total?: number;
  discount?: number;
  couponDiscount?: number;
  coupon?: { code?: string; discount?: number } | null;
};

type AppliedCoupon = {
  code: string;
  discount: number;
  total: number;
};

export default function CartPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading, isBlocked, role } = useAuthContext();
  const { items, remove } = useCart();
  const [paying, setPaying] = useState(false);
  const [couponCode, setCouponCode] = useState("");
  const [couponError, setCouponError] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<AppliedCoupon | null>(null);
  const [paymentUrl, setPaymentUrl] = useState("");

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
  const finalTotal = appliedCoupon?.total ?? total;
  const couponDiscount = appliedCoupon?.discount ?? 0;

  function changeCoupon(value: string) {
    setCouponCode(value.toUpperCase());
    setCouponError("");
    setAppliedCoupon(null);
    setPaymentUrl("");
  }

  async function pay() {
    if (paying) return;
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

    const code = couponCode.trim();
    setCouponError("");
    setPaying(true);

    try {
      const response = await api.post<ApiResponse<CheckoutData>>(
        endpoints.orders.create,
        {
          productIds: items.map((item) => item.id),
          ...(code ? { couponCode: code } : {}),
        }
      );

      const checkoutUrl = response.data?.url;

      if (!checkoutUrl) {
        throw new Error("Payment checkout URL was not received");
      }

      if (!code) {
        window.location.assign(checkoutUrl);
        return;
      }

      let detail: OrderDetail | null = null;
      if (response.data?.orderId) {
        try {
          const detailResponse = await api.get<ApiResponse<OrderDetail>>(
            endpoints.orders.detail(response.data.orderId)
          );
          detail = detailResponse.data;
        } catch {
          detail = null;
        }
      }

      const rawDiscount = Number(
        detail?.couponDiscount ?? detail?.coupon?.discount ?? 0
      );
      const rawTotal = Number(detail?.total ?? total - (Number.isFinite(rawDiscount) ? rawDiscount : 0));

      setAppliedCoupon({
        code: code.toUpperCase(),
        discount: Number.isFinite(rawDiscount) ? Math.max(0, rawDiscount) : 0,
        total: Number.isFinite(rawTotal) ? Math.max(0, rawTotal) : total,
      });
      setPaymentUrl(checkoutUrl);
      toast.success(`Coupon ${code.toUpperCase()} applied`);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Could not start checkout";
      if (code) setCouponError(message);
      toast.error(message);
    } finally {
      setPaying(false);
    }
  }

  if (isLoading || !isAuthenticated) {
    return (
      <div className="mx-auto flex w-full max-w-7xl items-center justify-center px-4 py-16 text-sm text-muted-foreground sm:px-6 lg:px-8">
        Loading your cart...
      </div>
    );
  }

  if (role !== "buyer") {
    return (
      <div className="mx-auto w-full max-w-7xl px-4 py-16 text-center sm:px-6 lg:px-8">
        <h1 className="page-heading">Buyer account required</h1>
        <p className="mt-3 text-base leading-7 text-muted-foreground">
          Only buyer accounts can purchase products.
        </p>
      </div>
    );
  }

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8 lg:py-16">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="page-heading">Your Cart</h1>
          <p className="mt-2 text-sm text-muted-foreground sm:text-base">
            {items.length} product(s) in your shopping cart
          </p>
        </div>

        <Button variant="outline" onClick={() => router.push("/explore")}>
          Continue Shopping
        </Button>
      </div>

      {items.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-border bg-card p-8 text-center shadow-sm sm:p-12">
          <h2 className="font-heading text-xl font-semibold tracking-tight text-foreground">Your cart is empty</h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground sm:text-base">
            Explore our marketplace and discover digital products.
          </p>
          <Button className="mt-6" onClick={() => router.push("/explore")}>
            Explore Products
          </Button>
        </div>
      ) : (
        <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
          <section className="min-w-0 space-y-4">
            {items.map((item) => (
              <article
                key={item.id}
                className="flex flex-wrap items-center gap-4 rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5"
              >
                <div className="size-20 shrink-0 overflow-hidden rounded-lg bg-muted sm:size-24">
                  <SafeImage
                    src={item.thumbnail}
                    alt={item.name}
                    className="h-full w-full object-cover"
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <h2 className="break-words font-heading font-semibold text-foreground">{item.name}</h2>
                  <p className="mt-1 truncate text-sm text-muted-foreground">
                    {item.sellerName}
                  </p>
                  <p className="mt-2 font-bold text-foreground">
                    ${(item.discountPrice ?? item.price).toFixed(2)}
                  </p>
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  className="h-10"
                  disabled={paying || Boolean(appliedCoupon)}
                  onClick={() => remove(item.id)}
                >
                  Remove
                </Button>
              </article>
            ))}
          </section>

          <aside className="h-fit min-w-0 space-y-4 rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6 lg:sticky lg:top-24">
            <h2 className="font-heading text-lg font-bold text-foreground">Order Summary</h2>

            <div className="space-y-2">
              <label className="mb-1.5 block text-sm font-medium text-foreground" htmlFor="coupon">
                Coupon code
              </label>
              <Input
                id="coupon"
                value={couponCode}
                onChange={(e) => changeCoupon(e.target.value)}
                placeholder="e.g. SAVE10"
                autoComplete="off"
                disabled={Boolean(appliedCoupon)}
              />
              <p className="text-xs leading-5 text-muted-foreground">
                The coupon is validated by the server when you proceed to payment.
              </p>
              {couponError && (
                <p className="break-words text-sm font-medium text-destructive" role="alert">
                  {couponError}
                </p>
              )}
              {appliedCoupon && (
                <p className="break-words text-sm text-green-600" role="status">
                  Coupon {appliedCoupon.code} applied successfully.
                </p>
              )}
            </div>

            <div className="flex justify-between gap-4 text-sm">
              <span>Subtotal</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>

            <div className="flex justify-between gap-4 text-sm">
              <span>Discount</span>
              <span className="text-green-600">
                -${discount.toFixed(2)}
              </span>
            </div>

            {appliedCoupon && (
              <div className="flex justify-between gap-4 text-sm">
                <span className="min-w-0 break-words">Coupon ({appliedCoupon.code})</span>
                <span className="shrink-0 text-green-600">
                  -${couponDiscount.toFixed(2)}
                </span>
              </div>
            )}

            <div className="flex justify-between gap-4 border-t border-border pt-4 text-base font-bold">
              <span>Total</span>
              <span>${finalTotal.toFixed(2)}</span>
            </div>

            {appliedCoupon && paymentUrl ? (
              <Button
                className="h-11 w-full"
                onClick={() => window.location.assign(paymentUrl)}
              >
                Continue to Payment
              </Button>
            ) : (
              <Button
                className="h-11 w-full"
                onClick={pay}
                disabled={paying || isBlocked}
              >
                {paying ? (
                  <>
                    <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden="true" />
                    Validating checkout...
                  </>
                ) : "Proceed to Payment"}
              </Button>
            )}

            <p className="text-center text-xs text-muted-foreground">
              Secure payment powered by Stripe.
            </p>
          </aside>
        </div>
      )}
    </main>
  );
}
