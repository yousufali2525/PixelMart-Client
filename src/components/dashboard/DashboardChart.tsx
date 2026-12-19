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

type ChartSeries = {
  key: string;
  rows: ChartRecord[];
};

const COLORS = ["#008f7a", "#0ea5e9", "#f59e0b", "#10b981", "#8b5cf6", "#ef4444"];

function isChartRecord(value: unknown): value is ChartRecord {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function chartRows(value: unknown): ChartRecord[] {
  return Array.isArray(value) ? value.filter(isChartRecord) : [];
}

function numericKeys(rows: ChartRecord[]): string[] {
  const keys = new Set<string>();
  for (const row of rows) {
    for (const [key, value] of Object.entries(row)) {
      if (typeof value === "number" && !["id", "year", "month"].includes(key)) keys.add(key);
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
  if (Array.isArray(value)) return chartRows(value);
  if (!isChartRecord(value)) return [];
  for (const key of ["data", "charts", "chartData", "series", "items", "results"]) {
    const rows = collectRows(value[key]);
    if (rows.length) return rows;
  }
  return [];
}

function collectSeries(value: unknown): ChartSeries[] {
  if (Array.isArray(value)) {
    const rows = chartRows(value);
    return rows.length ? [{ key: "activity", rows }] : [];
  }

  if (!isChartRecord(value)) return [];

  const directRows = chartRows(value.data);
  if (directRows.length) {
    return [{ key: typeof value.title === "string" ? value.title : "activity", rows: directRows }];
  }

  const namedSeries = Object.entries(value)
    .map(([key, child]) => ({ key, rows: chartRows(child) }))
    .filter((series) => series.rows.length > 0);

  if (namedSeries.length) return namedSeries;

  const nestedRows = collectRows(value);
  return nestedRows.length ? [{ key: "activity", rows: nestedRows }] : [];
}

function formatLabel(value: string) {
  return value
    .replace(/([A-Z])/g, " $1")
    .replace(/[_-]/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase())
    .trim();
}

function ChartPanel({ rows, title }: { rows: ChartRecord[]; title?: string }) {
  const visibleRows = rows.slice(0, 12);
  const keys = numericKeys(visibleRows);
  const label = labelKey(visibleRows);

  return (
    <div className="w-full min-w-0 rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5">
      {title ? <h3 className="mb-3 font-heading text-base font-semibold text-foreground">{title}</h3> : null}
      <div className="h-72 w-full sm:h-80">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={visibleRows} margin={{ top: 8, right: 8, left: -12, bottom: 8 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
            <XAxis dataKey={label ?? undefined} tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" />
            <YAxis tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" allowDecimals={false} />
            <Tooltip
              cursor={{ fill: "rgba(0, 140, 120, 0.08)", stroke: "none" }}
              contentStyle={{
                backgroundColor: "#ffffff",
                border: "1px solid rgba(0, 0, 0, 0.08)",
                borderRadius: "0.75rem",
                boxShadow: "0 8px 24px rgba(0, 0, 0, 0.12)",
                padding: "0.75rem 1rem",
                color: "#111827",
              }}
            />
            <Legend wrapperStyle={{ fontSize: 12 }} />
            {keys.map((key, index) => (
              <Bar key={key} dataKey={key} fill={COLORS[index % COLORS.length]} radius={[4, 4, 0, 0]} />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function DashboardChart({ data }: { data: unknown }) {
  const series = collectSeries(data).filter((item) => item.rows.length > 0 && numericKeys(item.rows).length > 0);

  if (!series.length) {
    return (
      <div className="rounded-2xl border border-dashed border-border bg-muted/20 p-8 text-center text-sm text-muted-foreground">
        Chart data is not available yet.
      </div>
    );
  }

  return (
    <div className={series.length > 1 ? "grid min-w-0 gap-6 lg:grid-cols-2" : "min-w-0"}>
      {series.map((item) => (
        <ChartPanel
          key={item.key}
          rows={item.rows}
          title={series.length > 1 ? formatLabel(item.key) : undefined}
        />
      ))}
    </div>
  );
}
