import {
  SECTOR_MAP,
  STOCK_SEED_MAP,
  StockSeed,
  VN_STOCK_UNIVERSE,
} from "@/data/vnUniverse";
import {
  formatTimeHM,
  formatTimeHMS,
  getPriceState,
  getVNDateKey,
} from "@/lib/formatters";
import {
  CandlePoint,
  DerivativesState,
  MarketBreadth,
  MarketSnapshot,
  StockQuote,
  Timeframe,
  WhaleOrder,
} from "@/types/market";

const WHALE_SCAN_PRIORITY_SYMBOLS = [
  "SSI", "TCB", "FPT", "HDB", "VNM", "ACB", "BID", "VIC", "VHM", "HPG",
  "MWG", "VCB", "MBB", "CTG", "STB", "VPB", "SHB", "VCI", "VND", "VIX",
  "PNJ", "GEX", "GEE", "NVB", "NVL", "DIG", "DXG", "PDR", "KBC", "DGC",
  "BSR", "PVS", "PVD", "GAS", "PLX", "VJC", "HVN", "LPB", "EIB", "TPB",
  "VIB", "MSN", "GVR", "GMD", "HAH", "CTR", "VRE", "HCM", "MBS", "SHS",
  "HSG", "NKG", "NLG", "KDH", "IDC", "SZC", "CII", "CTD", "FRT", "POW",
];

let whalesCache: {
  at: number;
  sessionDate: string;
  source: "LIVE_1M" | "MOCK_SIMULATOR";
  orders: WhaleOrder[];
} | null = null;

interface VpsHistoryResponse {
  s?: string;
  t?: number[];
  o?: number[];
  h?: number[];
  l?: number[];
  c?: number[];
  v?: number[];
}

async function fetchVps1mHistory(symbol: string, from: number, to: number): Promise<VpsHistoryResponse | null> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 3500);
  try {
    const url = `https://histdatafeed.vps.com.vn/tradingview/history?symbol=${encodeURIComponent(
      symbol
    )}&resolution=1&from=${from}&to=${to}`;
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        Accept: "application/json",
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      },
      cache: "no-store",
    });
    if (!res.ok) return null;
    const json = (await res.json()) as VpsHistoryResponse;
    if (json && json.s === "ok" && Array.isArray(json.t) && json.t.length > 0) {
      return json;
    }
    return null;
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

