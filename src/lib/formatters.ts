import { MarketColorState, StockQuote } from "@/types/market";

export const VN_TIMEZONE = "Asia/Ho_Chi_Minh";

export function getPriceState(
  price: number,
  refPrice: number,
  ceilPrice?: number,
  floorPrice?: number
): MarketColorState {
  if (ceilPrice && price >= ceilPrice - 0.01) return "ceil";
  if (floorPrice && price <= floorPrice + 0.01) return "floor";
  const pct = refPrice > 0 ? ((price - refPrice) / refPrice) * 100 : 0;
  if (pct >= 6.4) return "ceil";
  if (pct <= -6.4) return "floor";
  if (Math.abs(pct) < 0.05) return "ref";
  return pct > 0 ? "up" : "down";
}

export function getStockState(stock: StockQuote): MarketColorState {
  return getPriceState(stock.price, stock.refPrice, stock.ceilPrice, stock.floorPrice);
}

export function getStateTextClass(state: MarketColorState): string {
  switch (state) {
    case "ceil":
      return "text-purple-400";
    case "up":
      return "text-emerald-400";
    case "ref":
      return "text-amber-400";
    case "down":
      return "text-rose-400";
    case "floor":
      return "text-cyan-400";
  }
}

export function getStatePillClasses(state: MarketColorState): string {
  switch (state) {
    case "ceil":
      return "bg-purple-500/20 border-purple-400/50 text-purple-300 hover:bg-purple-500/35 hover:border-purple-300 shadow-[0_0_8px_rgba(192,132,252,0.22)]";
    case "up":
      return "bg-emerald-500/15 border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/30 hover:border-emerald-400";
    case "ref":
      return "bg-amber-500/15 border-amber-500/40 text-amber-300 hover:bg-amber-500/30 hover:border-amber-400";
    case "down":
      return "bg-rose-500/15 border-rose-500/40 text-rose-300 hover:bg-rose-500/30 hover:border-rose-400";
    case "floor":
      return "bg-cyan-500/20 border-cyan-400/50 text-cyan-300 hover:bg-cyan-500/35 hover:border-cyan-300 shadow-[0_0_8px_rgba(34,211,238,0.22)]";
  }
}

export function formatPrice(price: number): string {
  if (!Number.isFinite(price)) return "--";
  return price.toFixed(2);
}

export function formatSignedPct(pct: number): string {
  if (!Number.isFinite(pct)) return "0.0%";
  const sign = pct > 0 ? "+" : "";
  return `${sign}${pct.toFixed(1)}%`;
}

export function formatSignedPct2(pct: number): string {
  if (!Number.isFinite(pct)) return "0.00%";
  const sign = pct > 0 ? "+" : "";
  return `${sign}${pct.toFixed(2)}%`;
}

export function formatVolume(vol: number): string {
  if (!Number.isFinite(vol) || vol <= 0) return "0";
  if (vol >= 1_000_000) return `${(vol / 1_000_000).toFixed(2)}M`;
  if (vol >= 1_000) return `${(vol / 1_000).toFixed(0)}K`;
  return String(Math.round(vol));
}

export function formatVolumePrecise(vol: number): string {
  if (!Number.isFinite(vol) || vol <= 0) return "0";
  if (vol >= 1_000_000) return `${(vol / 1_000_000).toFixed(2)}M`;
  if (vol >= 1_000) return `${(vol / 1_000).toFixed(1)}K`;
  return String(Math.round(vol));
}

export function formatBillion(val: number, signed = false): string {
  if (!Number.isFinite(val)) return "0 Tỷ";
  const sign = signed && val > 0 ? "+" : "";
  if (Math.abs(val) < 1 && Math.abs(val) > 0) {
    return `${sign}${Math.round(val * 1000)} Tr`;
  }
  return `${sign}${val.toFixed(1)} Tỷ`;
}

export function formatTimeHMS(date: Date = new Date()): string {
  return date.toLocaleTimeString("vi-VN", {
    timeZone: VN_TIMEZONE,
    hour12: false,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

export function formatTimeHM(date: Date = new Date()): string {
  return date.toLocaleTimeString("vi-VN", {
    timeZone: VN_TIMEZONE,
    hour12: false,
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function getVNDateKey(date: Date = new Date()): string {
  return date.toLocaleDateString("en-CA", {
    timeZone: VN_TIMEZONE,
  }); // YYYY-MM-DD in GMT+7
}
