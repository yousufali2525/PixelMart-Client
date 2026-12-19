"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Loader2, Receipt, RefreshCw, ShoppingBag } from "lucide-react";
import { SellerPageHeader } from "@/components/seller/SellerPageHeader";
import {
  SellerEmptyState,
  SellerErrorState,
  SellerLoadingState,
} from "@/components/seller/SellerStates";
import { Pagination } from "@/components/shared/Pagination";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { api, endpoints } from "@/lib/api";
import { pageRange, readPagination, type PaginationMeta } from "@/lib/pagination";
import type { ApiResponse } from "@/types";

type SaleRow = {
  orderId?: string;
  purchasedAt?: string;
  productId?: string;
  productName?: string;
  quantity?: number;
  grossSale?: number;
  commission?: number;
  netEarning?: number;
};

type SalesPayload = {
  sales?: SaleRow[];
  pagination?: unknown;
};

const fallbackMeta: PaginationMeta = {
  total: 0,
  page: 1,
  limit: 10,
  totalPages: 1,
};

const CURRENCY = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

const DATE_FORMAT = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
});

function currency(value: unknown): string {
  const parsed = Number(value);
  return CURRENCY.format(Number.isFinite(parsed) ? parsed : 0);
}

function count(value: unknown): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function formatDate(value?: string): string {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : DATE_FORMAT.format(date);
}

export default function SellerSales() {
  const [sales, setSales] = useState<SaleRow[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>(fallbackMeta);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadedOnce, setLoadedOnce] = useState(false);
  const [error, setError] = useState("");
  const loadInFlightRef = useRef(false);

  const load = useCallback(async (targetPage: number) => {
    if (loadInFlightRef.current) return;
    loadInFlightRef.current = true;
    setLoading(true);
    setError("");
    try {
      const response = await api.get<ApiResponse<SalesPayload>>(
        `${endpoints.seller.sales}?page=${targetPage}&limit=10`
      );
      const data = response.data;
      setSales(Array.isArray(data?.sales) ? data.sales : []);
      setMeta({ ...readPagination(data), page: targetPage });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load your sales.");
      setSales([]);
      setMeta({ ...fallbackMeta, page: targetPage });
    } finally {
      loadInFlightRef.current = false;
      setLoading(false);
      setLoadedOnce(true);
    }
  }, []);

  useEffect(() => {
    void load(page);
  }, [load, page]);

  function changePage(nextPage: number) {
    if (loading || nextPage === page) return;
    setPage(nextPage);
  }

  const initialLoading = loading && !loadedOnce;

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6">
      <SellerPageHeader
        title="Sales"
        subtitle="Paid orders that include your products, with gross sales, commission, and net earnings."
        action={
          <Button
            variant="outline"
            onClick={() => void load(page)}
            disabled={loading}
          >
            {loading ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <RefreshCw className="size-4" aria-hidden="true" />
            )}
            {loading ? "Refreshing..." : "Refresh"}
          </Button>
        }
      />

      {initialLoading ? (
        <SellerLoadingState label="Loading your sales..." rows={5} />
      ) : error && !loadedOnce ? (
        <SellerErrorState
          title="Unable to load your sales"
          message={error}
          onRetry={() => void load(page)}
          retrying={loading}
        />
      ) : (
        <div className="space-y-4">
          {error ? (
            <div
              role="alert"
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive"
            >
              <span>{error}</span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => void load(page)}
                disabled={loading}
              >
                {loading ? (
                  <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <RefreshCw className="size-3.5" aria-hidden="true" />
                )}
                {loading ? "Retrying..." : "Retry"}
              </Button>
            </div>
          ) : null}

          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-muted-foreground">
              {pageRange(meta)} · {meta.limit} per page
            </p>
            {loading ? (
              <span className="inline-flex items-center gap-2 text-xs text-muted-foreground">
                <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                Updating...
              </span>
            ) : null}
          </div>

          {sales.length === 0 && !error ? (
            <SellerEmptyState
              icon={<ShoppingBag className="size-6" aria-hidden="true" />}
              title="No sales yet"
              description="When a buyer purchases one of your approved products, the sale will appear here with its commission breakdown."
              action={
                <Button
                  variant="outline"
                  render={<Link href="/dashboard/seller/products" />}
                >
                  View my products
                </Button>
              }
            />
          ) : (
            <Card className="rounded-2xl py-0">
              <CardContent className="p-0">
                <Table>
                  <TableHeader className="bg-muted/40 [&_th]:text-xs [&_th]:font-semibold [&_th]:uppercase [&_th]:tracking-wide [&_th]:text-muted-foreground">
                    <TableRow>
                      <TableHead className="px-4">Order ID</TableHead>
                      <TableHead className="px-4">Product</TableHead>
                      <TableHead className="px-4">Purchase Date</TableHead>
                      <TableHead className="px-4 text-right">Quantity</TableHead>
                      <TableHead className="px-4 text-right">Gross Sale</TableHead>
                      <TableHead className="px-4 text-right">Commission</TableHead>
                      <TableHead className="px-4 text-right">Net Earnings</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {sales.map((sale, index) => (
                      <TableRow
                        key={`${sale.orderId ?? "order"}-${sale.productId ?? index}-${index}`}
                        className="hover:bg-muted/30"
                      >
                        <TableCell className="px-4 py-3">
                          <span className="inline-flex items-center gap-1.5 font-mono text-xs text-muted-foreground">
                            <Receipt className="size-3.5 shrink-0" aria-hidden="true" />
                            {sale.orderId || "—"}
                          </span>
                        </TableCell>
                        <TableCell className="max-w-72 px-4 py-3">
                          <p
                            className="truncate font-medium text-foreground"
                            title={sale.productName || undefined}
                          >
                            {sale.productName?.trim() || "Untitled product"}
                          </p>
                        </TableCell>
                        <TableCell className="px-4 py-3 text-muted-foreground">
                          {formatDate(sale.purchasedAt)}
                        </TableCell>
                        <TableCell className="px-4 py-3 text-right text-muted-foreground">
                          {count(sale.quantity)}
                        </TableCell>
                        <TableCell className="px-4 py-3 text-right font-medium text-foreground">
                          {currency(sale.grossSale)}
                        </TableCell>
                        <TableCell className="px-4 py-3 text-right text-muted-foreground">
                          {currency(sale.commission)}
                        </TableCell>
                        <TableCell className="px-4 py-3 text-right font-semibold text-green-700">
                          {currency(sale.netEarning)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}

          <Pagination
            currentPage={meta.page}
            totalPages={meta.totalPages}
            onPageChange={changePage}
            className={loading ? "pointer-events-none opacity-60" : undefined}
          />
        </div>
      )}
    </div>
  );
}