export async function scanRealWhales1M(extraSymbols: string[] = []): Promise<{
  orders: WhaleOrder[];
  source: "LIVE_1M" | "MOCK_SIMULATOR";
  sessionDate: string;
  scannedCount: number;
}> {
  if (whalesCache && Date.now() - whalesCache.at < 15_000 && extraSymbols.length === 0) {
    return {
      orders: whalesCache.orders,
      source: whalesCache.source,
      sessionDate: whalesCache.sessionDate,
      scannedCount: WHALE_SCAN_PRIORITY_SYMBOLS.length,
    };
  }

  const symbolSet = new Set<string>([...extraSymbols.map((s) => s.toUpperCase()), ...WHALE_SCAN_PRIORITY_SYMBOLS]);
  const symbols = Array.from(symbolSet).slice(0, 64);

  const to = Math.floor(Date.now() / 1000);
  // Look back 4 days so weekends / pre-open still show the latest full VN trading session
  const from = to - 4 * 86400;

  const rawBySymbol: { symbol: string; data: VpsHistoryResponse }[] = [];
  const batchSize = 16;
  for (let i = 0; i < symbols.length; i += batchSize) {
    const batch = symbols.slice(i, i + batchSize);
    const results = await Promise.all(
      batch.map(async (sym) => {
        const data = await fetchVps1mHistory(sym, from, to);
        return data ? { symbol: sym, data } : null;
      })
    );
    for (const r of results) {
      if (r) rawBySymbol.push(r);
    }
  }

  if (rawBySymbol.length === 0) {
    const fallbackStocks = generateSimulatedStocks();
    const fallbackOrders = generateInitialWhales(fallbackStocks);
    return {
      orders: fallbackOrders,
      source: "MOCK_SIMULATOR",
      sessionDate: getVNDateKey(),
      scannedCount: 0,
    };
  }

  // Find the most recent Vietnam trading date (GMT+7) present across returned 1m bars
  let latestTimestamp = 0;
  for (const entry of rawBySymbol) {
    const tsArr = entry.data.t;
    if (tsArr && tsArr.length > 0) {
      const lastT = tsArr[tsArr.length - 1];
      if (lastT > latestTimestamp) latestTimestamp = lastT;
    }
  }

  const latestSessionDate = latestTimestamp > 0 ? getVNDateKey(new Date(latestTimestamp * 1000)) : getVNDateKey();
  const orders: WhaleOrder[] = [];

  for (const { symbol, data } of rawBySymbol) {
    const tArr = data.t ?? [];
    const oArr = data.o ?? [];
    const hArr = data.h ?? [];
    const lArr = data.l ?? [];
    const cArr = data.c ?? [];
    const vArr = data.v ?? [];

    for (let i = 0; i < tArr.length; i++) {
      const tsMs = tArr[i] * 1000;
      const d = new Date(tsMs);
      if (getVNDateKey(d) !== latestSessionDate) continue;

      const close = Number(cArr[i]);
      const open = Number(oArr[i]);
      const high = Number(hArr[i]);
      const low = Number(lArr[i]);
      const vol = Number(vArr[i]);
      if (!Number.isFinite(close) || !Number.isFinite(vol) || close <= 0 || vol <= 0) continue;

      const valueBillion = (vol * close) / 1_000_000;
      if (valueBillion < 3.0) continue;

      let side: "BUY" | "SELL";
      if (close > open) {
        side = "BUY";
      } else if (close < open) {
        side = "SELL";
      } else if (i > 0 && Number.isFinite(Number(cArr[i - 1])) && close !== Number(cArr[i - 1])) {
        side = close > Number(cArr[i - 1]) ? "BUY" : "SELL";
      } else {
        const mid = (high + low) / 2;
        side = close >= mid ? "BUY" : "SELL";
      }

      orders.push({
        id: `1m-${symbol}-${tArr[i]}`,
        time: formatTimeHMS(d),
        timestamp: tsMs,
        symbol,
        side,
        volume: Math.round(vol),
        price: Number(close.toFixed(2)),
        valueBillion: Number(valueBillion.toFixed(2)),
        isHuge500k: vol >= 500_000,
      });
    }
  }

  orders.sort((a, b) => {
    if (b.timestamp !== a.timestamp) return b.timestamp - a.timestamp;
    return b.valueBillion - a.valueBillion;
  });

  const sliced = orders.slice(0, 350);
  whalesCache = {
    at: Date.now(),
    sessionDate: latestSessionDate,
    source: "LIVE_1M",
    orders: sliced,
  };

  return {
    orders: sliced,
    source: "LIVE_1M",
    sessionDate: latestSessionDate,
    scannedCount: rawBySymbol.length,
  };
}

