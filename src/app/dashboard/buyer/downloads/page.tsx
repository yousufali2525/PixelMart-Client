"use client";

import { useEffect, useState } from "react";
import { Download, RefreshCw } from "lucide-react";
import { api, endpoints } from "@/lib/api";
import { SafeImage } from "@/components/shared/SafeImage";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

type DownloadItem = {
  productId: string;
  name?: string;
  thumbnail?: string;
  fileType?: string;
  available?: boolean;
};

export default function DownloadsPage() {
  const [items, setItems] = useState<DownloadItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyIds, setBusyIds] = useState<string[]>([]);
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    setError("");
    try {
      const response = await api.get(endpoints.orders.downloads);
      const payload = response as Record<string, unknown>;
      const data = (payload.data ?? response) as unknown;
      const list = Array.isArray(data) ? data : [];
      setItems(list as DownloadItem[]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load downloads.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { void load(); }, []);

  async function download(productId: string, name: string) {
    if (busyIds.includes(productId)) return;
    setBusyIds((prev) => [...prev, productId]);
    try {
      const blob = await api.download(endpoints.orders.download(productId));
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = name || "pixelmart-download";
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Download failed.");
    } finally {
      setBusyIds((prev) => prev.filter((id) => id !== productId));
    }
  }

  return (
    <main className="mx-auto min-h-screen max-w-6xl px-4 py-10">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0"><h1 className="text-3xl font-bold">My Downloads</h1><p className="mt-2 text-muted-foreground">Access your purchased digital files.</p></div>
        <Button variant="outline" onClick={() => void load()} disabled={loading || busyIds.length > 0}>
          {loading ? (
            <span className="mr-2 size-4 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden="true" />
          ) : (
            <RefreshCw className="mr-2 h-4 w-4" />
          )}
          {loading ? "Refreshing..." : "Refresh"}
        </Button>
      </div>
      {error && <p className="mb-4 text-sm text-destructive">{error}</p>}
      {loading ? <p>Loading downloads...</p> : items.length === 0 ? (
        <Card><CardContent className="p-10 text-center text-muted-foreground">No downloads available yet.</CardContent></Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {items.map((item) => (
            <Card key={item.productId}><CardContent className="flex flex-col gap-4 p-4 sm:p-5">
              <div className="flex min-w-0 items-center gap-4">
                <div className="size-16 shrink-0 overflow-hidden rounded-lg bg-muted">
                  <SafeImage src={item.thumbnail} alt={item.name ?? "Digital product"} className="h-full w-full object-cover" />
                </div>
                <div className="min-w-0 flex-1"><h2 className="break-words font-semibold">{item.name ?? "Digital product"}</h2><p className="text-sm text-muted-foreground">{item.fileType ?? "Digital file"}</p></div>
              </div>
              <Button size="sm" className="w-full shrink-0" disabled={busyIds.includes(item.productId) || item.available === false} onClick={() => void download(item.productId, item.name ?? "download")}>
                {busyIds.includes(item.productId) ? (
                  <span className="mr-2 size-4 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden="true" />
                ) : (
                  <Download className="mr-2 h-4 w-4" />
                )}
                {busyIds.includes(item.productId) ? "Downloading..." : "Download"}
              </Button>
            </CardContent></Card>
          ))}
        </div>
      )}
    </main>
  );
}
