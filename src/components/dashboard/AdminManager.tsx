"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { toast } from "sonner";

type Props = {
  type: "products" | "users" | "applications" | "orders";
};

export default function AdminManager({ type }: Props) {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");

  const configs = {
    products: "/api/products/admin/all",
    users: "/api/users",
    applications: "/api/sellers/applications",
    orders: "/api/orders/admin/all",
  };

  async function load() {
    setLoading(true);
    try {
      const r: any = await api.get(configs[type]);
      const d = r.data;
      setItems(Array.isArray(d) ? d : d?.items ?? d?.products ?? d?.users ?? d?.applications ?? d?.orders ?? []);
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, [type]);

  async function action(id: string, actionName: string) {
    const reason = actionName === "reject" ? prompt("Enter rejection reason (minimum 5 characters):") : undefined;
    if (actionName === "reject" && (!reason || reason.trim().length < 5)) return;

    if (actionName === "delete" && !confirm("Permanently delete this product?")) return;
    if (actionName === "block" && !confirm("Block this user?")) return;

    setBusy(id + actionName);
    try {
      let path = "";
      let method: "patch" | "post" | "delete" = "patch";
      let body: any = {};

      if (type === "products") {
        path = `/api/products/admin/${id}/${actionName}`;
        if (actionName === "delete") {
          path = `/api/products/admin/${id}`;
          method = "delete";
        }
        if (actionName === "reject") body = { reason };
      }

      if (type === "users") {
        if (actionName === "block" || actionName === "unblock") {
          path = `/api/users/${id}/${actionName}`;
          method = "post";
        } else {
          path = `/api/users/${id}/role`;
          body = { role: actionName };
        }
      }

      if (type === "applications") {
        path = `/api/sellers/applications/${id}/${actionName}`;
        if (actionName === "reject") body = { reason };
      }

      if (method === "delete") await api.delete(path);
      else if (method === "post") await api.post(path, body);
      else await api.patch(path, body);

      toast.success("Action completed");
      await load();
    } catch (e: any) {
      toast.error(e.message);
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

  function getId(item: any) {
    return String(item.id ?? item._id ?? item.userId ?? "");
  }

  return (
    <section className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">{title}</h2>
        <button onClick={load} className="rounded-lg border px-4 py-2">Refresh</button>
      </div>

      {loading ? <p>Loading...</p> : items.length === 0 ? (
        <p className="rounded-xl border p-6 text-muted-foreground">No records found.</p>
      ) : (
        <div className="grid gap-4">
          {items.map((item, index) => {
            const id = getId(item);
            const name = item.name ?? item.storeName ?? item.email ?? item.orderNumber ?? item.id ?? `Record ${index + 1}`;
            const status = item.status ?? item.role ?? "—";

            return (
              <article key={id || index} className="rounded-xl border p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="break-words font-bold">{name}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">{item.email ?? item.sellerName ?? item.userId ?? ""}</p>
                    <p className="mt-2 text-sm">Status: <strong>{status}</strong></p>
                    {item.price !== undefined && <p>Price: ${item.price}</p>}
                    {item.rejectionReason && <p className="text-sm text-red-500">{item.rejectionReason}</p>}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {type === "products" && <>
                      <button disabled={!!busy} onClick={() => action(id, "approve")} className="rounded-lg bg-green-600 px-3 py-2 text-white">Approve</button>
                      <button disabled={!!busy} onClick={() => action(id, "reject")} className="rounded-lg border px-3 py-2">Reject</button>
                      <button disabled={!!busy} onClick={() => action(id, "archive")} className="rounded-lg border px-3 py-2">Archive</button>
                      <button disabled={!!busy} onClick={() => action(id, "delete")} className="rounded-lg border px-3 py-2 text-red-500">Delete</button>
                    </>}

                    {type === "users" && <>
                      <button disabled={!!busy} onClick={() => action(id, "buyer")} className="rounded-lg border px-3 py-2">Buyer</button>
                      <button disabled={!!busy} onClick={() => action(id, "seller")} className="rounded-lg border px-3 py-2">Seller</button>
                      <button disabled={!!busy} onClick={() => action(id, "block")} className="rounded-lg border px-3 py-2 text-red-500">Block</button>
                      <button disabled={!!busy} onClick={() => action(id, "unblock")} className="rounded-lg border px-3 py-2">Unblock</button>
                    </>}

                    {type === "applications" && <>
                      <button disabled={!!busy} onClick={() => action(id, "approve")} className="rounded-lg bg-green-600 px-3 py-2 text-white">Approve</button>
                      <button disabled={!!busy} onClick={() => action(id, "reject")} className="rounded-lg border px-3 py-2 text-red-500">Reject</button>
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