// Deterministic pseudo-random helper so SSR & simulator stay smooth and realistic
function seededNoise(seedStr: string, salt = 0): number {
  let h = 2166136261 ^ salt;
  for (let i = 0; i < seedStr.length; i++) {
    h ^= seedStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return ((h >>> 0) % 10000) / 10000;
}

function roundPrice(val: number): number {
  if (val < 10) return Math.round(val * 100) / 100;
  if (val < 50) return Math.round(val * 20) / 20; // 0.05 step
  return Math.round(val * 10) / 10; // 0.10 step
}

function getExchangeBand(exchange: "HOSE" | "HNX" | "UPCOM"): number {
  if (exchange === "HNX") return 0.1;
  if (exchange === "UPCOM") return 0.15;
  return 0.07;
}

function computeOrderFlow(
  valueBillion: number,
  changePct: number,
  symbol: string
): {
  activeBuyPct: number;
  whaleBuyBillion: number;
  whaleSellBillion: number;
  instBuyBillion: number;
  instSellBillion: number;
  retailBuyBillion: number;
  retailSellBillion: number;
  foreignNetBillion: number;
} {
  const n = seededNoise(symbol, 73);
  const rawBuy = 50 + changePct * 6.5 + (n - 0.5) * 14;
  const activeBuyPct = Math.max(15, Math.min(88, Math.round(rawBuy)));
  const buyRatio = activeBuyPct / 100;

  const total = Math.max(0.5, valueBillion);
  const whaleShare = 0.28 + n * 0.14;
  const instShare = 0.34;
  const retailShare = Math.max(0.15, 1 - whaleShare - instShare);

  const whaleTotal = total * whaleShare;
  const instTotal = total * instShare;
  const retailTotal = total * retailShare;

  const whaleBuyBias = Math.max(0.1, Math.min(0.92, buyRatio + (changePct > 0 ? 0.06 : -0.06)));
  const instBuyBias = Math.max(0.15, Math.min(0.88, buyRatio + 0.02));
  const retailBuyBias = Math.max(0.15, Math.min(0.85, 1 - buyRatio * 0.85));

  const foreignNetBillion = Number(
    ((n - 0.46) * total * 0.18 + (changePct > 1.5 ? total * 0.04 : 0)).toFixed(2)
  );

  return {
    activeBuyPct,
    whaleBuyBillion: Number((whaleTotal * whaleBuyBias).toFixed(2)),
    whaleSellBillion: Number((whaleTotal * (1 - whaleBuyBias)).toFixed(2)),
    instBuyBillion: Number((instTotal * instBuyBias).toFixed(2)),
    instSellBillion: Number((instTotal * (1 - instBuyBias)).toFixed(2)),
    retailBuyBillion: Number((retailTotal * retailBuyBias).toFixed(2)),
    retailSellBillion: Number((retailTotal * (1 - retailBuyBias)).toFixed(2)),
    foreignNetBillion,
  };
}

function buildQuoteFromValues(
  seed: StockSeed,
  price: number,
  refPrice: number,
  ceilPrice: number,
  floorPrice: number,
  volume: number,
  highPrice?: number,
  lowPrice?: number,
  foreignNetBillionOverride?: number
): StockQuote {
  const sector = SECTOR_MAP.get(seed.sectorId);
  const safeRef = refPrice > 0 ? refPrice : seed.basePrice;
  const safePrice = price > 0 ? price : safeRef;
  const change = Number((safePrice - safeRef).toFixed(2));
  const changePct = Number(((change / safeRef) * 100).toFixed(2));
  const valueBillion = Number(((volume * safePrice) / 1_000_000).toFixed(2));
  const rvol = seed.avgVol10d > 0 ? Math.round((volume / seed.avgVol10d) * 100) : 100;

  const hi = Math.max(safePrice, highPrice || safePrice * 1.012);
  const lo = Math.min(safePrice, lowPrice || safePrice * 0.985);
  const range = Math.max(0.05, hi - lo);
  const vsaRatio = Math.max(5, Math.min(98, Math.round(((safePrice - lo) / range) * 100)));
  const vsaLabel =
    vsaRatio >= 72
      ? "Cầu làm chủ"
      : vsaRatio >= 45
      ? "Cân bằng"
      : "Áp lực cung";

  const n = seededNoise(seed.symbol, 17);
  const high52w = roundPrice(Math.max(hi, safePrice * (1.06 + n * 0.18)));
  const low52w = roundPrice(Math.min(lo, safePrice * (0.64 + n * 0.16)));

  const stage2 = Boolean(seed.stage2);
  const stage2Criteria = stage2 ? (seed.sepaScore && seed.sepaScore >= 85 ? 7 : 6) : Math.floor(2 + n * 3);
  const sepaScore = seed.sepaScore ?? Math.round(55 + n * 35);

  let signalType: "MONEY" | "MOMENT" | null = null;
  let signalScore = 0;
  if (changePct >= 0.4) {
    if (valueBillion >= 45 || rvol >= 125) {
      signalType = "MONEY";
      signalScore = changePct * 12 + Math.min(50, valueBillion / 5) + rvol * 0.25;
    } else if (changePct >= 0.8 || stage2) {
      signalType = "MOMENT";
      signalScore = changePct * 14 + sepaScore * 0.4;
    }
  }

  const flow = computeOrderFlow(valueBillion, changePct, seed.symbol);
  if (typeof foreignNetBillionOverride === "number" && Number.isFinite(foreignNetBillionOverride)) {
    flow.foreignNetBillion = Number(foreignNetBillionOverride.toFixed(2));
  }

  return {
    symbol: seed.symbol,
    name: seed.name,
    exchange: seed.exchange,
    sectorId: seed.sectorId,
    sectorName: sector?.name ?? "Khác",
    price: roundPrice(safePrice),
    refPrice: roundPrice(safeRef),
    ceilPrice: roundPrice(ceilPrice),
    floorPrice: roundPrice(floorPrice),
    change,
    changePct,
    volume: Math.round(volume),
    avgVol10d: seed.avgVol10d,
    valueBillion,
    pe: seed.pe,
    pb: seed.pb,
    roe: seed.roe,
    stage2,
    stage2Criteria,
    sepaScore,
    high52w,
    low52w,
    signalType,
    signalScore: Number(signalScore.toFixed(1)),
    rvol,
    vsaRatio,
    vsaLabel,
    ...flow,
  };
}

export function computeBreadth(stocks: StockQuote[]): MarketBreadth {
  let ceil = 0;
  let up = 0;
  let ref = 0;
  let down = 0;
  let floor = 0;

  for (const s of stocks) {
    const st = getPriceState(s.price, s.refPrice, s.ceilPrice, s.floorPrice);
    if (st === "ceil") ceil++;
    else if (st === "up") up++;
    else if (st === "ref") ref++;
    else if (st === "down") down++;
    else floor++;
  }

  return { ceil, up, ref, down, floor, total: stocks.length };
}

function extrapolateFullMarketBreadth(universeBreadth: MarketBreadth): MarketBreadth {
  const scale = 1600 / Math.max(1, universeBreadth.total);
  const ceil = Math.max(3, Math.round(universeBreadth.ceil * scale * 0.6));
  const up = Math.round(universeBreadth.up * scale * 0.92);
  const down = Math.round(universeBreadth.down * scale * 0.95);
  const floor = Math.max(2, Math.round(universeBreadth.floor * scale * 0.6));
  const ref = Math.max(50, 1600 - ceil - up - down - floor);
  return { ceil, up, ref, down, floor, total: 1600 };
}

interface VpsBoardItem {
  sym?: string;
  c?: number | string;
  f?: number | string;
  r?: number | string;
  lastPrice?: number | string;
  lot?: number | string;
  highPrice?: number | string;
  lowPrice?: number | string;
  fBVol?: number | string;
  fBValue?: number | string;
  fSVol?: number | string;
  fSVolume?: number | string;
  fSValue?: number | string;
}

interface VpsIndexDetail {
  mc?: string;
  cIndex?: number;
  oIndex?: number;
  vol?: number;
  value?: number;
  time?: string;
  status?: string;
  ot?: string;
}

async function fetchVpsIndices(): Promise<{ vnIndex: VpsIndexDetail | null; vn30: VpsIndexDetail | null }> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 3500);
  try {
    const res = await fetch("https://bgapidatafeed.vps.com.vn/getlistindexdetail/10,11", {
      signal: controller.signal,
      headers: {
        Accept: "application/json",
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      },
      cache: "no-store",
    });
    if (!res.ok) return { vnIndex: null, vn30: null };
    const arr = (await res.json()) as VpsIndexDetail[];
    if (!Array.isArray(arr)) return { vnIndex: null, vn30: null };
    return {
      vnIndex: arr.find((x) => String(x.mc) === "10") ?? null,
      vn30: arr.find((x) => String(x.mc) === "11") ?? null,
    };
  } catch {
    return { vnIndex: null, vn30: null };
  } finally {
    clearTimeout(timeout);
  }
}

