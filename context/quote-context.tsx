"use client";

import React, { useState, useSyncExternalStore } from "react";

import { QuoteDetails, QuoteItem } from "@/lib/whatsapp";
import { Product } from "@/types";

// The quote list lives in localStorage so it survives reloads and is shared
// between tabs. Components read it through useSyncExternalStore.

type QuoteState = { items: QuoteItem[]; details: QuoteDetails };

const STORAGE_KEY = "clb-quote";
const EMPTY: QuoteState = { items: [], details: { name: "", location: "", note: "" } };

let state = EMPTY;
let loaded = false;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

function load() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    state = raw ? { ...EMPTY, ...JSON.parse(raw) } : EMPTY;
  } catch {
    state = EMPTY;
  }
}

function save(next: QuoteState) {
  state = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Storage can be unavailable (private mode); the list still works for this visit.
  }
  emit();
}

function onStorage(event: StorageEvent) {
  if (event.key !== STORAGE_KEY) return;
  load();
  emit();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (listeners.size === 1) window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.removeEventListener("storage", onStorage);
  };
}

function getSnapshot() {
  if (!loaded) {
    loaded = true;
    load();
  }
  return state;
}

const getServerSnapshot = () => EMPTY;

const actions = {
  add(item: Omit<QuoteItem, "quantity">, quantity = 1) {
    const existing = state.items.find((i) => i.id === item.id);
    const items = existing
      ? state.items.map((i) => (i.id === item.id ? { ...i, quantity: i.quantity + quantity } : i))
      : [...state.items, { ...item, quantity }];
    save({ ...state, items });
  },
  setQuantity(id: string, quantity: number) {
    const items =
      quantity < 1
        ? state.items.filter((i) => i.id !== id)
        : state.items.map((i) => (i.id === id ? { ...i, quantity } : i));
    save({ ...state, items });
  },
  remove(id: string) {
    save({ ...state, items: state.items.filter((i) => i.id !== id) });
  },
  setDetails(details: Partial<QuoteDetails>) {
    save({ ...state, details: { ...state.details, ...details } });
  },
  clear() {
    save({ items: [], details: { ...state.details, note: "" } });
  },
};

export function toQuoteItem(product: Product): Omit<QuoteItem, "quantity"> {
  return {
    id: product.id,
    slug: product.slug,
    name: product.name,
    price: product.price,
    image: product.image,
    category: product.category.label,
  };
}

interface QuoteContextType {
  open: boolean;
  setOpen: (open: boolean) => void;
}

const QuoteContext = React.createContext<QuoteContextType | null>(null);

interface Props {
  children: React.ReactNode;
}

export default function QuoteProvider({ children }: Props) {
  const [open, setOpen] = useState(false);
  return <QuoteContext value={{ open, setOpen }}>{children}</QuoteContext>;
}

export const useQuote = () => {
  const quoteContext = React.useContext(QuoteContext);

  if (!quoteContext) {
    throw new Error("useQuote has to be used within <QuoteProvider>");
  }

  const { items, details } = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  return { ...quoteContext, ...actions, items, details };
};
