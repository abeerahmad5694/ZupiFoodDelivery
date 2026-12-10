"use client";
import { createContext, useContext, useEffect, useState, ReactNode } from "react";

export type CartItem = {
  key: string;
  productId: number | null;
  dealId: number | null;
  name: string;
  image: string;
  sizeName: string;
  extras: { name: string; pricePaisa: number }[];
  unitPricePaisa: number;
  quantity: number;
};

type CartCtx = {
  items: CartItem[];
  add: (item: Omit<CartItem, "key">) => void;
  remove: (key: string) => void;
  updateQty: (key: string, qty: number) => void;
  clear: () => void;
  count: number;
  subtotalPaisa: number;
};

const Ctx = createContext<CartCtx | null>(null);
const STORAGE_KEY = "zupi_cart_v1";

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setItems(JSON.parse(raw));
    } catch {}
  }, []);
  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(items)); } catch {}
  }, [items]);

  const add = (item: Omit<CartItem, "key">) => {
    const key = `${item.productId ?? item.dealId ?? item.name}-${item.sizeName}-${item.extras.map(e => e.name).sort().join(",")}`;
    setItems(prev => {
      const ex = prev.find(i => i.key === key);
      if (ex) return prev.map(i => i.key === key ? { ...i, quantity: i.quantity + item.quantity } : i);
      return [...prev, { ...item, key }];
    });
  };
  const remove = (key: string) => setItems(prev => prev.filter(i => i.key !== key));
  const updateQty = (key: string, qty: number) => setItems(prev => qty <= 0 ? prev.filter(i => i.key !== key) : prev.map(i => i.key === key ? { ...i, quantity: qty } : i));
  const clear = () => setItems([]);
  const count = items.reduce((a, i) => a + i.quantity, 0);
  const subtotalPaisa = items.reduce((a, i) => a + i.unitPricePaisa * i.quantity, 0);
  return <Ctx.Provider value={{ items, add, remove, updateQty, clear, count, subtotalPaisa }}>{children}</Ctx.Provider>;
}
export function useCart() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useCart must be used within CartProvider");
  return c;
}
