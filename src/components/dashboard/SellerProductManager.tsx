"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import {
  Eye,
  Loader2,
  PackageOpen,
  Plus,
  RefreshCw,
  Search,
  Star,
} from "lucide-react";
import { toast } from "sonner";
import { SellerEmptyState, SellerErrorState, SellerLoadingState } from "@/components/seller/SellerStates";
import { SellerPageHeader } from "@/components/seller/SellerPageHeader";
import { SellerStatusBadge } from "@/components/seller/SellerStatusBadge";
import { Pagination } from "@/components/shared/Pagination";
import { SafeImage } from "@/components/shared/SafeImage";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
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

type SellerProduct = {
  id?: string;
  _id?: string;
  name?: string;
  categoryId?: string;
  categoryName?: string;
  shortDescription?: string;
  description?: string;
  thumbnail?: string;
  previewImages?: string[];
  fileType?: string;
  fileSize?: number;
  price?: number;
  discountPrice?: number | null;
  tags?: string[];
  status?: string;
  rejectionReason?: string;
  totalSales?: number;
  rating?: number;
  reviewCount?: number;
  createdAt?: string;
};

type ProductsPayload =
  | { products?: SellerProduct[]; pagination?: unknown }
  | SellerProduct[];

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

const selectClassName =
  "h-10 w-full min-w-0 rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50";

function productId(product: SellerProduct): string {
  return String(product.id ?? product._id ?? "");
}

function formatCurrency(value: number): string {
  return CURRENCY.format(Number.isFinite(value) ? value : 0);
}

function formatDate(value?: string): string {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : DATE_FORMAT.format(date);
}

function readProducts(response: ApiResponse<ProductsPayload>): {
  items: SellerProduct[];
  meta: PaginationMeta;
} {
  const payload = response.data;
  const items = Array.isArray(payload)
    ? payload
    : Array.isArray(payload?.products)
      ? payload.products
      : [];
  return { items, meta: readPagination(payload) };
}