async function fetchVpsChunk(symbols: string[]): Promise<VpsBoardItem[]> {
  const url = `https://bgapidatafeed.vps.com.vn/getliststockdata/${symbols.join(",")}`;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 3500);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        Accept: "application/json",
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      },
      cache: "no-store",
    });
    if (!res.ok) return [];
    const json = await res.json();
    return Array.isArray(json) ? (json as VpsBoardItem[]) : [];
  } catch {
    return [];
  } finally {
    clearTimeout(timeout);
  }
}

function generateSimulatedStocks(): StockQuote[] {
  // Subtle time bucket so values feel fresh yet cohesive across refreshes
  const timeBucket = Math.floor(Date.now() / 15000);
  const featuredStrong = new Set(["PNJ", "VVS", "NVB", "LPB", "HAH", "DGC", "FPT", "MBS", "TIG", "CTR", "GEE", "HSL"]);
  const featuredWeak = new Set(["VRE", "NVL", "BMI", "STK", "POW", "HBC"]);

  return VN_STOCK_UNIVERSE.map((seed) => {
    const band = getExchangeBand(seed.exchange);
    const refPrice = seed.basePrice;
    const ceilPrice = roundPrice(refPrice * (1 + band));
    const floorPrice = roundPrice(refPrice * (1 - band));

    const n1 = seededNoise(seed.symbol, 11);
    const n2 = seededNoise(seed.symbol, timeBucket % 97);

    let pct: number;
    if (featuredStrong.has(seed.symbol)) {
      pct = 1.6 + n1 * 4.8 + (n2 - 0.5) * 0.6;
      if (seed.symbol === "PNJ" || seed.symbol === "VVS") {
        pct = Math.min(band * 100, 6.6 + n1 * 0.5);
      }
    } else if (featuredWeak.has(seed.symbol)) {
      pct = -(0.8 + n1 * 3.2) + (n2 - 0.5) * 0.4;
    } else {
      // Skew slightly bullish (~60% green, 18% ref, 22% red) like active market
      const dist = (n1 - 0.36) * 5.2 + (n2 - 0.5) * 0.5;
      pct = Math.abs(dist) < 0.25 ? 0 : dist;
    }

    pct = Math.max(-band * 100, Math.min(band * 100, pct));
    const price = roundPrice(Math.max(floorPrice, Math.min(ceilPrice, refPrice * (1 + pct / 100))));

    const volMultiplier =
      0.45 + n1 * 1.15 + (Math.abs(pct) > 2.5 ? 0.55 : 0) + (n2 * 0.25);
    const volume = Math.round(seed.avgVol10d * volMultiplier);

    return buildQuoteFromValues(
      seed,
      price,
      refPrice,
      ceilPrice,
      floorPrice,
      volume,
      Math.max(price, roundPrice(refPrice * (1 + Math.max(0, pct + 0.6) / 100))),
      Math.min(price, roundPrice(refPrice * (1 + Math.min(0, pct - 0.5) / 100)))
    );
  });
}

