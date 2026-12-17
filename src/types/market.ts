export type MarketColorState = "ceil" | "up" | "ref" | "down" | "floor";

export interface StockQuote {
  symbol: string;
  name: string;
  exchange: "HOSE" | "HNX" | "UPCOM";
  sectorId: string;
  sectorName: string;
  price: number; // in thousand VND (e.g., 27.60 = 27,600 VND)
  refPrice: number;
  ceilPrice: number;
  floorPrice: number;
  change: number;
  changePct: number;
  volume: number; // shares
  avgVol10d: number;
  valueBillion: number; // Tỷ VND
  pe: number | null;
  pb: number | null;
  roe: number | null;
  stage2: boolean;
  stage2Criteria: number; // out of 7
  sepaScore: number; // 0-100
  high52w: number;
  low52w: number;
  signalType: "MONEY" | "MOMENT" | null;
  signalScore: number;
  rvol: number; // percentage e.g., 145%
  vsaRatio: number; // 0-100 close position
  vsaLabel: string;
  activeBuyPct: number; // 0-100
  whaleBuyBillion: number;
  whaleSellBillion: number;
  instBuyBillion: number;
  instSellBillion: number;
  retailBuyBillion: number;
  retailSellBillion: number;
  foreignNetBillion: number;
  lastTickDir?: "up" | "down" | null;
}

export interface MarketBreadth {
  ceil: number;
  up: number;
  ref: number;
  down: number;
  floor: number;
  total: number;
}

export interface SectorGroup {
  id: string;
  name: string;
  column: 0 | 1 | 2;
  avgChangePct: number;
  stocks: StockQuote[];
}

export interface WhaleOrder {
  id: string;
  time: string;
  timestamp: number;
  symbol: string;
  side: "BUY" | "SELL";
  volume: number;
  price: number;
  valueBillion: number;
  isHuge500k: boolean;
}

export interface IntradayWavePoint {
  time: string;
  value: number;
}

export interface DerivativesState {
  symbol: string;
  price: number;
  refPrice: number;
  change: number;
  changePct: number;
  vn30Spot: number;
  basis: number;
  status: "LONG MẠNH" | "SHORT MẠNH" | "GIẰNG CO";
  longPct: number;
  shortPct: number;
  contractVolume: number;
  rangePoints: number;
  high: number;
  low: number;
  intradayWave: IntradayWavePoint[];
}

export interface CandlePoint {
  time: number; // UNIX timestamp in seconds
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface MacroCompanyNews {
  symbol: string;
  title: string;
  time: string;
  sentiment: "pos" | "neg" | "neu";
}

export interface MacroSectorBrief {
  sectorId: string;
  sectorName: string;
  bias: "TÍCH CỰC" | "TRUNG TÍNH" | "THẬN TRỌNG";
  coreThesis: string;
  last24hCatalyst: string;
  companyNews: MacroCompanyNews[];
}

export interface MarketSnapshot {
  timestamp: string;
  source: "LIVE_API" | "MOCK_SIMULATOR";
  sourceDetail: string;
  stocks: StockQuote[];
  universeBreadth: MarketBreadth;
  fullMarketBreadth: MarketBreadth;
  derivatives: DerivativesState;
  whales: WhaleOrder[];
}

export type SortMetric = "VOL" | "GTGD" | "UP" | "DOWN";
export type Timeframe = "1m" | "5m" | "15m" | "1H" | "1D";
