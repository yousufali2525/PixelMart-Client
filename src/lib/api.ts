import type { ApiErrorShape } from "@/types";

function getBaseUrl(): string {
  if (typeof window === "undefined") {
    return (process.env.API_PROXY_TARGET ?? "").replace(/\/$/, "");
  }
  return "";
}

export class ApiError extends Error {
  status: number;
  data?: unknown;

  constructor(message: string, status: number, data?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }
}

type RequestOptions = Omit<RequestInit, "body"> & {
  body?: unknown;
};

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {}
): Promise<T> {
  const { body, headers, ...rest } = options;
  const finalHeaders = new Headers(headers);

  let finalBody: BodyInit | undefined;

  if (body instanceof FormData) {
    finalBody = body;
  } else if (body !== undefined) {
    finalHeaders.set("Content-Type", "application/json");
    finalBody = JSON.stringify(body);
  }

  const res = await fetch(`${getBaseUrl()}${path}`, {
    ...rest,
    headers: finalHeaders,
    body: finalBody,
    credentials: "include",
  });

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    const message =
      (data as ApiErrorShape | null)?.message ??
      `Request failed (${res.status})`;

    throw new ApiError(message, res.status, data);
  }

  return data as T;
}

async function apiDownload(path: string): Promise<Blob> {
  const res = await fetch(`${getBaseUrl()}${path}`, {
    method: "GET",
    credentials: "include",
  });

  if (!res.ok) {
    const data = await res.json().catch(() => null);

    throw new ApiError(
      (data as ApiErrorShape | null)?.message ??
        `Download failed (${res.status})`,
      res.status,
      data
    );
  }

  return res.blob();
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

  download: apiDownload,
};

export const endpoints = {
  health: "/api/health",

  products: {
    list: "/api/products",
    featured: "/api/products/featured",
    trending: "/api/products/trending",
    recent: "/api/products/recent",
    creators: "/api/products/creators",
    compare: "/api/products/compare",
    detail: (id: string) => `/api/products/${id}`,
    mine: "/api/products/seller/mine",
    detailForSeller: (id: string) => `/api/products/seller/${id}`,
    uploadLimits: "/api/products/seller/limits",
    adminAll: "/api/products/admin/all",
    adminAction: (id: string, action: string) => `/api/products/admin/${id}/${action}`,
    adminRemove: (id: string) => `/api/products/admin/${id}`,
    create: "/api/products",
    update: (id: string) => `/api/products/seller/${id}`,
    remove: (id: string) => `/api/products/seller/${id}`,
  },

  categories: {
    list: "/api/categories",
  },

  orders: {
    list: "/api/orders/admin/all",
    adminAll: "/api/orders/admin/all",
    adminPayments: "/api/orders/admin/payments",
    mine: "/api/orders/my",
    detail: (id: string) => `/api/orders/my/${id}`,
    cancel: (id: string) => `/api/orders/${encodeURIComponent(id)}/cancel`,
    create: "/api/orders/checkout",
    verify: "/api/orders/verify",
    downloads: "/api/orders/downloads",
    download: (productId: string) =>
      `/api/orders/download/${productId}`,
  },

  wishlist: {
    list: "/api/wishlist",
    add: (productId: string) => `/api/wishlist/${encodeURIComponent(productId)}`,
    remove: (productId: string) => `/api/wishlist/${encodeURIComponent(productId)}`,
  },

  coupons: {
    list: "/api/coupons",
    create: "/api/coupons",
    disable: (code: string) => `/api/coupons/${encodeURIComponent(code)}/disable`,
  },

  reviews: {
    latest: "/api/reviews/latest",
    byProduct: (productId: string) =>
      `/api/reviews/product/${productId}`,
    create: (productId: string) =>
      `/api/reviews/product/${productId}`,
    mine: "/api/reviews/my",
    seller: "/api/reviews/seller",
    byId: (id: string) => `/api/reviews/${id}`,
    all: "/api/reviews/admin/all",
    adminRemove: (id: string) => `/api/reviews/admin/${encodeURIComponent(id)}`,
  },

  sellers: {
    byId: (id: string) => `/api/sellers/${encodeURIComponent(id)}`,
    products: (id: string) => `/api/sellers/${encodeURIComponent(id)}/products`,
  },

  users: {
    me: "/api/users/me",
    list: "/api/users",
    byId: (id: string) => `/api/users/${id}`,
    role: (id: string) => `/api/users/${id}/role`,
    block: (id: string) => `/api/users/${id}/block`,
    unblock: (id: string) => `/api/users/${id}/unblock`,
  },

  buyerStats: "/api/dashboard/buyer",

  admin: {
    stats: "/api/dashboard/admin",
    applications: "/api/sellers/applications",
    applicationAction: (id: string, action: string) => `/api/sellers/applications/${id}/${action}`,
  },

  seller: {
    stats: "/api/dashboard/seller",
    sales: "/api/sellers/sales",
    earnings: "/api/sellers/earnings",
    apply: "/api/sellers/apply",
    application: "/api/sellers/application",
  },

  ai: {
    recommend: "/api/ai/recommend",
  },
} as const;