function generateInitialWhales(stocks: StockQuote[]): WhaleOrder[] {
  const liquid = [...stocks]
    .sort((a, b) => b.valueBillion - a.valueBillion)
    .slice(0, 24);
  const now = Date.now();
  const orders: WhaleOrder[] = [];

  for (let i = 0; i < 16; i++) {
    const stock = liquid[i % liquid.length];
    const n = seededNoise(stock.symbol, 200 + i);
    const ts = now - i * 60000;
    const d = new Date(ts);
    const time = formatTimeHMS(d);

    const side: "BUY" | "SELL" =
      stock.changePct >= 0
        ? n > 0.32
          ? "BUY"
          : "SELL"
        : n > 0.62
        ? "BUY"
        : "SELL";

    const targetBillion = 3.1 + n * 14.5;
    const rawShares = (targetBillion * 1_000_000) / Math.max(1, stock.price);
    const volume = Math.max(20000, Math.round(rawShares / 1000) * 1000);
    const valueBillion = Number(((volume * stock.price) / 1_000_000).toFixed(2));

    orders.push({
      id: `wh-${ts}-${i}`,
      time,
      timestamp: ts,
      symbol: stock.symbol,
      side,
      volume,
      price: stock.price,
      valueBillion,
      isHuge500k: volume >= 500_000,
    });
  }

  return orders;
}

