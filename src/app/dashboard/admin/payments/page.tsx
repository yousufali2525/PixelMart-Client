"use client";

import { useCallback, useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { api } from "@/lib/api";

type Payment = {
  id: string;
  orderId?: string;
  status?: string;
  amount?: number;
  currency?: string;
  gateway?: string;
  transactionId?: string;
  createdAt?: string;
};

function rowsFrom(value: unknown): Payment[] {
  if (Array.isArray(value)) return value as Payment[];
  if (!value || typeof value !== "object") return [];
  const data = value as Record<string, unknown>;
  for (const key of ["data", "payments", "items", "results", "orders"]) {
    const rows = rowsFrom(data[key]);
    if (rows.length) return rows as Payment[];
  }
  return [];
}

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await api.get("/api/orders/admin/all");
      setPayments(
        rowsFrom(response).map((order) => ({
          id: String(order.id ?? order.orderId ?? ""),
          orderId: String(order.orderId ?? order.id ?? ""),
          status: order.payment?.status ?? order.status,
          amount: order.total ?? order.amount,
          currency: order.currency,
          gateway: order.payment?.gateway,
          transactionId: order.payment?.transactionId,
          createdAt: order.createdAt,
        }))
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load payments");
      setPayments([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <main className="mx-auto min-h-screen max-w-6xl px-4 py-10">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-3xl font-bold">Payments</h1>
          <p className="mt-2 text-muted-foreground">Payment status for all marketplace orders.</p>
        </div>
        <Button variant="outline" onClick={() => void load()} disabled={loading}>
          <RefreshCw className="mr-2 size-4" /> Refresh
        </Button>
      </div>

      {error && <p className="mb-4 text-sm text-destructive" role="alert">{error}</p>}
      {loading ? (
        <p className="text-muted-foreground">Loading payments...</p>
      ) : payments.length === 0 ? (
        <Card><CardContent className="p-10 text-center text-muted-foreground">No payments found.</CardContent></Card>
      ) : (
        <div className="overflow-x-auto rounded-xl border">
          <table className="w-full text-left text-sm">
            <thead className="bg-muted/50 text-xs uppercase text-muted-foreground">
              <tr>
                <th className="p-3">Order</th>
                <th className="p-3">Status</th>
                <th className="p-3">Amount</th>
                <th className="p-3">Gateway</th>
                <th className="p-3">Transaction</th>
                <th className="p-3">Date</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((payment) => (
                <tr key={payment.id} className="border-t">
                  <td className="p-3 font-medium">{payment.orderId}</td>
                  <td className="p-3 capitalize">{payment.status ?? "pending"}</td>
                  <td className="p-3">{new Intl.NumberFormat("en-US", { style: "currency", currency: payment.currency ?? "USD" }).format(Number(payment.amount) || 0)}</td>
                  <td className="p-3">{payment.gateway ?? "-"}</td>
                  <td className="p-3 text-muted-foreground">{payment.transactionId ?? "-"}</td>
                  <td className="p-3 text-muted-foreground">{payment.createdAt ? new Date(payment.createdAt).toLocaleDateString() : "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
