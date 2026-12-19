"use client";

import { useEffect, useState, FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { api, endpoints } from "@/lib/api";

type Coupon = {
  code: string;
  type: "percentage" | "fixed";
  value: number;
  maxDiscount: number | null;
  expiresAt: string;
  usageLimit: number;
  usedCount: number;
  active: boolean;
  createdAt?: string | null;
  disabledAt?: string | null;
  remainingUses: number;
};

type CouponList = {
  coupons: Coupon[];
  total: number;
};

type FormState = {
  code: string;
  type: "percentage" | "fixed";
  value: string;
  maxDiscount: string;
  expiresAt: string;
  usageLimit: string;
};

const initialForm: FormState = {
  code: "",
  type: "percentage",
  value: "",
  maxDiscount: "",
  expiresAt: "",
  usageLimit: "",
};

const fieldClass = "h-10 rounded-lg border bg-background px-3 text-sm";

function couponsFrom(value: unknown): Coupon[] {
  if (Array.isArray(value)) return value as Coupon[];
  if (!value || typeof value !== "object") return [];
  const record = value as { coupons?: unknown; items?: unknown };
  if (Array.isArray(record.coupons)) return record.coupons as Coupon[];
  if (Array.isArray(record.items)) return record.items as Coupon[];
  return [];
}

function totalFrom(value: unknown, count: number): number {
  if (!value || typeof value !== "object") return count;
  const total = Number((value as { total?: unknown }).total);
  return Number.isFinite(total) ? total : count;
}

function formatDate(value?: string | null): string {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleString();
}

function couponStatus(coupon: Coupon): string {
  if (!coupon.active) return "Disabled";
  if (new Date(coupon.expiresAt).getTime() <= Date.now()) return "Expired";
  return "Active";
}

function discountLabel(coupon: Coupon): string {
  if (coupon.type === "percentage") return `${coupon.value}%`;
  return `$${Number(coupon.value).toFixed(2)}`;
}

export default function AdminCouponManager() {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [total, setTotal] = useState(0);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [disabling, setDisabling] = useState<string[]>([]);
  const [form, setForm] = useState<FormState>(initialForm);
  const [formError, setFormError] = useState("");

  async function load() {
    setLoading(true);
    try {
      const response = await api.get<unknown>(
        `${endpoints.coupons.list}${status ? `?status=${encodeURIComponent(status)}` : ""}`
      );
      const payload =
        response && typeof response === "object" && "data" in response
          ? (response as { data: unknown }).data
          : response;
      const rows = couponsFrom(payload);
      setCoupons(rows);
      setTotal(totalFrom(payload, rows.length));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to load coupons");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, [status]);

  function updateForm(key: keyof FormState, value: string) {
    setForm((current) => ({ ...current, [key]: value }));
    setFormError("");
  }

  async function createCoupon(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    setFormError("");

    const code = form.code.trim().toUpperCase();
    const value = Number(form.value);
    const usageLimit = Number(form.usageLimit);
    const maxDiscount = form.maxDiscount === "" ? null : Number(form.maxDiscount);
    const expiresAt = new Date(form.expiresAt);

    if (!/^[A-Z0-9_-]{3,30}$/.test(code)) {
      setFormError("Code must be 3 to 30 letters, numbers, _ or -");
      return;
    }
    if (!Number.isFinite(value) || value <= 0) {
      setFormError("Discount value must be greater than 0");
      return;
    }
    if (form.type === "percentage" && value > 100) {
      setFormError("Percentage discount cannot exceed 100");
      return;
    }
    if (!Number.isInteger(usageLimit) || usageLimit < 1) {
      setFormError("Usage limit must be a positive whole number");
      return;
    }
    if (maxDiscount !== null && (!Number.isFinite(maxDiscount) || maxDiscount <= 0)) {
      setFormError("Maximum discount must be greater than 0");
      return;
    }
    if (Number.isNaN(expiresAt.getTime()) || expiresAt.getTime() <= Date.now()) {
      setFormError("Expiry date must be in the future");
      return;
    }

    setBusy(true);
    try {
      await api.post(endpoints.coupons.create, {
        code,
        type: form.type,
        value,
        maxDiscount,
        expiresAt: expiresAt.toISOString(),
        usageLimit,
      });
      setForm(initialForm);
      toast.success("Coupon created");
      await load();
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to create coupon";
      setFormError(message);
      toast.error(message);
    } finally {
      setBusy(false);
    }
  }

  async function disableCoupon(code: string) {
    if (disabling.includes(code)) return;
    const target = coupons.find((coupon) => coupon.code === code);
    if (!target || couponStatus(target) !== "Active") return;
    if (!confirm(`Disable coupon ${code}?`)) return;

    setDisabling((prev) => [...prev, code]);
    try {
      await api.patch(endpoints.coupons.disable(code));
      toast.success("Coupon disabled");
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to disable coupon");
    } finally {
      setDisabling((prev) => prev.filter((item) => item !== code));
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold">Coupons</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Create discounts and manage their availability.
          </p>
        </div>
        <Button variant="outline" onClick={() => void load()} disabled={loading}>
          {loading ? (
            <>
              <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden="true" />
              Refreshing...
            </>
          ) : "Refresh"}
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Create coupon</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={createCoupon} className="grid gap-4 md:grid-cols-3">
            <div className="space-y-1.5">
              <label className="text-sm font-medium" htmlFor="code">Code</label>
              <Input
                id="code"
                value={form.code}
                onChange={(e) => updateForm("code", e.target.value.toUpperCase())}
                placeholder="SAVE10"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium" htmlFor="type">Type</label>
              <select
                id="type"
                value={form.type}
                onChange={(e) => updateForm("type", e.target.value)}
                className={fieldClass}
              >
                <option value="percentage">Percentage</option>
                <option value="fixed">Fixed amount</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium" htmlFor="value">Value</label>
              <Input
                id="value"
                type="number"
                min="0.01"
                step="0.01"
                value={form.value}
                onChange={(e) => updateForm("value", e.target.value)}
                placeholder="10"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium" htmlFor="maxDiscount">
                Max discount (optional)
              </label>
              <Input
                id="maxDiscount"
                type="number"
                min="0.01"
                step="0.01"
                value={form.maxDiscount}
                onChange={(e) => updateForm("maxDiscount", e.target.value)}
                placeholder="50"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium" htmlFor="expiresAt">Expires at</label>
              <Input
                id="expiresAt"
                type="datetime-local"
                value={form.expiresAt}
                onChange={(e) => updateForm("expiresAt", e.target.value)}
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium" htmlFor="usageLimit">Usage limit</label>
              <Input
                id="usageLimit"
                type="number"
                min="1"
                step="1"
                value={form.usageLimit}
                onChange={(e) => updateForm("usageLimit", e.target.value)}
                placeholder="100"
                required
              />
            </div>

            {formError && (
              <p className="text-sm text-destructive md:col-span-3" role="alert">
                {formError}
              </p>
            )}

            <div className="md:col-span-3">
              <Button type="submit" disabled={busy}>
                {busy && (
                  <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden="true" />
                )}
                {busy ? "Creating..." : "Create Coupon"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-wrap items-center justify-between gap-3">
          <CardTitle>Existing coupons ({total})</CardTitle>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className={fieldClass}
            aria-label="Filter coupons by status"
          >
            <option value="">All statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Disabled</option>
            <option value="expired">Expired</option>
          </select>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-muted-foreground">Loading coupons...</p>
          ) : coupons.length === 0 ? (
            <p className="rounded-lg border p-6 text-center text-muted-foreground">
              No coupons found.
            </p>
          ) : (
            <div className="overflow-x-auto rounded-lg border">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="border-b bg-muted/30">
                  <tr>
                    <th className="p-3">Code</th>
                    <th className="p-3">Discount</th>
                    <th className="p-3">Max</th>
                    <th className="p-3">Expires</th>
                    <th className="p-3">Usage</th>
                    <th className="p-3">Status</th>
                    <th className="p-3"></th>
                  </tr>
                </thead>
                <tbody>
                  {coupons.map((coupon) => (
                    <tr key={coupon.code} className="border-b last:border-0">
                      <td className="p-3 font-semibold">{coupon.code}</td>
                      <td className="p-3">{discountLabel(coupon)}</td>
                      <td className="p-3">
                        {coupon.maxDiscount != null ? `$${Number(coupon.maxDiscount).toFixed(2)}` : "-"}
                      </td>
                      <td className="p-3">{formatDate(coupon.expiresAt)}</td>
                      <td className="p-3">
                        {coupon.usedCount}/{coupon.usageLimit} ({coupon.remainingUses} left)
                      </td>
                      <td className="p-3">
                        <span
                          className={
                            couponStatus(coupon) === "Active"
                              ? "text-green-600"
                              : "text-muted-foreground"
                          }
                        >
                          {couponStatus(coupon)}
                        </span>
                      </td>
                      <td className="p-3 text-right">
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={couponStatus(coupon) !== "Active" || disabling.includes(coupon.code)}
                          onClick={() => void disableCoupon(coupon.code)}
                        >
                          {disabling.includes(coupon.code) && (
                            <span className="size-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden="true" />
                          )}
                          {disabling.includes(coupon.code) ? "Disabling..." : "Disable"}
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