function buildDerivativesState(
  f1mHist: VpsHistoryResponse | null,
  vn30Index: VpsIndexDetail | null
): DerivativesState {
  const tArr = f1mHist?.t ?? [];
  const oArr = f1mHist?.o ?? [];
  const hArr = f1mHist?.h ?? [];
  const lArr = f1mHist?.l ?? [];
  const cArr = f1mHist?.c ?? [];
  const vArr = f1mHist?.v ?? [];

  if (tArr.length >= 5) {
    const latestDate = getVNDateKey(new Date(tArr[tArr.length - 1] * 1000));
    let prevSessionClose = 0;
    const sessionIndices: number[] = [];

    for (let i = 0; i < tArr.length; i++) {
      const dKey = getVNDateKey(new Date(tArr[i] * 1000));
      if (dKey === latestDate) {
        sessionIndices.push(i);
      } else {
        const cVal = Number(cArr[i]);
        if (Number.isFinite(cVal) && cVal > 500) prevSessionClose = cVal;
      }
    }

    if (sessionIndices.length > 0) {
      const lastIdx = sessionIndices[sessionIndices.length - 1];
      const firstIdx = sessionIndices[0];
      const price = Number(Number(cArr[lastIdx]).toFixed(1));
      const refPrice =
        prevSessionClose > 500
          ? Number(prevSessionClose.toFixed(1))
          : Number(Number(oArr[firstIdx]).toFixed(1));

      let high = price;
      let low = price;
      let totalVol = 0;
      let longVol = 0;
      let shortVol = 0;

      for (const idx of sessionIndices) {
        const hi = Number(hArr[idx]);
        const lo = Number(lArr[idx]);
        const op = Number(oArr[idx]);
        const cl = Number(cArr[idx]);
        const vol = Number(vArr[idx] || 0);
        if (hi > high) high = hi;
        if (lo < low) low = lo;
        totalVol += vol;
        if (cl > op) longVol += vol;
        else if (cl < op) shortVol += vol;
        else if (idx > 0 && cl >= Number(cArr[idx - 1])) longVol += vol * 0.55;
        else shortVol += vol * 0.55;
      }

      const change = Number((price - refPrice).toFixed(1));
      const changePct = Number(((change / Math.max(1, refPrice)) * 100).toFixed(2));
      const vn30Spot =
        vn30Index?.cIndex && vn30Index.cIndex > 500
          ? Number(vn30Index.cIndex.toFixed(2))
          : Number((price - 1.5).toFixed(2));
      const basis = Number((price - vn30Spot).toFixed(2));

      const volSum = Math.max(1, longVol + shortVol);
      const longPct = Math.max(15, Math.min(85, Math.round((longVol / volSum) * 100)));
      const shortPct = 100 - longPct;
      const status: DerivativesState["status"] =
        longPct >= 56 ? "LONG MẠNH" : shortPct >= 56 ? "SHORT MẠNH" : "GIẰNG CO";

      // Downsample session 1m bars to ~36 smooth points for the sparkline
      const wavePoints: { time: string; value: number }[] = [];
      const stride = Math.max(1, Math.floor(sessionIndices.length / 36));
      for (let k = 0; k < sessionIndices.length; k += stride) {
        const idx = sessionIndices[k];
        wavePoints.push({
          time: formatTimeHM(new Date(tArr[idx] * 1000)),
          value: Number(Number(cArr[idx]).toFixed(1)),
        });
      }
      if (wavePoints[wavePoints.length - 1]?.value !== price) {
        wavePoints.push({
          time: formatTimeHM(new Date(tArr[lastIdx] * 1000)),
          value: price,
        });
      }

      return {
        symbol: "VN30F1M",
        price,
        refPrice,
        change,
        changePct,
        vn30Spot,
        basis,
        status,
        longPct,
        shortPct,
        contractVolume: Math.round(totalVol),
        rangePoints: Number(Math.max(0.5, high - low).toFixed(1)),
        high: Number(high.toFixed(1)),
        low: Number(low.toFixed(1)),
        intradayWave: wavePoints,
      };
    }
  }

  // Fallback simulator state if VPS history is unreachable
  const refPrice = vn30Index?.oIndex && vn30Index.oIndex > 500 ? Number(vn30Index.oIndex.toFixed(1)) : 1754.0;
  const price =
    vn30Index?.cIndex && vn30Index.cIndex > 500
      ? Number(vn30Index.cIndex.toFixed(1))
      : Number((refPrice + 3.2 + Math.sin(Date.now() / 20000) * 1.4).toFixed(1));
  const change = Number((price - refPrice).toFixed(1));
  const changePct = Number(((change / refPrice) * 100).toFixed(2));
  const vn30Spot =
    vn30Index?.cIndex && vn30Index.cIndex > 500
      ? Number(vn30Index.cIndex.toFixed(2))
      : Number((price - (change > 2 ? 1.8 : -0.6)).toFixed(1));
  const basis = Number((price - vn30Spot).toFixed(2));

  const longPct = Math.max(28, Math.min(76, Math.round(50 + change * 2.4)));
  const shortPct = 100 - longPct;
  const status: DerivativesState["status"] =
    longPct >= 58 ? "LONG MẠNH" : shortPct >= 58 ? "SHORT MẠNH" : "GIẰNG CO";

  const high = Number((price + 2.1).toFixed(1));
  const low = Number((price - 3.3).toFixed(1));
  const rangePoints = Number(Math.max(1.2, high - low).toFixed(1));
  const contractVolume = 124500 + Math.round((Date.now() / 3000) % 5000);

  const intradayWave = [];
  const now = Date.now();
  for (let i = 23; i >= 0; i--) {
    const t = new Date(now - i * 60_000);
    const label = formatTimeHM(t);
    const waveDelta = Math.sin(i * 0.55) * 1.1 + (23 - i) * ((price - refPrice) / 24);
    const cursor = i === 0 ? price : Number((refPrice + waveDelta).toFixed(1));
    intradayWave.push({ time: label, value: cursor });
  }

  return {
    symbol: "VN30F1M",
    price,
    refPrice,
    change,
    changePct,
    vn30Spot,
    basis,
    status,
    longPct,
    shortPct,
    contractVolume,
    rangePoints,
    high,
    low,
    intradayWave,
  };
}