export default function SellerProductManager() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const query = searchParams.toString();

  const [items, setItems] = useState<SellerProduct[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>(fallbackMeta);
  const [loading, setLoading] = useState(true);
  const [loadedOnce, setLoadedOnce] = useState(false);
  const [error, setError] = useState("");

  const [archiveTarget, setArchiveTarget] = useState<SellerProduct | null>(null);
  const [archivingId, setArchivingId] = useState<string | null>(null);

  const [detailId, setDetailId] = useState<string | null>(null);
  const [detail, setDetail] = useState<SellerProduct | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState("");

  const loadInFlightRef = useRef(false);
  const archiveInFlightRef = useRef(false);
  const detailRequestRef = useRef(0);

  const load = useCallback(async () => {
    if (loadInFlightRef.current) return;
    loadInFlightRef.current = true;
    setLoading(true);
    setError("");

    try {
      const response = await api.get<ApiResponse<ProductsPayload>>(
        `${endpoints.products.mine}${query ? `?${query}` : ""}`
      );
      const parsed = readProducts(response);
      setItems(parsed.items);
      setMeta(parsed.meta);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load your products.");
      setItems([]);
      setMeta(fallbackMeta);
    } finally {
      loadInFlightRef.current = false;
      setLoading(false);
      setLoadedOnce(true);
    }
  }, [query]);

  useEffect(() => {
    void load();
  }, [load]);

  const searchValue = searchParams.get("search") ?? "";
  const statusValue = searchParams.get("status") ?? "";
  const hasFilters = Boolean(searchValue || statusValue);

  useEffect(() => {
    if (loading || error || meta.page <= meta.totalPages) return;
    const next = new URLSearchParams(query);
    if (meta.totalPages <= 1) next.delete("page");
    else next.set("page", String(meta.totalPages));
    router.replace(`${pathname}${next.toString() ? `?${next.toString()}` : ""}`);
  }, [loading, error, meta.page, meta.totalPages, query, pathname, router]);

  function navigate(next: URLSearchParams) {
    const page = Number(next.get("page"));
    if (!Number.isFinite(page) || page <= 1) next.delete("page");
    const search = next.toString();
    router.push(`${pathname}${search ? `?${search}` : ""}`);
  }

  function applyFilters(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading) return;
    const formData = new FormData(event.currentTarget);
    const next = new URLSearchParams(query);
    for (const key of ["search", "status"]) {
      const value = String(formData.get(key) ?? "").trim();
      if (value) next.set(key, value);
      else next.delete(key);
    }
    next.delete("page");
    navigate(next);
  }

  function clearFilters() {
    if (loading) return;
    navigate(new URLSearchParams());
  }

  function changePage(page: number) {
    if (loading || page === meta.page) return;
    const next = new URLSearchParams(query);
    if (page <= 1) next.delete("page");
    else next.set("page", String(page));
    navigate(next);
  }

  const loadDetail = useCallback(async (id: string) => {
    const requestId = ++detailRequestRef.current;
    setDetailLoading(true);
    setDetailError("");
    try {
      const response = await api.get<ApiResponse<SellerProduct>>(
        endpoints.products.detailForSeller(id)
      );
      if (requestId !== detailRequestRef.current) return;
      setDetail(response.data ?? null);
      if (!response.data) setDetailError("Product details are unavailable.");
    } catch (err) {
      if (requestId !== detailRequestRef.current) return;
      setDetailError(err instanceof Error ? err.message : "Unable to load product details.");
    } finally {
      if (requestId === detailRequestRef.current) setDetailLoading(false);
    }
  }, []);

  function openDetails(product: SellerProduct) {
    const id = productId(product);
    if (!id) return;
    setDetailId(id);
    setDetail(product);
    void loadDetail(id);
  }

  function closeDetails() {
    detailRequestRef.current += 1;
    setDetailId(null);
    setDetail(null);
    setDetailError("");
    setDetailLoading(false);
  }

  async function confirmArchive() {
    if (!archiveTarget || archiveInFlightRef.current) return;
    const id = productId(archiveTarget);
    if (!id) return;

    archiveInFlightRef.current = true;
    setArchivingId(id);
    try {
      await api.delete(endpoints.products.remove(id));
      toast.success("Product archived successfully");
      setArchiveTarget(null);
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Unable to archive product.");
    } finally {
      archiveInFlightRef.current = false;
      setArchivingId(null);
    }
  }

  const archiveName = archiveTarget?.name || "this product";
  const detailTags = Array.isArray(detail?.tags) ? detail.tags : [];
  const detailPreviews = Array.isArray(detail?.previewImages)
    ? detail.previewImages.slice(0, 5)
    : [];
  const detailPrice = Number(detail?.price ?? 0);
  const detailDiscount =
    detail?.discountPrice !== null &&
    detail?.discountPrice !== undefined &&
    Number(detail.discountPrice) > 0
      ? Number(detail.discountPrice)
      : null;

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6">
      <SellerPageHeader
        title="My Products"
        subtitle="Manage your digital product listings, track sales and update items that need changes."
        action={
          <>
            <Button
              variant="outline"
              onClick={() => void load()}
              disabled={loading}
            >
              {loading ? (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              ) : (
                <RefreshCw className="size-4" aria-hidden="true" />
              )}
              {loading ? "Refreshing..." : "Refresh"}
            </Button>
            <Button render={<Link href="/dashboard/seller/products/add" />}>
              <Plus className="size-4" aria-hidden="true" />
              Add Product
            </Button>
          </>
        }
      />

      <Card className="rounded-2xl py-0">
        <CardContent className="p-4 sm:p-5">
          <form
            key={query}
            onSubmit={applyFilters}
            className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_200px_auto]"
          >
            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                name="search"
                type="search"
                defaultValue={searchValue}
                placeholder="Search your products"
                aria-label="Search your products"
                className="pl-9"
                disabled={loading}
              />
            </div>
            <select
              name="status"
              defaultValue={statusValue}
              aria-label="Filter by status"
              className={selectClassName}
              disabled={loading}
            >
              <option value="">All statuses</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
              <option value="archived">Archived</option>
            </select>
            <div className="flex gap-2">
              <Button type="submit" disabled={loading} className="flex-1 sm:flex-none">
                {loading ? (
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Search className="size-4" aria-hidden="true" />
                )}
                {loading ? "Applying..." : "Apply"}
              </Button>
              {hasFilters ? (
                <Button
                  type="button"
                  variant="ghost"
                  onClick={clearFilters}
                  disabled={loading}
                >
                  Clear
                </Button>
              ) : null}
            </div>
          </form>
        </CardContent>
      </Card>

      {loading && !loadedOnce ? (
        <SellerLoadingState label="Loading your products..." rows={5} />
      ) : error && !loading ? (
        <SellerErrorState
          title="Unable to load your products"
          message={error}
          onRetry={() => void load()}
          retrying={loading}
        />
      ) : (
        <div className="space-y-4">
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

          {items.length === 0 ? (
            <SellerEmptyState
              icon={<PackageOpen className="size-6" aria-hidden="true" />}
              title={hasFilters ? "No products match your filters" : "No products yet"}
              description={
                hasFilters
                  ? "Try a different search term or status filter to find your products."
                  : "Add your first digital product to start selling on PixelMart."
              }
              action={
                hasFilters ? (
                  <Button variant="outline" onClick={clearFilters} disabled={loading}>
                    Clear filters
                  </Button>
                ) : (
                  <Button render={<Link href="/dashboard/seller/products/add" />}>
                    <Plus className="size-4" aria-hidden="true" />
                    Add Product
                  </Button>
                )
              }
            />
          ) : (
            <Card className="rounded-2xl py-0">
              <CardContent className="p-0">
                <Table>
                  <TableHeader className="bg-muted/40 [&_th]:text-xs [&_th]:font-semibold [&_th]:uppercase [&_th]:tracking-wide [&_th]:text-muted-foreground">
                    <TableRow>
                      <TableHead className="px-3">Product Name</TableHead>
                      <TableHead className="px-3">Category</TableHead>
                      <TableHead className="px-3">Price</TableHead>
                      <TableHead className="px-3">Sales</TableHead>
                      <TableHead className="hidden px-3 2xl:table-cell">Rating</TableHead>
                      <TableHead className="px-3">Status</TableHead>
                      <TableHead className="hidden px-3 2xl:table-cell">Created Date</TableHead>
                      <TableHead className="px-3 text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {items.map((product, index) => {
                      const id = productId(product);
                      const rowKey = id || `product-${index}`;
                      const name = product.name?.trim() || "Untitled product";
                      const price = Number(product.price ?? 0);
                      const discount =
                        product.discountPrice !== null &&
                        product.discountPrice !== undefined &&
                        Number(product.discountPrice) > 0
                          ? Number(product.discountPrice)
                          : null;
                      const hasDiscount = discount !== null && discount < price;
                      const sales = Number(product.totalSales ?? 0);
                      const reviewCount = Number(product.reviewCount ?? 0);
                      const rating = Number(product.rating ?? 0);
                      const status = String(product.status ?? "pending").toLowerCase();
                      const isArchived = status === "archived";
                      const isArchiving = archivingId === id && Boolean(id);

                      return (
                        <TableRow key={rowKey} className="hover:bg-muted/30">
                          <TableCell className="max-w-56 px-3 py-2">
                            <div className="flex items-center gap-3">
                              <div className="size-11 shrink-0 overflow-hidden rounded-lg border border-border bg-muted">
                                <SafeImage
                                  src={product.thumbnail}
                                  alt={`${name} thumbnail`}
                                  className="h-full w-full object-cover"
                                />
                              </div>
                              <div className="min-w-0">
                                <p className="truncate font-medium text-foreground" title={name}>
                                  {name}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                  {product.fileType ? product.fileType.toUpperCase() : "Digital file"}
                                </p>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell className="px-3 py-2 text-muted-foreground">
                            {product.categoryName?.trim() || "Uncategorized"}
                          </TableCell>
                          <TableCell className="px-3 py-2">
                            {hasDiscount ? (
                              <div className="flex flex-col">
                                <span className="font-semibold text-foreground">
                                  {formatCurrency(discount)}
                                </span>
                                <span className="text-xs text-muted-foreground line-through">
                                  {formatCurrency(price)}
                                </span>
                              </div>
                            ) : (
                              <span className="font-semibold text-foreground">
                                {formatCurrency(price)}
                              </span>
                            )}
                          </TableCell>
                          <TableCell className="px-3 py-2 text-muted-foreground">
                            {sales}
                          </TableCell>
                          <TableCell className="hidden px-3 py-2 2xl:table-cell">
                            {reviewCount > 0 ? (
                              <span className="inline-flex items-center gap-1">
                                <Star
                                  className="size-3.5 fill-amber-400 text-amber-400"
                                  aria-hidden="true"
                                />
                                <span className="font-medium text-foreground">
                                  {rating.toFixed(1)}
                                </span>
                                <span className="text-xs text-muted-foreground">
                                  ({reviewCount})
                                </span>
                              </span>
                            ) : (
                              <span className="text-xs text-muted-foreground">No ratings</span>
                            )}
                          </TableCell>
                          <TableCell className="max-w-56 px-3 py-2 whitespace-normal">
                            <SellerStatusBadge status={status} />
                            {status === "rejected" && product.rejectionReason ? (
                              <p
                                className="mt-1 line-clamp-2 text-xs text-red-700"
                                title={product.rejectionReason}
                              >
                                {product.rejectionReason}
                              </p>
                            ) : null}
                          </TableCell>
                          <TableCell className="hidden px-3 py-2 text-muted-foreground 2xl:table-cell">
                            {formatDate(product.createdAt)}
                          </TableCell>
                          <TableCell className="px-3 py-2 text-right">
                            <div className="flex flex-nowrap items-center justify-end gap-1">
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-8 px-2 text-xs"
                                onClick={() => openDetails(product)}
                                disabled={!id}
                                aria-label={`View details for ${name}`}
                              >
                                <Eye className="size-3.5" aria-hidden="true" />
                                View
                              </Button>
                              {!isArchived && id ? (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="h-8 px-2 text-xs"
                                  render={
                                    <Link
                                      href={`/dashboard/seller/products/add?edit=${encodeURIComponent(id)}`}
                                      aria-label={`Update ${name}`}
                                    />
                                  }
                                >
                                  Update
                                </Button>
                              ) : null}
                              {!isArchived && id ? (
                                <Button
                                  variant="destructive"
                                  size="sm"
                                  className="h-8 px-2 text-xs"
                                  onClick={() => setArchiveTarget(product)}
                                  disabled={loading || Boolean(archivingId)}
                                  aria-label={`Archive ${name}`}
                                >
                                  {isArchiving ? (
                                    <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                                  ) : null}
                                  {isArchiving ? "Archiving..." : "Archive"}
                                </Button>
                              ) : null}
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}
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

      <Dialog
        open={Boolean(archiveTarget)}
        onOpenChange={(open) => {
          if (!open && !archivingId) setArchiveTarget(null);
        }}
      >
        <DialogContent className="rounded-2xl sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Archive product</DialogTitle>
            <DialogDescription>
              Are you sure you want to archive {archiveName}? It will be removed from your
              active listings but kept in your account history.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setArchiveTarget(null)}
              disabled={Boolean(archivingId)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={() => void confirmArchive()}
              disabled={Boolean(archivingId)}
            >
              {archivingId ? (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              ) : null}
              {archivingId ? "Archiving..." : "Archive product"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(detailId)}
        onOpenChange={(open) => {
          if (!open) closeDetails();
        }}
      >
        <DialogContent className="max-h-[85vh] overflow-y-auto rounded-2xl sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>{detail?.name?.trim() || "Product details"}</DialogTitle>
            <DialogDescription>
              A read-only summary of this product listing.
            </DialogDescription>
          </DialogHeader>

          {detailLoading && !detail?.description ? (
            <div className="flex items-center gap-2 rounded-xl border border-border bg-muted/30 px-4 py-6 text-sm text-muted-foreground">
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              Loading product details...
            </div>
          ) : detailError ? (
            <div
              role="alert"
              className="flex flex-col items-start gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm"
            >
              <p className="font-medium text-destructive">{detailError}</p>
              {detailId ? (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => void loadDetail(detailId)}
                  disabled={detailLoading}
                >
                  {detailLoading ? (
                    <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                  ) : null}
                  {detailLoading ? "Retrying..." : "Retry"}
                </Button>
              ) : null}
            </div>
          ) : detail ? (
            <div className="space-y-5">
              <div className="flex flex-col gap-4 sm:flex-row">
                <div className="aspect-[4/3] w-full shrink-0 overflow-hidden rounded-xl border border-border bg-muted sm:w-52">
                  <SafeImage
                    src={detail.thumbnail}
                    alt={`${detail.name?.trim() || "Product"} thumbnail`}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1 space-y-2">
                  <SellerStatusBadge status={detail.status} />
                  <p className="font-heading text-lg font-semibold text-foreground">
                    {detailPrice && detailDiscount && detailDiscount < detailPrice ? (
                      <>
                        {formatCurrency(detailDiscount)}{" "}
                        <span className="text-sm font-normal text-muted-foreground line-through">
                          {formatCurrency(detailPrice)}
                        </span>
                      </>
                    ) : (
                      formatCurrency(detailDiscount ?? detailPrice)
                    )}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {detail.categoryName?.trim() || "Uncategorized"}
                  </p>
                  {detail.status === "rejected" && detail.rejectionReason ? (
                    <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
                      Rejection reason: {detail.rejectionReason}
                    </p>
                  ) : null}
                  {detailLoading ? (
                    <p className="inline-flex items-center gap-2 text-xs text-muted-foreground">
                      <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                      Refreshing details...
                    </p>
                  ) : null}
                </div>
              </div>

              <dl className="grid gap-3 text-sm sm:grid-cols-3">
                <div className="rounded-xl border border-border bg-muted/20 p-3">
                  <dt className="text-xs text-muted-foreground">Total sales</dt>
                  <dd className="mt-1 font-semibold text-foreground">
                    {Number(detail.totalSales ?? 0)}
                  </dd>
                </div>
                <div className="rounded-xl border border-border bg-muted/20 p-3">
                  <dt className="text-xs text-muted-foreground">Rating</dt>
                  <dd className="mt-1 font-semibold text-foreground">
                    {Number(detail.reviewCount ?? 0) > 0
                      ? `${Number(detail.rating ?? 0).toFixed(1)} (${Number(detail.reviewCount ?? 0)})`
                      : "No ratings"}
                  </dd>
                </div>
                <div className="rounded-xl border border-border bg-muted/20 p-3">
                  <dt className="text-xs text-muted-foreground">Created</dt>
                  <dd className="mt-1 font-semibold text-foreground">
                    {formatDate(detail.createdAt)}
                  </dd>
                </div>
              </dl>

              {detail.shortDescription ? (
                <div className="space-y-1">
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Short description
                  </h3>
                  <p className="text-sm text-foreground">{detail.shortDescription}</p>
                </div>
              ) : null}

              {detail.description ? (
                <div className="space-y-1">
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Full description
                  </h3>
                  <p className="whitespace-pre-line text-sm text-muted-foreground">
                    {detail.description}
                  </p>
                </div>
              ) : null}

              {detailTags.length > 0 ? (
                <div className="space-y-2">
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Tags
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {detailTags.map((tag, index) => (
                      <span
                        key={`${tag}-${index}`}
                        className="rounded-full border border-border bg-muted/40 px-2.5 py-0.5 text-xs text-muted-foreground"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              ) : null}

              {detailPreviews.length > 0 ? (
                <div className="space-y-2">
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Preview images
                  </h3>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {detailPreviews.map((src, index) => (
                      <div
                        key={`${src}-${index}`}
                        className="aspect-[4/3] overflow-hidden rounded-lg border border-border bg-muted"
                      >
                        <SafeImage
                          src={src}
                          alt={`${detail.name?.trim() || "Product"} preview ${index + 1}`}
                          className="h-full w-full object-cover"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          ) : null}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={closeDetails}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
