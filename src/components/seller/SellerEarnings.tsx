"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  DollarSign,
  Loader2,
  Percent,
  RefreshCw,
  ShoppingBag,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { SellerPageHeader } from "@/components/seller/SellerPageHeader";
import { SellerStatCard } from "@/components/seller/SellerStatCard";
import {
  SellerEmptyState,
  SellerErrorState,
  SellerLoadingState,
} from "@/components/seller/SellerStates";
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
import type { ApiResponse } from "@/types";

type EarningsHistoryRow = {
  year?: number;
  month?: number;
  grossSales?: number;
  commission?: number;
  netEarnings?: number;
  itemsSold?: number;
};

type EarningsPayload = {
  grossSales?: number;
  commission?: number;
  netEarnings?: number;
  itemsSold?: number;
  commissionRate?: number;
  history?: EarningsHistoryRow[];
};

type EarningsData = {
  grossSales: number;
  commission: number;
  netEarnings: number;
  itemsSold: number;
  commissionRate: number;
  history: EarningsHistoryRow[];
};

const CURRENCY = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

function currency(value: unknown): string {
  const parsed = Number(value);
  return CURRENCY.format(Number.isFinite(parsed) ? parsed : 0);
}

function count(value: unknown): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function monthLabel(year?: number, month?: number): string {
  const monthIndex = count(month) - 1;
  const monthName =
    monthIndex >= 0 && monthIndex < MONTHS.length ? MONTHS[monthIndex] : undefined;
  const yearValue = count(year);
  if (monthName && yearValue) return `${monthName} ${yearValue}`;
  if (monthName) return monthName;
  if (yearValue) return String(yearValue);
  return "—";
}

function normalize(payload: EarningsPayload | undefined): EarningsData {
  const rate = count(payload?.commissionRate);
  return {
    grossSales: count(payload?.grossSales),
    commission: count(payload?.commission),
    netEarnings: count(payload?.netEarnings),
    itemsSold: count(payload?.itemsSold),
    commissionRate: rate > 0 && rate <= 1 ? rate : 0.1,
    history: Array.isArray(payload?.history) ? payload.history : [],
  };
}

export default function SellerEarnings() {
  const [data, setData] = useState<EarningsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const loadInFlightRef = useRef(false);

  const load = useCallback(async () => {
    if (loadInFlightRef.current) return;
    loadInFlightRef.current = true;
    setLoading(true);
    setError("");
    try {
      const response = await api.get<ApiResponse<EarningsPayload>>(
        endpoints.seller.earnings
      );
      setData(normalize(response.data));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load your earnings.");
    } finally {
      loadInFlightRef.current = false;
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const initialLoading = loading && !data;
  const commissionPercent = Math.round((data?.commissionRate ?? 0.1) * 100);
  const history = data?.history ?? [];

  return (
    <div className="mx-auto w-full max-w-7xl space-y-8">
      <SellerPageHeader
        title="Earnings"
        subtitle="See your gross sales, platform commission, and net earnings from paid orders."
        action={
          <Button variant="outline" onClick={() => void load()} disabled={loading}>
            {loading ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <RefreshCw className="size-4" aria-hidden="true" />
            )}
            {loading ? "Refreshing..." : "Refresh"}
          </Button>
        }
      />

      {error && !data ? (
        <SellerErrorState
          title="Unable to load your earnings"
          message={error}
          onRetry={() => void load()}
          retrying={loading}
        />
      ) : (
        <>
          {error && data ? (
            <div
              role="alert"
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive"
            >
              <span>{error}</span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => void load()}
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

          <section
            aria-label="Earnings summary"
            className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
          >
            {initialLoading || !data ? (
              Array.from({ length: 4 }).map((_, index) => (
                <SellerStatCard
                  key={index}
                  label="Loading"
                  value=""
                  icon={DollarSign}
                  loading
                />
              ))
            ) : (
              <>
                <SellerStatCard
                  label="Gross Sales"
                  value={currency(data.grossSales)}
                  hint="Total paid order value"
                  icon={DollarSign}
                />
                <SellerStatCard
                  label="Platform Commission"
                  value={`-${currency(data.commission)}`}
                  hint={`${commissionPercent}% of gross sales`}
                  icon={Percent}
                />
                <SellerStatCard
                  label="Net Earnings"
                  value={currency(data.netEarnings)}
                  hint={`After ${commissionPercent}% commission`}
                  icon={Wallet}
                />
                <SellerStatCard
                  label="Items Sold"
                  value={data.itemsSold}
                  hint="Units across paid orders"
                  icon={ShoppingBag}
                />
              </>
            )}
          </section>

          <section aria-labelledby="earnings-history-heading" className="space-y-4">
            <div>
              <h2
                id="earnings-history-heading"
                className="section-heading"
              >
                Monthly Earnings History
              </h2>
              <p className="mt-1.5 text-sm leading-6 text-muted-foreground">
                A month-by-month breakdown of paid orders, most recent first.
              </p>
            </div>

            {initialLoading ? (
              <SellerLoadingState label="Loading earnings history..." rows={4} />
            ) : history.length === 0 && !error ? (
              <SellerEmptyState
                icon={<TrendingUp className="size-6" aria-hidden="true" />}
                title="No earnings history yet"
                description="Completed paid orders will be broken down by month here once you make your first sale."
              />
            ) : history.length > 0 ? (
              <Card className="rounded-2xl py-0">
                <CardContent className="p-0">
                  <Table>
                    <TableHeader className="bg-muted/40 [&_th]:text-xs [&_th]:font-semibold [&_th]:uppercase [&_th]:tracking-wide [&_th]:text-muted-foreground">
                      <TableRow>
                        <TableHead className="px-4">Month</TableHead>
                        <TableHead className="px-4 text-right">Items Sold</TableHead>
                        <TableHead className="px-4 text-right">Gross Sales</TableHead>
                        <TableHead className="px-4 text-right">Commission</TableHead>
                        <TableHead className="px-4 text-right">Net Earnings</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {history.map((row, index) => (
                        <TableRow
                          key={`${row.year ?? "year"}-${row.month ?? index}-${index}`}
                          className="hover:bg-muted/30"
                        >
                          <TableCell className="px-4 py-3 font-medium text-foreground">
                            {monthLabel(row.year, row.month)}
                          </TableCell>
                          <TableCell className="px-4 py-3 text-right text-muted-foreground">
                            {count(row.itemsSold)}
                          </TableCell>
                          <TableCell className="px-4 py-3 text-right font-medium text-foreground">
                            {currency(row.grossSales)}
                          </TableCell>
                          <TableCell className="px-4 py-3 text-right text-muted-foreground">
                            {currency(row.commission)}
                          </TableCell>
                          <TableCell className="px-4 py-3 text-right font-semibold text-green-700">
                            {currency(row.netEarnings)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            ) : null}
          </section>
        </>
      )}
    </div>
  );
}
