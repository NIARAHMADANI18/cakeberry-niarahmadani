import { useSyncExternalStore } from "react";
import { customCakePrice, type CustomCakeConfig } from "./custom-cake";

export type CartItem =
  | {
      key: string;
      kind: "product";
      productId: string;
      name: string;
      price: number;
      image: string;
      quantity: number;
    }
  | { key: string; kind: "custom"; config: CustomCakeConfig; quantity: number };

const STORAGE_KEY = "cakeberry-cart";
const EMPTY: CartItem[] = [];
let items: CartItem[] = EMPTY;
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    if (Array.isArray(parsed)) items = parsed as CartItem[];
  } catch {
    items = EMPTY;
  }
}

function commit(next: CartItem[]) {
  items = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // storage unavailable: the cart still works for this visit
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function itemUnitPrice(item: CartItem): number {
  return item.kind === "product" ? item.price : customCakePrice(item.config);
}

export function cartTotal(list: CartItem[]): number {
  return list.reduce((sum, i) => sum + itemUnitPrice(i) * i.quantity, 0);
}

export function cartCount(list: CartItem[]): number {
  return list.reduce((sum, i) => sum + i.quantity, 0);
}

export const cart = {
  addProduct(p: { id: string; name: string; price: number; image_url: string }, quantity = 1) {
    load();
    const existing = items.find((i) => i.kind === "product" && i.productId === p.id);
    if (existing) {
      commit(
        items.map((i) =>
          i === existing ? { ...i, quantity: Math.min(50, i.quantity + quantity) } : i,
        ),
      );
    } else {
      commit([
        ...items,
        {
          key: `p-${p.id}`,
          kind: "product",
          productId: p.id,
          name: p.name,
          price: p.price,
          image: p.image_url,
          quantity,
        },
      ]);
    }
  },
  addCustom(config: CustomCakeConfig) {
    load();
    commit([...items, { key: `c-${Date.now()}`, kind: "custom", config, quantity: 1 }]);
  },
  setQuantity(key: string, quantity: number) {
    load();
    const q = Math.max(1, Math.min(50, quantity));
    commit(items.map((i) => (i.key === key ? { ...i, quantity: q } : i)));
  },
  remove(key: string) {
    load();
    commit(items.filter((i) => i.key !== key));
  },
  clear() {
    load();
    commit([]);
  },
};

/** Cart contents; empty on the server and on the first client render, then the saved cart. */
export function useCart(): CartItem[] {
  return useSyncExternalStore(
    subscribe,
    () => {
      load();
      return items;
    },
    () => EMPTY,
  );
}
