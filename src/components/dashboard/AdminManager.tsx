"use client";

import { useCallback, useEffect, useState, FormEvent } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { api, endpoints } from "@/lib/api";
import { pageRange, readPagination, type PaginationMeta } from "@/lib/pagination";
import { Pagination } from "@/components/shared/Pagination";
import { Avatar } from "@/components/shared/Avatar";
import { SafeImage } from "@/components/shared/SafeImage";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

type Props = {
  type: "products" | "users" | "applications" | "orders";
};

type Row = Record<string, unknown>;

const configs: Record<Props["type"], string> = {
  products: endpoints.products.adminAll,
  users: endpoints.users.list,
  applications: endpoints.admin.applications,
  orders: endpoints.orders.adminAll,
};

const fallbackMeta: PaginationMeta = {
  total: 0,
  page: 1,
  limit: 10,
  totalPages: 1,
};

function payloadData(value: unknown): unknown {
  if (!value || typeof value !== "object") return value;
  const record = value as Record<string, unknown>;
  return record.data !== undefined ? record.data : value;
}

function rowsFrom(value: unknown): Row[] {
  if (Array.isArray(value)) return value as Row[];
  if (!value || typeof value !== "object") return [];
  const data = value as Record<string, unknown>;
  for (const key of ["data", "items", "products", "users", "applications", "orders"]) {
    const rows = rowsFrom(data[key]);
    if (rows.length) return rows;
  }
  return [];
}

