import { env } from "./env";
import type { ApiErrorShape } from "@/types";

export class ApiError extends Error {
  status: number;
  data?: ApiErrorShape | unknown;

  constructor(message: string, status: number, data?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }
}

type RequestOptions = Omit<RequestInit, "body"> & {
  body?: unknown;
  /** When true (default), body is JSON-stringified and JSON content-type is set. */
  json?: boolean;
};

const isFormData = (value: unknown): value is FormData =>
  typeof FormData !== "undefined" && value instanceof FormData;

async function parseResponse(res: Response): Promise<unknown> {
  const contentType = res.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    return res.json().catch(() => null);
  }
  const text = await res.text().catch(() => "");
  return text || null;
}

function buildUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) return path;
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${env.apiUrl}${normalized}`;
}

/**
 * Typed fetch wrapper for the PixelMart API.
 * - Always includes credentials (cookies) for Better Auth session.
 * - Throws ApiError on non-2xx responses.
 */
export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { body, json = true, headers, ...rest } = options;

  const finalHeaders = new Headers(headers);
  let finalBody: BodyInit | undefined;

  if (body !== undefined) {
    if (isFormData(body) || body instanceof Blob || body instanceof ArrayBuffer) {
      finalBody = body as BodyInit;
      // Let the browser set multipart boundary for FormData.
    } else if (json) {
      finalHeaders.set("Content-Type", "application/json");
      finalBody = JSON.stringify(body);
    } else {
      finalBody = body as BodyInit;
    }
  }

  if (!finalHeaders.has("Accept")) {
    finalHeaders.set("Accept", "application/json");
  }

  const res = await fetch(buildUrl(path), {
    ...rest,
    headers: finalHeaders,
    body: finalBody,
    credentials: "include",
  });

  const data = await parseResponse(res);

  if (!res.ok) {
    const message =
      (data && typeof data === "object" && ("message" in data || "error" in data)
        ? String((data as ApiErrorShape).message || (data as ApiErrorShape).error)
        : null) || `Request failed (${res.status})`;
    throw new ApiError(message, res.status, data);
  }

  return data as T;
}

export const api = {
  get: <T>(path: string, options?: RequestOptions) =>
    apiRequest<T>(path, { ...options, method: "GET" }),
  post: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    apiRequest<T>(path, { ...options, method: "POST", body }),
  put: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    apiRequest<T>(path, { ...options, method: "PUT", body }),
  patch: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    apiRequest<T>(path, { ...options, method: "PATCH", body }),
  delete: <T>(path: string, options?: RequestOptions) =>
    apiRequest<T>(path, { ...options, method: "DELETE" }),
};

/**
 * Endpoint constants. Keep all API paths here so they are easy to adjust
 * when backend routes evolve.
 *
 * NOTE: As of this phase the backend only exposes /api/health and Better Auth
 * at /api/auth/*. Business endpoints below are planned names; confirm against
 * the server when those routes are implemented.
 */
export const endpoints = {
  health: "/api/health",
  // Better Auth is handled by the auth client ( /api/auth/* on the server )
  products: {
    list: "/api/products",
    detail: (id: string) => `/api/products/${id}`,
    mine: "/api/products/mine",
    create: "/api/products",
    update: (id: string) => `/api/products/${id}`,
    remove: (id: string) => `/api/products/${id}`,
  },
  categories: {
    list: "/api/categories",
  },
  orders: {
    list: "/api/orders",
    mine: "/api/orders/mine",
    detail: (id: string) => `/api/orders/${id}`,
    create: "/api/orders",
  },
  reviews: {
    byProduct: (productId: string) => `/api/reviews/product/${productId}`,
    create: "/api/reviews",
  },
  users: {
    me: "/api/users/me",
    list: "/api/users",
    byId: (id: string) => `/api/users/${id}`,
  },
  admin: {
    stats: "/api/admin/stats",
  },
  seller: {
    stats: "/api/seller/stats",
  },
} as const;
