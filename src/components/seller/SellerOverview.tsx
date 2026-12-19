"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  DollarSign,
  Loader2,
  Package,
  Plus,
  RefreshCw,
  ShoppingBag,
  Star,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { DashboardChart } from "@/components/dashboard/DashboardChart";
import { SellerPageHeader } from "@/components/seller/SellerPageHeader";
import { SellerStatCard } from "@/components/seller/SellerStatCard";
import {
  SellerEmptyState,
  SellerErrorState,
  SellerLoadingState,
} from "@/components/seller/SellerStates";
import { SafeImage } from "@/components/shared/SafeImage";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { api, endpoints } from "@/lib/api";
import type { ApiResponse } from "@/types";

type ChartRow = {
  label?: string;
  year?: number;
  month?: number;
  sales?: number;
  earnings?: number;
};

type BestSellingProduct = {
  id?: string;
  name?: string;
  thumbnail?: string;
  totalSales?: number;
  rating?: number;
  price?: number;
};

type SellerOverviewPayload = {
  totalProducts?: number;
  approvedProducts?: number;
  pendingProducts?: number;
  rejectedProducts?: number;
  archivedProducts?: number;
  totalSales?: number;
  grossSales?: number;
  estimatedEarnings?: number;
  averageRating?: number;
  charts?: ChartRow[];
  bestSelling?: BestSellingProduct[];
};

type SellerOverviewData = {
  totalProducts: number;
  approvedProducts: number;
  pendingProducts: number;
  rejectedProducts: number;
  archivedProducts: number;
  totalSales: number;
  grossSales: number;
  estimatedEarnings: number;
  averageRating: number;
  charts: ChartRow[];
  bestSelling: BestSellingProduct[];
};

const CURRENCY = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

function currency(value: number): string {
  return CURRENCY.format(Number.isFinite(value) ? value : 0);
}

function count(value: unknown): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function normalize(payload: SellerOverviewPayload | undefined): SellerOverviewData {
  return {
    totalProducts: count(payload?.totalProducts),
    approvedProducts: count(payload?.approvedProducts),
    pendingProducts: count(payload?.pendingProducts),
    rejectedProducts: count(payload?.rejectedProducts),
    archivedProducts: count(payload?.archivedProducts),
    totalSales: count(payload?.totalSales),
    grossSales: count(payload?.grossSales),
    estimatedEarnings: count(payload?.estimatedEarnings),
    averageRating: count(payload?.averageRating),
    charts: Array.isArray(payload?.charts) ? payload.charts : [],
    bestSelling: Array.isArray(payload?.bestSelling) ? payload.bestSelling : [],
  };
}