export async function getMarketSnapshot(preferMock = false): Promise<MarketSnapshot> {
  if (!preferMock) {
    try {
      const symbols = VN_STOCK_UNIVERSE.map((s) => s.symbol);
      const chunks: string[][] = [];
      for (let i = 0; i < symbols.length; i += 45) {
        chunks.push(symbols.slice(i, i + 45));
      }

      const toSec = Math.floor(Date.now() / 1000);
      const fromSec = toSec - 4 * 86400;

      const [boardChunks, f1mHist, indices] = await Promise.all([
        Promise.all(chunks.map((c) => fetchVpsChunk(c))),
        fetchVps1mHistory("VN30F1M", fromSec, toSec),
        fetchVpsIndices(),
      ]);

      const flat = boardChunks.flat();
      const liveMap = new Map<string, VpsBoardItem>();
      for (const item of flat) {
        if (item.sym) liveMap.set(item.sym.toUpperCase(), item);
      }

      // Verify we actually received meaningful live prices (at least 40% of universe)
      let validCount = 0;
      for (const seed of VN_STOCK_UNIVERSE) {
        const live = liveMap.get(seed.symbol);
        if (live && (Number(live.lastPrice ?? 0) > 0 || Number(live.r ?? 0) > 0)) {
          validCount++;
        }
      }

      if (validCount >= Math.floor(VN_STOCK_UNIVERSE.length * 0.4)) {
        const stocks = VN_STOCK_UNIVERSE.map((seed) => {
          const live = liveMap.get(seed.symbol);
          const band = getExchangeBand(seed.exchange);
          const ref = Number(live?.r) > 0 ? Number(live?.r) : seed.basePrice;
          const last = Number(live?.lastPrice) > 0 ? Number(live?.lastPrice) : ref;
          const ceil = Number(live?.c) > 0 ? Number(live?.c) : roundPrice(ref * (1 + band));
          const floor = Number(live?.f) > 0 ? Number(live?.f) : roundPrice(ref * (1 - band));
          // VPS `lot` is in units of 10 shares on HOSE/HNX board feed
          const vol = Number(live?.lot) > 0 ? Number(live?.lot) * 10 : Math.round(seed.avgVol10d * 0.35);
          const highNum = Number(live?.highPrice);
          const lowNum = Number(live?.lowPrice);

          // Real foreign net value (Billion VND) from VPS fBValue & fSValue (or fBVol & fSVolume)
          let fNetBillion: number | undefined;
          const fBVal = Number(live?.fBValue);
          const fSVal = Number(live?.fSValue);
          if (Number.isFinite(fBVal) && Number.isFinite(fSVal) && (fBVal > 0 || fSVal > 0)) {
            fNetBillion = (fBVal - fSVal) / 1_000_000;
          } else {
            const fBV = Number(live?.fBVol);
            const fSV = Number(live?.fSVolume ?? live?.fSVol);
            if (Number.isFinite(fBV) && Number.isFinite(fSV) && (fBV > 0 || fSV > 0)) {
              fNetBillion = ((fBV - fSV) * 10 * last) / 1_000_000;
            }
          }

          return buildQuoteFromValues(
            seed,
            last,
            ref,
            ceil,
            floor,
            vol,
            Number.isFinite(highNum) && highNum > 0 ? highNum : undefined,
            Number.isFinite(lowNum) && lowNum > 0 ? lowNum : undefined,
            fNetBillion
          );
        });

        const universeBreadth = computeBreadth(stocks);
        const cachedWhales = whalesCache && Date.now() - whalesCache.at < 60_000 ? whalesCache.orders : [];
        return {
          timestamp: new Date().toISOString(),
          source: "LIVE_API",
          sourceDetail: `VPS Live Feed (${validCount}/${VN_STOCK_UNIVERSE.length} mã)`,
          stocks,
          universeBreadth,
          fullMarketBreadth: extrapolateFullMarketBreadth(universeBreadth),
          derivatives: buildDerivativesState(f1mHist, indices.vn30),
          whales: cachedWhales,
        };
      }
    } catch {
      // Fall through cleanly to simulator
    }
  }

  const stocks = generateSimulatedStocks();
  const universeBreadth = computeBreadth(stocks);

  return {
    timestamp: new Date().toISOString(),
    source: "MOCK_SIMULATOR",
    sourceDetail: "Mock Live Simulator (Auto-fallback ngoài giờ / offline)",
    stocks,
    universeBreadth,
    fullMarketBreadth: extrapolateFullMarketBreadth(universeBreadth),
    derivatives: buildDerivativesState(null, null),
    whales: generateInitialWhales(stocks),
  };
}

function mapTimeframeToVpsResolution(tf: Timeframe): { resolution: string; lookbackSec: number; stepSec: number } {
  switch (tf) {
    case "1m":
      return { resolution: "1", lookbackSec: 60 * 60 * 6, stepSec: 60 };
    case "5m":
      return { resolution: "5", lookbackSec: 60 * 60 * 24 * 3, stepSec: 300 };
    case "15m":
      return { resolution: "15", lookbackSec: 60 * 60 * 24 * 7, stepSec: 900 };
    case "1H":
      return { resolution: "60", lookbackSec: 60 * 60 * 24 * 30, stepSec: 3600 };
    case "1D":
    default:
      return { resolution: "D", lookbackSec: 60 * 60 * 24 * 260, stepSec: 86400 };
  }
}

