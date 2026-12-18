"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Product } from "@/types";

export const MAX_COMPARE_ITEMS = 3;

export interface CompareItem {
  id: string;
  name: string;
  thumbnail: string;
  categoryName: string;
  fileType: string;
  price: number;
  discountPrice: number | null;
  rating: number;
  reviewCount: number;
  sellerName: string;
}

type ToggleResult = "added" | "removed" | "limit";

interface CompareState {
  items: CompareItem[];
  toggle: (product: Product | CompareItem) => ToggleResult;
  remove: (id: string) => void;
  clear: () => void;
}

function toItem(product: Product | CompareItem): CompareItem {
  return {
    id: product.id,
    name: product.name,
    thumbnail: product.thumbnail,
    categoryName: product.categoryName,
    fileType: product.fileType,
    price: product.price,
    discountPrice: product.discountPrice ?? null,
    rating: product.rating,
    reviewCount: product.reviewCount,
    sellerName: product.sellerName,
  };
}

export const useCompare = create<CompareState>()(
  persist(
    (set) => ({
      items: [],
      toggle: (product) => {
        const item = toItem(product);
        let result: ToggleResult = "limit";

        set((state) => {
          if (state.items.some((entry) => entry.id === item.id)) {
            result = "removed";
            return { items: state.items.filter((entry) => entry.id !== item.id) };
          }
          if (state.items.length >= MAX_COMPARE_ITEMS) return state;
          result = "added";
          return { items: [...state.items, item] };
        });

        return result;
      },
      remove: (id) =>
        set((state) => ({ items: state.items.filter((item) => item.id !== id) })),
      clear: () => set({ items: [] }),
    }),
    { name: "pixelmart-compare" }
  )
);