export default function SellerOverview() {
  const [data, setData] = useState<SellerOverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const loadInFlightRef = useRef(false);

  const load = useCallback(async () => {
    if (loadInFlightRef.current) return;
    loadInFlightRef.current = true;
    setLoading(true);
    setError("");
    try {
      const response = await api.get<ApiResponse<SellerOverviewPayload>>(
        endpoints.seller.stats
      );
      setData(normalize(response.data));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load your dashboard overview."
      );
    } finally {
      loadInFlightRef.current = false;
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const initialLoading = loading && !data;
  const overview = data;

  const monthlySalesRows = (overview?.charts ?? []).map((row, index) => ({
    label: row.label || `Month ${index + 1}`,
    sales: count(row.sales),
  }));
  const monthlyEarningsRows = (overview?.charts ?? []).map((row, index) => ({
    label: row.label || `Month ${index + 1}`,
    earnings: count(row.earnings),
  }));
  const hasChartActivity = monthlySalesRows.some((row) => row.sales > 0) ||
    monthlyEarningsRows.some((row) => row.earnings > 0);

  const averageRating = overview?.averageRating ?? 0;
  const bestSelling = overview?.bestSelling ?? [];

  return (
    <div className="mx-auto w-full max-w-7xl space-y-8">
      <SellerPageHeader
        title="Seller Overview"
        subtitle="Track your product performance, sales, and earnings at a glance."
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

      {error && !overview ? (
        <SellerErrorState
          title="Unable to load your overview"
          message={error}
          onRetry={() => void load()}
          retrying={loading}
        />
      ) : (
        <>
          {error && overview ? (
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

          <section aria-label="Key seller metrics" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {initialLoading || !overview ? (
              Array.from({ length: 6 }).map((_, index) => (
                <SellerStatCard
                  key={index}
                  label="Loading"
                  value=""
                  icon={Package}
                  loading
                />
              ))
            ) : (
              <>
                <SellerStatCard
                  label="Total Products"
                  value={overview.totalProducts}
                  hint={`${overview.pendingProducts} pending · ${overview.rejectedProducts} rejected · ${overview.archivedProducts} archived`}
                  icon={Package}
                />
                <SellerStatCard
                  label="Approved Products"
                  value={overview.approvedProducts}
                  hint="Live in the marketplace"
                  icon={CheckCircle2}
                />
                <SellerStatCard
                  label="Total Sales"
                  value={overview.totalSales}
                  hint="Units sold across paid orders"
                  icon={ShoppingBag}
                />
                <SellerStatCard
                  label="Gross Sales"
                  value={currency(overview.grossSales)}
                  hint="Paid order value before commission"
                  icon={DollarSign}
                />
                <SellerStatCard
                  label="Estimated Earnings"
                  value={currency(overview.estimatedEarnings)}
                  hint="Your share after 10% commission"
                  icon={Wallet}
                />
                <SellerStatCard
                  label="Average Rating"
                  value={averageRating > 0 ? `${averageRating.toFixed(1)} / 5` : "—"}
                  hint={averageRating > 0 ? "Across your rated products" : "No ratings yet"}
                  icon={Star}
                />
              </>
            )}
          </section>

          {initialLoading ? (
            <SellerLoadingState label="Loading charts and top products..." rows={4} />
          ) : overview ? (
            <>
              <section className="space-y-4" aria-labelledby="seller-charts-heading">
                <div>
                  <h2
                    id="seller-charts-heading"
                    className="section-heading"
                  >
                    Monthly Sales &amp; Earnings
                  </h2>
                  <p className="mt-1.5 text-sm leading-6 text-muted-foreground">
                    Paid-order activity over the last 6 months.
                  </p>
                </div>
                {hasChartActivity ? (
                  <DashboardChart
                    data={{
                      monthlySales: monthlySalesRows,
                      monthlyEarnings: monthlyEarningsRows,
                    }}
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border bg-card/60 px-4 py-12 text-center sm:px-6">
                    <div className="flex size-11 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/15">
                      <TrendingUp className="size-5" aria-hidden="true" />
                    </div>
                    <div className="space-y-1">
                      <h3 className="font-heading text-sm font-semibold text-foreground">
                        No sales activity yet
                      </h3>
                      <p className="max-w-sm text-sm leading-6 text-muted-foreground">
                        Once buyers purchase your approved products, monthly sales and
                        earnings will appear here.
                      </p>
                    </div>
                  </div>
                )}
              </section>

              <section aria-labelledby="best-selling-heading">
                <Card className="rounded-2xl py-0">
                  <CardHeader className="border-b border-border px-5 py-4 sm:px-6 sm:py-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0 space-y-1">
                        <CardTitle id="best-selling-heading" className="font-heading text-lg font-semibold">
                          Best-Selling Products
                        </CardTitle>
                        <p className="text-sm leading-6 text-muted-foreground">
                          Your top approved products ranked by units sold.
                        </p>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-10"
                        render={<Link href="/dashboard/seller/products" />}
                      >
                        View all products
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="p-0">
                    {bestSelling.length === 0 ? (
                      <div className="p-5 sm:p-6">
                        <SellerEmptyState
                          icon={<ShoppingBag className="size-6" aria-hidden="true" />}
                          title="No approved products yet"
                          description="Once your products are approved, your best sellers will show up here."
                          action={
                            <Button render={<Link href="/dashboard/seller/products/add" />}>
                              <Plus className="size-4" aria-hidden="true" />
                              Add Product
                            </Button>
                          }
                          className="border-0 bg-transparent py-6"
                        />
                      </div>
                    ) : (
                      <ul className="divide-y divide-border">
                        {bestSelling.map((product, index) => {
                          const id = String(product.id ?? "");
                          const name = product.name?.trim() || "Untitled product";
                          const sales = count(product.totalSales);
                          const rating = count(product.rating);
                          const price = count(product.price);
                          return (
                            <li
                              key={id || `best-${index}`}
                              className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6"
                            >
                              <div className="flex min-w-0 items-center gap-3">
                                <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-semibold text-muted-foreground">
                                  {index + 1}
                                </span>
                                <div className="size-11 shrink-0 overflow-hidden rounded-lg border border-border bg-muted">
                                  <SafeImage
                                    src={product.thumbnail}
                                    alt={`${name} thumbnail`}
                                    className="h-full w-full object-cover"
                                  />
                                </div>
                                <div className="min-w-0">
                                  <p className="truncate font-medium text-foreground" title={name}>
                                    {id ? (
                                      <Link
                                        href={`/products/${encodeURIComponent(id)}`}
                                        className="rounded transition-colors hover:text-primary hover:underline focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                                      >
                                        {name}
                                      </Link>
                                    ) : (
                                      name
                                    )}
                                  </p>
                                  <p className="text-xs text-muted-foreground">
                                    {sales} {sales === 1 ? "sale" : "sales"}
                                    {rating > 0 ? ` · ★ ${rating.toFixed(1)}` : ""}
                                  </p>
                                </div>
                              </div>
                              <p className="pl-10 text-sm font-semibold text-foreground sm:pl-0">
                                {currency(price)}
                              </p>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </CardContent>
                </Card>
              </section>
            </>
          ) : null}
        </>
      )}
    </div>
  );
}
