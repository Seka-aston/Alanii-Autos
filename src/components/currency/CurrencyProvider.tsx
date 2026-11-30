"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { currencies, formatPrice, type Currency } from "@/lib/currency";

const KEY = "aa_currency";
const Ctx = createContext<{ currency: Currency; setCurrency: (c: Currency) => void }>({
  currency: "RWF",
  setCurrency: () => {},
});

export function CurrencyProvider({ children }: { children: React.ReactNode }) {
  const [currency, setState] = useState<Currency>("RWF");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(KEY) as Currency | null;
      // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrate from storage after mount
      if (saved && currencies.includes(saved)) setState(saved);
    } catch {}
  }, []);

  const setCurrency = (c: Currency) => {
    setState(c);
    try {
      localStorage.setItem(KEY, c);
    } catch {}
  };

  return <Ctx.Provider value={{ currency, setCurrency }}>{children}</Ctx.Provider>;
}

export const useCurrency = () => useContext(Ctx);

/** Server renders RWF; the client swaps to the visitor's chosen currency. */
export function Price({ rwf, className }: { rwf: number; className?: string }) {
  const { currency } = useCurrency();
  return (
    <span className={className} suppressHydrationWarning>
      {formatPrice(rwf, currency)}
    </span>
  );
}

export function CurrencySwitcher({ className }: { className?: string }) {
  const { currency, setCurrency } = useCurrency();
  return (
    <select
      aria-label="Currency"
      value={currency}
      onChange={(e) => setCurrency(e.target.value as Currency)}
      className={className ?? "rounded-full bg-ink-3 px-3 py-1.5 text-sm font-semibold text-white"}
    >
      {currencies.map((c) => (
        <option key={c} value={c}>
          {c}
        </option>
      ))}
    </select>
  );
}
