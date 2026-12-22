"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Pagination } from "@/components/shared/Pagination";
import { api, endpoints } from "@/lib/api";
import { pageRange, readPagination, type PaginationMeta } from "@/lib/pagination";

type PaymentRecord = {
  orderMongoId?: string;
  orderId?: string;
  transactionId?: string;
  buyerName?: string;
  buyerEmail?: string;
  gateway?: string;
  amount?: number;
  currency?: string;
  status?: string;
  gatewayStatus?: string;
  validatedAt?: string | null;
  createdAt?: string;
};

type PaymentStatus = "" | "pending" | "paid" | "failed" | "cancelled";

const PAGE_LIMIT = 10;

const defaultMeta: PaginationMeta = {
  total: 0,
  page: 1,
  limit: PAGE_LIMIT,
  totalPages: 1,
};

function readPaymentsResponse(response: unknown): {
  payments: PaymentRecord[];
  pagination: PaginationMeta;
  statusCounts: Record<string, number>;
} {
  const root =
    response && typeof response === "object"
      ? (response as Record<string, unknown>)
      : {};
  const data =
    root.data && typeof root.data === "object"
      ? (root.data as Record<string, unknown>)
      : root;
  const payments = Array.isArray(data.payments)
    ? (data.payments as PaymentRecord[])
    : [];
  const statusCounts =
    data.statusCounts && typeof data.statusCounts === "object"
      ? (data.statusCounts as Record<string, number>)
      : {};
  return {
    payments,
    pagination: readPagination(data),
    statusCounts,
  };
}

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>(defaultMeta);
  const [statusCounts, setStatusCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<PaymentStatus>("");
  const [page, setPage] = useState(1);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams();
      params.set("page", String(page));
      params.set("limit", String(PAGE_LIMIT));
      if (search) params.set("search", search);
      if (status) params.set("status", status);

      const response = await api.get(
        `${endpoints.orders.adminPayments}?${params.toString()}`
      );
      const parsed = readPaymentsResponse(response);
      setPayments(parsed.payments);
      setMeta(parsed.pagination);
      setStatusCounts(parsed.statusCounts);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load payments");
      setPayments([]);
      setMeta(defaultMeta);
      setStatusCounts({});
    } finally {
      setLoading(false);
    }
  }, [page, search, status]);

  useEffect(() => {
    void load();
  }, [load]);

  const applySearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  };

  const changeStatus = (value: PaymentStatus) => {
    setStatus(value);
    setPage(1);
  };

  const clearFilters = () => {
    setSearchInput("");
    setSearch("");
    setStatus("");
    setPage(1);
  };

  const hasFilters = Boolean(search || status);
  const totalForStatus = (key: string) => statusCounts[key] ?? 0;

  return (
    <main className="mx-auto min-h-screen max-w-6xl px-4 py-10">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-3xl font-bold">Payments</h1>
          <p className="mt-2 text-muted-foreground">Payment status for all marketplace orders.</p>
        </div>
        <Button variant="outline" onClick={() => void load()} disabled={loading}>
          {loading ? (
            <span className="mr-2 size-4 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden="true" />
          ) : (
            <RefreshCw className="mr-2 size-4" />
          )}
          {loading ? "Loading..." : "Refresh"}
        </Button>
      </div>

      <form
        onSubmit={applySearch}
        className="mb-6 grid gap-3 rounded-xl border bg-muted/20 p-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        <Input
          name="search"
          value={searchInput}
          onChange={(event) => setSearchInput(event.target.value)}
          placeholder="Search by transaction ID"
          aria-label="Search by transaction ID"
        />
        <select
          name="status"
          value={status}
          onChange={(event) => changeStatus(event.target.value as PaymentStatus)}
          className="h-10 rounded-lg border bg-background px-3 text-sm"
          aria-label="Filter by payment status"
        >
          <option value="">All statuses</option>
          <option value="pending">Pending ({totalForStatus("pending")})</option>
          <option value="paid">Paid ({totalForStatus("paid")})</option>
          <option value="failed">Failed ({totalForStatus("failed")})</option>
          <option value="cancelled">Cancelled ({totalForStatus("cancelled")})</option>
        </select>
        <Button type="submit" disabled={loading}>
          {loading ? "Applying..." : "Search"}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={clearFilters}
          disabled={loading || !hasFilters}
        >
          Reset
        </Button>
      </form>

      {error && <p className="mb-4 text-sm text-destructive" role="alert">{error}</p>}
      {!loading && (
        <p className="mb-4 text-sm text-muted-foreground">
          {pageRange(meta)} · {meta.limit} per page
        </p>
      )}
      {loading ? (
        <p className="text-muted-foreground">Loading payments...</p>
      ) : payments.length === 0 ? (
        <Card><CardContent className="p-10 text-center text-muted-foreground">No payments found.</CardContent></Card>
      ) : (
        <div className="overflow-x-auto rounded-xl border">
          <table className="w-full min-w-[960px] text-left text-sm">
            <thead className="bg-muted/50 text-xs uppercase text-muted-foreground">
              <tr>
                <th className="p-3">Order</th>
                <th className="p-3">Buyer Name</th>
                <th className="p-3">Buyer Email</th>
                <th className="p-3">Status</th>
                <th className="p-3">Amount</th>
                <th className="p-3">Gateway</th>
                <th className="p-3">Transaction ID</th>
                <th className="p-3">Validation Date</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((payment, index) => {
                const id = String(payment.orderMongoId ?? payment.orderId ?? index);
                const amount = Number(payment.amount ?? 0);
                const currency =
                  typeof payment.currency === "string" && payment.currency.trim()
                    ? payment.currency.toUpperCase()
                    : "USD";
                return (
                  <tr key={id} className="border-t">
                    <td className="p-3 font-medium">{String(payment.orderId ?? payment.orderMongoId ?? "-")}</td>
                    <td className="p-3">{String(payment.buyerName ?? "-")}</td>
                    <td className="p-3 text-muted-foreground">{String(payment.buyerEmail ?? "-")}</td>
                    <td className="p-3 capitalize">{String(payment.status ?? "pending")}</td>
                    <td className="p-3">
                      {new Intl.NumberFormat("en-US", { style: "currency", currency }).format(
                        Number.isFinite(amount) ? amount : 0
                      )}
                    </td>
                    <td className="p-3">{String(payment.gateway ?? "-")}</td>
                    <td className="p-3 text-muted-foreground">{payment.transactionId || "-"}</td>
                    <td className="p-3 text-muted-foreground">
                      {payment.validatedAt
                        ? new Date(String(payment.validatedAt)).toLocaleDateString()
                        : "-"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {!loading && payments.length > 0 && (
        <Pagination
          currentPage={meta.page}
          totalPages={meta.totalPages}
          onPageChange={setPage}
          className="mt-6"
        />
      )}
    </main>
  );
}
