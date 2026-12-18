"use client";

import { create } from "zustand";
import { api, endpoints } from "@/lib/api";
import type { ApiResponse, Product } from "@/types";

interface WishlistData {
  products: Product[];
  total: number;
}

interface WishlistState {
  items: Product[];
  total: number;
  loading: boolean;
  loadingFor: string | null;
  error: string;
  loadedFor: string | null;
  pending: string[];
  sync: (userId: string | null) => Promise<void>;
  load: (userId: string, force?: boolean) => Promise<void>;
  toggle: (product: Product, userId: string) => Promise<boolean>;
  remove: (productId: string, userId: string) => Promise<void>;
  clear: () => void;
}

let requestId = 0;

function isProduct(value: unknown): value is Product {
  return Boolean(value && typeof value === "object" && typeof (value as { id?: unknown }).id === "string");
}

function unique(products: Product[]): Product[] {
  const seen = new Set<string>();
  const result: Product[] = [];

  for (const product of products) {
    if (!isProduct(product) || seen.has(product.id)) continue;
    seen.add(product.id);
    result.push(product);
  }

  return result;
}

function extract(value: unknown): WishlistData {
  if (Array.isArray(value)) {
    const products = unique(value.filter(isProduct));
    return { products, total: products.length };
  }

  if (!value || typeof value !== "object") {
    return { products: [], total: 0 };
  }

  const record = value as { products?: unknown; items?: unknown; total?: unknown };
  const raw = Array.isArray(record.products)
    ? record.products
    : Array.isArray(record.items)
      ? record.items
      : [];
  const products = unique(raw.filter(isProduct));
  const total = typeof record.total === "number" ? record.total : products.length;

  return { products, total };
}

function messageOf(error: unknown, fallback: string): string {
  return error instanceof Error && error.message ? error.message : fallback;
}

export const useWishlist = create<WishlistState>()((set, get) => ({
  items: [],
  total: 0,
  loading: false,
  loadingFor: null,
  error: "",
  loadedFor: null,
  pending: [],

  sync: async (userId) => {
    if (!userId) {
      const state = get();
      if (state.items.length || state.total || state.loading || state.loadedFor) {
        get().clear();
      }
      return;
    }

    const state = get();
    if (state.loadedFor === userId || state.loadingFor === userId) return;
    await get().load(userId);
  },

  load: async (userId, force = false) => {
    const state = get();
    if (!force && state.loadedFor === userId) return;
    if (state.loadingFor === userId) return;

    const current = ++requestId;
    set({ loading: true, loadingFor: userId, error: "" });

    try {
      const response = await api.get<ApiResponse<unknown>>(endpoints.wishlist.list);
      if (current !== requestId) return;
      const data = extract(response.data);
      set({ items: data.products, total: data.total, loadedFor: userId });
    } catch (error) {
      if (current !== requestId) return;
      set({
        items: [],
        total: 0,
        loadedFor: userId,
        error: messageOf(error, "Could not load your wishlist"),
      });
    } finally {
      if (current === requestId) set({ loading: false, loadingFor: null });
    }
  },

  toggle: async (product, userId) => {
    const state = get();
    if (state.pending.includes(product.id)) {
      return state.items.some((item) => item.id === product.id);
    }

    const exists = state.items.some((item) => item.id === product.id);
    const current = ++requestId;
    set({
      pending: [...state.pending, product.id],
      loading: true,
      loadingFor: userId,
      error: "",
    });

    try {
      const response = exists
        ? await api.delete<ApiResponse<unknown>>(endpoints.wishlist.remove(product.id))
        : await api.post<ApiResponse<unknown>>(endpoints.wishlist.add(product.id));
      if (current === requestId) {
        const data = extract(response.data);
        set({ items: data.products, total: data.total, loadedFor: userId });
      }
      return !exists;
    } catch (error) {
      if (current === requestId) {
        set({ error: messageOf(error, "Could not update your wishlist") });
      }
      throw error;
    } finally {
      set((latest) => {
        const pending = latest.pending.filter((id) => id !== product.id);
        return {
          pending,
          loading: pending.length > 0,
          loadingFor: pending.length > 0 ? latest.loadingFor : null,
        };
      });
    }
  },

  remove: async (productId, userId) => {
    if (get().pending.includes(productId)) return;

    const current = ++requestId;
    set((state) => ({
      pending: [...state.pending, productId],
      loading: true,
      loadingFor: userId,
      error: "",
    }));

    try {
      const response = await api.delete<ApiResponse<unknown>>(
        endpoints.wishlist.remove(productId)
      );
      if (current === requestId) {
        const data = extract(response.data);
        set({ items: data.products, total: data.total, loadedFor: userId });
      }
    } catch (error) {
      if (current === requestId) {
        set({ error: messageOf(error, "Could not remove this product") });
      }
      throw error;
    } finally {
      set((state) => {
        const pending = state.pending.filter((id) => id !== productId);
        return {
          pending,
          loading: pending.length > 0,
          loadingFor: pending.length > 0 ? state.loadingFor : null,
        };
      });
    }
  },

  clear: () => {
    requestId += 1;
    set({
      items: [],
      total: 0,
      loading: false,
      loadingFor: null,
      error: "",
      loadedFor: null,
      pending: [],
    });
  },
}));
