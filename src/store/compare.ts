"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Product } from "@/types";

interface CompareState {
  items: Product[];
  toggle: (product: Product) => void;
  remove: (id: string) => void;
  clear: () => void;
}

export const useCompare = create<CompareState>()(
  persist(
    (set) => ({
      items: [],
      toggle: (product) =>
        set((state) => {
          if (state.items.some((item) => item.id === product.id)) {
            return { items: state.items.filter((item) => item.id !== product.id) };
          }
          if (state.items.length >= 4) return state;
          return { items: [...state.items, product] };
        }),
      remove: (id) => set((state) => ({ items: state.items.filter((item) => item.id !== id) })),
      clear: () => set({ items: [] }),
    }),
    { name: "pixelmart-compare" }
  )
);