export async function getSymbolCandles(
  symbol: string,
  tf: Timeframe,
  anchorPrice?: number
): Promise<{ candles: CandlePoint[]; source: "LIVE_API" | "MOCK_SIMULATOR" }> {
  const upper = symbol.toUpperCase();
  const { resolution, lookbackSec, stepSec } = mapTimeframeToVpsResolution(tf);
  const to = Math.floor(Date.now() / 1000);
  const from = to - lookbackSec;

  // Attempt live VPS TradingView UDF history endpoint
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3500);
    const url = `https://histdatafeed.vps.com.vn/tradingview/history?symbol=${encodeURIComponent(
      upper
    )}&resolution=${resolution}&from=${from}&to=${to}`;
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        Accept: "application/json",
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      },
      cache: "no-store",
    });
    clearTimeout(timeout);

    if (res.ok) {
      const data = await res.json();
      if (data && data.s === "ok" && Array.isArray(data.t) && data.t.length >= 15) {
        const candles: CandlePoint[] = [];
        for (let i = 0; i < data.t.length; i++) {
          const open = Number(data.o[i]);
          const high = Number(data.h[i]);
          const low = Number(data.l[i]);
          const close = Number(data.c[i]);
          const volume = Number(data.v?.[i] ?? 0);
          if (Number.isFinite(open) && Number.isFinite(close) && open > 0 && close > 0) {
            candles.push({
              time: Number(data.t[i]),
              open,
              high,
              low,
              close,
              volume,
            });
          }
        }
        if (candles.length >= 15) {
          return { candles, source: "LIVE_API" };
        }
      }
    }
  } catch {
    // Fallback to simulated candles
  }

  // Generate realistic OHLCV series ending cleanly at anchorPrice
  const seed = STOCK_SEED_MAP.get(upper);
  const targetClose =
    anchorPrice && anchorPrice > 0
      ? anchorPrice
      : upper === "VN30F1M"
      ? 1757.2
      : seed?.basePrice ?? 28.5;
  const baseVol = upper === "VN30F1M" ? 1800 : (seed?.avgVol10d ?? 1500000) / (tf === "1D" ? 1 : 18);

  const count = tf === "1D" ? 140 : 110;
  const volScale = tf === "1D" ? 0.022 : tf === "1H" ? 0.011 : tf === "15m" ? 0.006 : 0.003;

  // Generate a backward random walk anchored at targetClose, then reverse
  const rawCloses: number[] = new Array(count);
  rawCloses[count - 1] = targetClose;
  const trendBias = seed?.stage2 ? 0.0014 : 0.0002;

  for (let i = count - 2; i >= 0; i--) {
    const n = seededNoise(`${upper}-${tf}`, i * 13 + 7);
    const wave = Math.sin(i * 0.14) * volScale * 0.35;
    const stepReturn = (n - 0.5) * 2 * volScale + trendBias + wave;
    rawCloses[i] = Math.max(targetClose * 0.45, rawCloses[i + 1] / (1 + stepReturn));
  }

  const candles: CandlePoint[] = [];
  // Align timestamps strictly ascending
  const endTime = Math.floor(Date.now() / 1000);
  for (let i = 0; i < count; i++) {
    const t = endTime - (count - 1 - i) * stepSec;
    const open = i === 0 ? rawCloses[0] * 0.996 : rawCloses[i - 1];
    const close = rawCloses[i];
    const wickN1 = seededNoise(`${upper}-w1`, i * 19 + 3);
    const wickN2 = seededNoise(`${upper}-w2`, i * 29 + 5);
    const high = Math.max(open, close) * (1 + wickN1 * volScale * 0.75);
    const low = Math.min(open, close) * (1 - wickN2 * volScale * 0.75);
    const bodyBoost = Math.abs(close - open) / Math.max(0.01, open) / volScale;
    const volume = Math.round(baseVol * (0.45 + wickN1 * 1.1 + bodyBoost * 0.75));

    candles.push({
      time: t,
      open: Number(open.toFixed(2)),
      high: Number(high.toFixed(2)),
      low: Number(low.toFixed(2)),
      close: Number(close.toFixed(2)),
      volume,
    });
  }

  return { candles, source: "MOCK_SIMULATOR" };
}
