"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useState } from "react";

export type CartItem = {
  productId: string;
  productCode: string;
  slug: string;
  name: string;
  image: string | null;
  unitPrice: number;
  color: string | null;
  size: string | null;
  quantity: number;
  maxStock: number;
};

type Action =
  | { type: "hydrate"; items: CartItem[] }
  | { type: "add"; item: CartItem }
  | { type: "qty"; key: string; quantity: number }
  | { type: "remove"; key: string }
  | { type: "clear" };

const STORAGE_KEY = "eunik-hub-cart-v1";
export const cartKey = (i: Pick<CartItem, "productId" | "color" | "size">) => `${i.productId}|${i.color ?? ""}|${i.size ?? ""}`;

function reducer(state: CartItem[], action: Action): CartItem[] {
  switch (action.type) {
    case "hydrate":
      return action.items;
    case "add": {
      const key = cartKey(action.item);
      const existing = state.find((i) => cartKey(i) === key);
      if (!existing) return [...state, { ...action.item, quantity: Math.min(action.item.quantity, action.item.maxStock) }];
      return state.map((i) =>
        cartKey(i) === key ? { ...i, ...action.item, quantity: Math.min(i.quantity + action.item.quantity, action.item.maxStock) } : i,
      );
    }
    case "qty":
      return state.map((i) => (cartKey(i) === action.key ? { ...i, quantity: Math.max(1, Math.min(action.quantity, i.maxStock)) } : i));
    case "remove":
      return state.filter((i) => cartKey(i) !== action.key);
    case "clear":
      return [];
  }
}

type CartContextValue = {
  items: CartItem[];
  count: number;
  subtotal: number;
  hydrated: boolean;
  add: (item: CartItem) => void;
  setQuantity: (key: string, quantity: number) => void;
  remove: (key: string) => void;
  clear: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, dispatch] = useReducer(reducer, []);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) dispatch({ type: "hydrate", items: parsed });
      }
    } catch {}
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {}
  }, [items, hydrated]);

  const add = useCallback((item: CartItem) => dispatch({ type: "add", item }), []);
  const setQuantity = useCallback((key: string, quantity: number) => dispatch({ type: "qty", key, quantity }), []);
  const remove = useCallback((key: string) => dispatch({ type: "remove", key }), []);
  const clear = useCallback(() => dispatch({ type: "clear" }), []);

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      count: items.reduce((n, i) => n + i.quantity, 0),
      subtotal: items.reduce((n, i) => n + i.quantity * i.unitPrice, 0),
      hydrated,
      add,
      setQuantity,
      remove,
      clear,
    }),
    [items, hydrated, add, setQuantity, remove, clear],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
