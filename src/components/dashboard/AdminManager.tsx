"use client";

import { useCallback, useEffect, useState } from "react";
import { api, endpoints } from "@/lib/api";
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
  const [items, setItems] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const response = await api.get(configs[type]);
      setItems(rowsFrom(response));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to load records");
    } finally {
      setLoading(false);
    }
  }, [type]);

  useEffect(() => {
    void load();
  }, [load]);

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
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">{title}</h2>
        <button onClick={() => void load()} className="rounded-lg border px-4 py-2">Refresh</button>
      </div>

      {loading ? <p>Loading...</p> : items.length === 0 ? (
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
                  <div className="min-w-0">
                    <h3 className="break-words font-bold">{String(name)}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">{String(item.email ?? item.sellerName ?? item.userId ?? "")}</p>
                    <p className="mt-2 text-sm">Status: <strong>{String(status)}</strong></p>
                    <p className="text-sm">{String(item.fullName ?? item.buyerName ?? "")}</p>
                    {item.price !== undefined && <p>Price: ${String(item.price)}</p>}
                    {Boolean(item.rejectionReason) && <p className="text-sm text-destructive">{String(item.rejectionReason)}</p>}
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
    </section>
  );
}