export default function AdminManager({ type }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const query = params.toString();
  const paged = type === "users" || type === "orders";
  const [items, setItems] = useState<Row[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>(fallbackMeta);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");

  const get = (key: string) => params.get(key) ?? "";

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const response = await api.get<unknown>(
        `${configs[type]}${paged && query ? `?${query}` : ""}`
      );
      const payload = payloadData(response);
      setItems(rowsFrom(payload));
      if (paged) setMeta(readPagination(payload));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to load records");
    } finally {
      setLoading(false);
    }
  }, [type, paged, query]);

  useEffect(() => {
    void load();
  }, [load]);

  function navigate(next: URLSearchParams) {
    const page = Number(next.get("page"));
    if (!Number.isFinite(page) || page <= 1) next.delete("page");
    const search = next.toString();
    router.push(`${pathname}${search ? `?${search}` : ""}`);
  }

  function setParam(key: string, value: string) {
    const next = new URLSearchParams(query);
    next.delete("page");
    if (value) next.set(key, value);
    else next.delete(key);
    navigate(next);
  }

  function applyFilters(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const next = new URLSearchParams(query);
    new FormData(e.currentTarget).forEach((value, key) => {
      if (value) next.set(key, String(value));
      else next.delete(key);
    });
    next.delete("page");
    navigate(next);
  }

  function changePage(page: number) {
    const next = new URLSearchParams(query);
    if (page <= 1) next.delete("page");
    else next.set("page", String(page));
    navigate(next);
  }

  useEffect(() => {
    if (paged && meta.page > meta.totalPages) changePage(meta.totalPages);
  }, [paged, meta.page, meta.totalPages]);

  async function action(id: string, actionName: string) {
    const reason = actionName === "reject" ? prompt("Enter rejection reason (minimum 5 characters):") : undefined;
    if (actionName === "reject" && (!reason || reason.trim().length < 5)) return;
    if (actionName === "delete" && !confirm("Permanently delete this product?")) return;
    if (actionName === "block" && !confirm("Block this user?")) return;

    setBusy(id + actionName);
    try {
      if (type === "products") {
        if (actionName === "delete") await api.delete(endpoints.products.adminRemove(id));
        else await api.patch(endpoints.products.adminAction(id, actionName), actionName === "reject" ? { reason } : {});
      }

      if (type === "users") {
        if (actionName === "block") await api.post(endpoints.users.block(id), {});
        else if (actionName === "unblock") await api.post(endpoints.users.unblock(id), {});
        else await api.patch(endpoints.users.role(id), { role: actionName });
      }

      if (type === "applications") {
        await api.patch(endpoints.admin.applicationAction(id, actionName), actionName === "reject" ? { reason } : {});
      }

      toast.success("Action completed");
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Action failed");
    } finally {
      setBusy("");
    }
  }

  const title = {
    products: "Product Moderation",
    users: "User Management",
    applications: "Seller Applications",
    orders: "All Orders",
  }[type];

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-bold">{title}</h2>
        <Button variant="outline" onClick={() => void load()} disabled={loading}>
          Refresh
        </Button>
      </div>

      {paged && (
        <form
          key={query}
          onSubmit={applyFilters}
          className="grid gap-3 rounded-xl border bg-muted/20 p-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          <Input
            name="search"
            defaultValue={get("search")}
            placeholder={type === "users" ? "Search name or email" : "Search order, buyer or email"}
          />

          {type === "users" && (
            <select
              name="role"
              value={get("role")}
              onChange={(e) => setParam("role", e.target.value)}
              className="h-10 rounded-lg border bg-background px-3 text-sm"
              aria-label="Filter by role"
            >
              <option value="">All roles</option>
              <option value="buyer">Buyer</option>
              <option value="seller">Seller</option>
              <option value="admin">Admin</option>
            </select>
          )}

          <select
            name="status"
            value={get("status")}
            onChange={(e) => setParam("status", e.target.value)}
            className="h-10 rounded-lg border bg-background px-3 text-sm"
            aria-label="Filter by status"
          >
            <option value="">All statuses</option>
            {(type === "users"
              ? ["active", "blocked"]
              : ["pending", "completed", "failed", "cancelled"]
            ).map((status) => (
              <option key={status} value={status}>
                {status.charAt(0).toUpperCase() + status.slice(1)}
              </option>
            ))}
          </select>

          <Button type="submit">Apply filters</Button>
        </form>
      )}

      {paged && !loading && (
        <p className="text-sm text-muted-foreground">
          {pageRange(meta)} · {meta.limit} per page
        </p>
      )}

      {loading ? (
        <p className="text-muted-foreground">Loading...</p>
      ) : items.length === 0 ? (
        <p className="rounded-xl border p-6 text-muted-foreground">No records found.</p>
      ) : (
        <div className="grid gap-4">
          {items.map((item, index) => {
            const id = String(item.id ?? item._id ?? item.userId ?? "");
            const name = item.name ?? item.storeName ?? item.email ?? item.orderNumber ?? item.id ?? `Record ${index + 1}`;
            const status = item.status ?? item.role ?? "-";

            return (
              <article key={id || index} className="rounded-xl border p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex min-w-0 items-start gap-3">
                    {type === "products" && typeof item.thumbnail === "string" && item.thumbnail ? (
                      <div className="aspect-[4/3] w-28 shrink-0 overflow-hidden rounded-lg border bg-muted">
                        <SafeImage src={item.thumbnail} alt={String(name)} className="h-full w-full object-cover" />
                      </div>
                    ) : null}
                    {type === "users" ? (
                      <Avatar
                        src={
                          typeof item.image === "string"
                            ? item.image
                            : typeof item.photo === "string"
                              ? item.photo
                              : ""
                        }
                        name={String(name)}
                        size="md"
                      />
                    ) : null}
                    <div className="min-w-0">
                      <h3 className="break-words font-bold">{String(name)}</h3>
                      <p className="mt-1 text-sm text-muted-foreground">{String(item.email ?? item.sellerName ?? item.userId ?? "")}</p>
                      <p className="mt-2 text-sm">Status: <strong>{String(status)}</strong></p>
                      <p className="text-sm">{String(item.fullName ?? item.buyerName ?? "")}</p>
                      {item.price !== undefined && <p>Price: ${String(item.price)}</p>}
                      {Boolean(item.rejectionReason) && <p className="text-sm text-destructive">{String(item.rejectionReason)}</p>}
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {type === "products" && <>
                      <button disabled={!!busy} onClick={() => void action(id, "approve")} className="rounded-lg bg-green-600 px-3 py-2 text-white">Approve</button>
                      <button disabled={!!busy} onClick={() => void action(id, "reject")} className="rounded-lg border px-3 py-2">Reject</button>
                      <button disabled={!!busy} onClick={() => void action(id, "archive")} className="rounded-lg border px-3 py-2">Archive</button>
                      <button disabled={!!busy} onClick={() => void action(id, "delete")} className="rounded-lg border px-3 py-2 text-destructive">Delete</button>
                    </>}

                    {type === "users" && <>
                      <button disabled={!!busy} onClick={() => void action(id, "buyer")} className="rounded-lg border px-3 py-2">Buyer</button>
                      <button disabled={!!busy} onClick={() => void action(id, "seller")} className="rounded-lg border px-3 py-2">Seller</button>
                      <button disabled={!!busy} onClick={() => void action(id, "block")} className="rounded-lg border px-3 py-2 text-destructive">Block</button>
                      <button disabled={!!busy} onClick={() => void action(id, "unblock")} className="rounded-lg border px-3 py-2">Unblock</button>
                    </>}

                    {type === "applications" && <>
                      <button disabled={!!busy} onClick={() => void action(id, "approve")} className="rounded-lg bg-green-600 px-3 py-2 text-white">Approve</button>
                      <button disabled={!!busy} onClick={() => void action(id, "reject")} className="rounded-lg border px-3 py-2 text-destructive">Reject</button>
                    </>}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {paged && items.length > 0 && (
        <Pagination
          currentPage={meta.page}
          totalPages={meta.totalPages}
          onPageChange={changePage}
          showSinglePage={type === "users"}
        />
      )}
    </section>
  );
}
