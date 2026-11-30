// All prices are stored in RWF. USD / CNY are display conversions only.
export const currencies = ["RWF", "USD", "CNY"] as const;
export type Currency = (typeof currencies)[number];

// Units of X per 1 RWF. TODO: move to admin settings or a daily FX job.
export const rates: Record<Currency, number> = {
  RWF: 1,
  USD: Number(process.env.NEXT_PUBLIC_RATE_USD ?? 0.00069),
  CNY: Number(process.env.NEXT_PUBLIC_RATE_CNY ?? 0.005),
};

export function formatPrice(rwf: number, currency: Currency = "RWF") {
  const value = rwf * rates[currency];
  const formatted = new Intl.NumberFormat("en-US", {
    maximumFractionDigits: currency === "RWF" ? 0 : value < 1000 ? 2 : 0,
  }).format(value);
  return currency === "RWF" ? `RWF ${formatted}` : `${currency} ${formatted}`;
}

/** "Under 10M" style short label for budget bands. */
export function shortRwf(rwf: number) {
  return rwf >= 1_000_000 ? `${rwf / 1_000_000}M` : `${Math.round(rwf / 1000)}K`;
}
