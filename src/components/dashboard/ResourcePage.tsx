"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { RefreshCw, ArrowLeft, AlertCircle } from "lucide-react";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type Props = {
  title: string;
  endpoint: string;
  description?: string;
};

function extractRows(value: unknown): unknown[] {
  if (Array.isArray(value)) return value;
  if (!value || typeof value !== "object") return [];
  const obj = value as Record<string, unknown>;

  for (const key of ["data", "items", "orders", "products", "users", "applications", "sales", "reviews"]) {
    if (Array.isArray(obj[key])) return obj[key] as unknown[];
  }

  for (const key of ["data", "result", "results"]) {
    if (obj[key] && typeof obj[key] === "object") {
      const nested = extractRows(obj[key]);
      if (nested.length) return nested;
    }
  }

  return [value];
}

function displayValue(value: unknown): string {
  if (value === null || value === undefined) return "—";
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
}

export default function ResourcePage({ title, endpoint, description }: Props) {
  const [rows, setRows] = useState<unknown[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await api.get(endpoint);
      setRows(extractRows(response));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load information.");
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, [endpoint]);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <main className="mx-auto min-h-screen w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8 lg:py-12">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0">
          <Link
            href="/dashboard"
            className="mb-3 inline-flex min-h-10 items-center gap-2 rounded-lg text-sm text-muted-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <ArrowLeft size={16} /> Dashboard
          </Link>
          <h1 className="page-heading">{title}</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">{description ?? "Information from your PixelMart account."}</p>
        </div>
        <Button onClick={() => void load()} disabled={loading} variant="outline">
          {loading ? (
            <>
              <span className="mr-2 size-4 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden="true" />
              Refreshing...
            </>
          ) : (
            <>
              <RefreshCw size={16} className="mr-2" />
              Refresh
            </>
          )}
        </Button>
      </div>

      {loading ? (
        <Card className="rounded-2xl"><CardContent className="p-8 text-center text-sm text-muted-foreground">Loading...</CardContent></Card>
      ) : error ? (
        <Card className="rounded-2xl border-destructive/30"><CardContent className="flex items-start gap-3 p-6 text-sm text-destructive">
          <AlertCircle size={20} className="mt-0.5 shrink-0" /> <span className="min-w-0 break-words">{error}</span>
        </CardContent></Card>
      ) : rows.length === 0 ? (
        <Card className="rounded-2xl"><CardContent className="p-10 text-center text-sm text-muted-foreground">No information found yet.</CardContent></Card>
      ) : (
        <div className="grid gap-4">
          {rows.map((row, index) => {
            const item = row && typeof row === "object" ? row as Record<string, unknown> : { value: row };
            const entries = Object.entries(item).filter(([key]) => !key.startsWith("_"));
            return (
              <Card key={String(item.id ?? item._id ?? index)} className="min-w-0 rounded-2xl">
                <CardHeader className="pb-3">
                  <CardTitle className="break-words text-base">
                    {displayValue(item.name ?? item.title ?? item.orderId ?? item.storeName ?? `Record ${index + 1}`)}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {entries.map(([key, value]) => (
                      <div key={key} className="min-w-0 rounded-lg bg-muted/40 p-3">
                        <p className="mb-1 break-words text-xs capitalize text-muted-foreground">{key.replace(/([A-Z])/g, " $1")}</p>
                        <p className="break-words text-sm font-medium">{displayValue(value)}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </main>
  );
}
