"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

type ChartRecord = Record<string, string | number | boolean | null>;

const COLORS = ["hsl(var(--primary))", "#0ea5e9", "#f59e0b", "#10b981", "#8b5cf6", "#ef4444"];

function isChartRecord(value: unknown): value is ChartRecord {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function numericKeys(rows: ChartRecord[]): string[] {
  const keys = new Set<string>();
  for (const row of rows) {
    for (const [key, value] of Object.entries(row)) {
      if (typeof value === "number" && key !== "id") keys.add(key);
    }
  }
  return Array.from(keys).slice(0, 5);
}

function labelKey(rows: ChartRecord[]): string | null {
  if (!rows.length) return null;
  const keys = Object.keys(rows[0]);
  return keys.find((key) => typeof rows[0][key] === "string") ?? null;
}

function collectRows(value: unknown): ChartRecord[] {
  if (Array.isArray(value)) return value.filter(isChartRecord);
  if (!isChartRecord(value)) return [];
  for (const key of ["data", "charts", "chartData", "series", "items", "results"]) {
    const rows = collectRows(value[key]);
    if (rows.length) return rows;
  }
  return [];
}

export function DashboardChart({ data }: { data: unknown }) {
  const rows = collectRows(data).slice(0, 12);
  const keys = numericKeys(rows);
  const label = labelKey(rows);

  if (!rows.length || !keys.length) {
    return (
      <div className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
        Chart data is not available yet.
      </div>
    );
  }

  return (
    <div className="h-80 w-full rounded-xl border bg-card p-4">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={rows} margin={{ top: 8, right: 8, left: -12, bottom: 8 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
          <XAxis dataKey={label ?? undefined} tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" />
          <YAxis tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" allowDecimals={false} />
          <Tooltip
            contentStyle={{
              backgroundColor: "hsl(var(--background))",
              border: "1px solid hsl(var(--border))",
              borderRadius: "0.75rem",
              color: "hsl(var(--foreground))",
            }}
          />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          {keys.map((key, index) => (
            <Bar key={key} dataKey={key} fill={COLORS[index % COLORS.length]} radius={[4, 4, 0, 0]} />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
