export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

const toNumber = (value: unknown): number | null => {
  if (value === undefined || value === null || value === "") return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
};

export function readPagination(value: unknown): PaginationMeta {
  const root =
    value && typeof value === "object"
      ? (value as Record<string, unknown>)
      : {};
  const source =
    root.pagination && typeof root.pagination === "object"
      ? (root.pagination as Record<string, unknown>)
      : root;

  const total = Math.max(0, Math.floor(toNumber(source.total) ?? 0));
  const limit = Math.max(1, Math.floor(toNumber(source.limit) ?? 10));
  const page = Math.max(1, Math.floor(toNumber(source.page) ?? 1));
  const fallbackPages = Math.max(1, Math.ceil(total / limit));
  const totalPages = Math.max(1, Math.floor(toNumber(source.totalPages ?? source.pages) ?? fallbackPages));

  return { total, page, limit, totalPages };
}

export function pageRange(meta: PaginationMeta): string {
  if (meta.total === 0) return "No records";
  const start = (meta.page - 1) * meta.limit + 1;
  const end = Math.min(meta.page * meta.limit, meta.total);
  return `Showing ${start}–${end} of ${meta.total}`;
}
