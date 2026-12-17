import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Product } from "@/types";

export type CartItem = Pick<
  Product,
  "id" | "name" | "thumbnail" | "price" | "discountPrice" | "sellerName"
>;

interface CartState {
  items: CartItem[];
  add: (p: Product) => void;
  remove: (id: string) => void;
  clear: () => void;
}

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      add: (p) =>
        set((s) =>
          s.items.some((i) => i.id === p.id)
            ? s
            : {
                items: [
                  ...s.items,
                  {
                    id: p.id,
                    name: p.name,
                    thumbnail: p.thumbnail,
                    price: p.price,
                    discountPrice: p.discountPrice,
                    sellerName: p.sellerName,
                  },
                ],
              }
        ),
      remove: (id) => set((s) => ({ items: s.items.filter((i) => i.id !== id) })),
      clear: () => set({ items: [] }),
    }),
    { name: "pixelmart-cart" }
  )
);