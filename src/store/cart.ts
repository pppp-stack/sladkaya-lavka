"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CartItem, CartItemCustom } from "@/types";

type CartState = {
  items: CartItem[];
  addItem: (
    item: Omit<CartItem, "quantity"> & { quantity?: number },
  ) => void;
  removeItem: (productId: string, customKey?: string) => void;
  updateQuantity: (
    productId: string,
    quantity: number,
    customKey?: string,
  ) => void;
  clearCart: () => void;
  totalItems: () => number;
  totalPrice: () => number;
};

function customKeyOf(custom?: CartItemCustom): string {
  if (!custom) return "";
  return JSON.stringify(custom);
}

function matchItem(
  item: CartItem,
  productId: string,
  customKey?: string,
): boolean {
  if (item.productId !== productId) return false;
  if (customKey === undefined) return true;
  return customKeyOf(item.custom) === customKey;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],

      addItem: (item) => {
        const qty = item.quantity ?? 1;
        const key = customKeyOf(item.custom);

        set((state) => {
          const existing = state.items.find(
            (i) =>
              i.productId === item.productId &&
              customKeyOf(i.custom) === key,
          );

          if (existing) {
            return {
              items: state.items.map((i) =>
                i.productId === item.productId &&
                customKeyOf(i.custom) === key
                  ? { ...i, quantity: i.quantity + qty }
                  : i,
              ),
            };
          }

          return {
            items: [
              ...state.items,
              {
                productId: item.productId,
                name: item.name,
                price: item.price,
                image: item.image,
                quantity: qty,
                custom: item.custom,
              },
            ],
          };
        });
      },

      removeItem: (productId, customKey) => {
        set((state) => ({
          items: state.items.filter(
            (i) => !matchItem(i, productId, customKey),
          ),
        }));
      },

      updateQuantity: (productId, quantity, customKey) => {
        if (quantity <= 0) {
          get().removeItem(productId, customKey);
          return;
        }

        set((state) => ({
          items: state.items.map((i) =>
            matchItem(i, productId, customKey)
              ? { ...i, quantity }
              : i,
          ),
        }));
      },

      clearCart: () => set({ items: [] }),

      totalItems: () =>
        get().items.reduce((sum, i) => sum + i.quantity, 0),

      totalPrice: () =>
        get().items.reduce((sum, i) => sum + i.price * i.quantity, 0),
    }),
    {
      name: "sladkaya-lavka-cart",
    },
  ),
);
