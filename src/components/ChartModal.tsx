"use client";

import React, { useEffect, useRef, useState } from "react";
import { X, Waves, Loader2 } from "lucide-react";
import {
  CandlePoint,
  DerivativesState,
  StockQuote,
  Timeframe,
} from "@/types/market";
import {
  formatBillion,
  formatPrice,
  formatSignedPct2,
  formatVolume,
  getStateTextClass,
  getStockState,
} from "@/lib/formatters";

interface ChartModalProps {
  symbol: string;
  stock: StockQuote | null;
  derivatives: DerivativesState;
  onClose: () => void;
}

const TIMEFRAMES: Timeframe[] = ["1m", "5m", "15m", "1H", "1D"];

export default function ChartModal({
  symbol,
  stock,
  derivatives,
  onClose,
}: ChartModalProps) {
  const isDerivative = symbol === "VN30F1M";
  const [tf, setTf] = useState<Timeframe>(isDerivative ? "1m" : "1D");
  const [candles, setCandles] = useState<CandlePoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [candleSource, setCandleSource] = useState<"LIVE_API" | "MOCK_SIMULATOR">("MOCK_SIMULATOR");
  const [hoverCandle, setHoverCandle] = useState<CandlePoint | null>(null);

  const chartContainerRef = useRef<HTMLDivElement | null>(null);

  const displayPrice = isDerivative ? derivatives.price : stock?.price ?? 0;
  const displayChangePct = isDerivative ? derivatives.changePct : stock?.changePct ?? 0;
  const latestPriceRef = useRef<number>(displayPrice);
  latestPriceRef.current = displayPrice;
  const headerColorClass = isDerivative
    ? derivatives.change >= 0
      ? "text-emerald-400"
      : "text-rose-400"
    : stock
    ? getStateTextClass(getStockState(stock))
    : "text-emerald-400";

  // Escape key to close
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  // Fetch candles when symbol or tf changes
  useEffect(() => {
    let cancelled = false;
    async function loadCandles() {
      setLoading(true);
      try {
        const res = await fetch(
          `/api/candles?symbol=${encodeURIComponent(symbol)}&tf=${tf}&price=${latestPriceRef.current}`
        );
        if (!res.ok) throw new Error("Failed");
        const json = await res.json();
        if (!cancelled && Array.isArray(json.candles)) {
          setCandles(json.candles);
          setCandleSource(json.source || "MOCK_SIMULATOR");
          setHoverCandle(json.candles[json.candles.length - 1] ?? null);
        }
      } catch {
        if (!cancelled) setCandles([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    loadCandles();
    return () => {
      cancelled = true;
    };
  }, [symbol, tf]);

  // Render TradingView Lightweight Charts
  useEffect(() => {
    const container = chartContainerRef.current;
    if (!container || candles.length === 0) return;

    let disposed = false;
    let cleanupFn: (() => void) | null = null;

    import("lightweight-charts").then(({ createChart, ColorType, CrosshairMode }) => {
      if (disposed || !chartContainerRef.current) return;

      const chart = createChart(chartContainerRef.current, {
        layout: {
          background: { type: ColorType.Solid, color: "#09101d" },
          textColor: "#94a3b8",
          fontFamily: "'Fira Code', ui-monospace, monospace",
        },
        grid: {
          vertLines: { color: "rgba(30, 41, 59, 0.55)" },
          horzLines: { color: "rgba(30, 41, 59, 0.55)" },
        },
        crosshair: {
          mode: CrosshairMode.Normal,
          vertLine: { color: "rgba(56, 189, 248, 0.5)", labelBackgroundColor: "#0f172a" },
          horzLine: { color: "rgba(56, 189, 248, 0.5)", labelBackgroundColor: "#0f172a" },
        },
        rightPriceScale: {
          borderColor: "rgba(51, 65, 85, 0.7)",
        },
        timeScale: {
          borderColor: "rgba(51, 65, 85, 0.7)",
          timeVisible: tf !== "1D",
          secondsVisible: false,
        },
        width: chartContainerRef.current.clientWidth,
        height: 390,
      });

      const candleSeries = chart.addCandlestickSeries({
        upColor: "#10b981",
        downColor: "#ef4444",
        borderVisible: false,
        wickUpColor: "#34d399",
        wickDownColor: "#f87171",
      });

      const volumeSeries = chart.addHistogramSeries({
        priceFormat: { type: "volume" },
        priceScaleId: "",
      });

      volumeSeries.priceScale().applyOptions({
        scaleMargins: { top: 0.78, bottom: 0 },
      });

      const mappedCandles = candles.map((c) => ({
        time: c.time as unknown as import("lightweight-charts").UTCTimestamp,
        open: c.open,
        high: c.high,
        low: c.low,
        close: c.close,
      }));

      const mappedVolumes = candles.map((c) => ({
        time: c.time as unknown as import("lightweight-charts").UTCTimestamp,
        value: c.volume,
        color: c.close >= c.open ? "rgba(16, 185, 129, 0.42)" : "rgba(239, 68, 68, 0.42)",
      }));

      candleSeries.setData(mappedCandles);
      volumeSeries.setData(mappedVolumes);
      chart.timeScale().fitContent();

      const candleByTime = new Map(candles.map((c) => [c.time, c]));
      chart.subscribeCrosshairMove((param) => {
        if (!param.time) {
          setHoverCandle(candles[candles.length - 1] ?? null);
          return;
        }
        const matched = candleByTime.get(Number(param.time));
        if (matched) setHoverCandle(matched);
      });

      const resizeObserver = new ResizeObserver((entries) => {
        const entry = entries[0];
        if (entry && chartContainerRef.current) {
          chart.applyOptions({ width: entry.contentRect.width });
        }
      });
      resizeObserver.observe(chartContainerRef.current);

      cleanupFn = () => {
        resizeObserver.disconnect();
        chart.remove();
      };
    });

    return () => {
      disposed = true;
      if (cleanupFn) cleanupFn();
    };
  }, [candles, tf]);

  const highSeries = candles.length > 0 ? Math.max(...candles.map((c) => c.high)) : displayPrice;
  const lowSeries = candles.length > 0 ? Math.min(...candles.map((c) => c.low)) : displayPrice;

  const activeBuyPct = isDerivative ? derivatives.longPct : stock?.activeBuyPct ?? 55;
  const activeSellPct = 100 - activeBuyPct;
  const demandRatio = activeSellPct > 0 ? activeBuyPct / activeSellPct : 2.5;
  const flowSignal =
    demandRatio >= 1.35
      ? { label: "Tích Cực (Phe Mua Áp Đảo)", cls: "text-emerald-300 bg-emerald-500/15 border-emerald-500/40" }
      : demandRatio <= 0.78
      ? { label: "Thận Trọng (Áp Lực Bán)", cls: "text-rose-300 bg-rose-500/15 border-rose-500/40" }
      : { label: "Cân Bằng Cung Cầu", cls: "text-amber-300 bg-amber-500/15 border-amber-500/40" };

  const refHigh52w =
    tf === "1D" && candles.length > 20 ? Math.max(highSeries, stock?.price ?? 0) : stock?.high52w ?? highSeries;
  const refLow52w =
    tf === "1D" && candles.length > 20 ? Math.min(lowSeries, stock?.price ?? lowSeries) : stock?.low52w ?? lowSeries;

  const dist52wHighNum =
    stock && refHigh52w > 0 ? ((stock.price - refHigh52w) / refHigh52w) * 100 : 0;
  const dist52wLowNum =
    stock && refLow52w > 0 ? ((stock.price - refLow52w) / refLow52w) * 100 : 0;

  const dist52wHigh = `${dist52wHighNum > 0 ? "+" : ""}${dist52wHighNum.toFixed(1)}%`;
  const dist52wLow = `${dist52wLowNum > 0 ? "+" : ""}${dist52wLowNum.toFixed(1)}%`;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-3 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[94vh] w-full max-w-[1040px] flex-col overflow-hidden rounded-2xl border border-slate-700/80 bg-[#0b1322] shadow-[0_24px_80px_rgba(0,0,0,0.85)]"
      >
        {/* Modal Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-[#0d1628] px-4 py-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className={`font-mono text-lg font-extrabold ${headerColorClass}`}>
              {symbol}
            </span>
            <span className={`font-mono text-base font-bold ${headerColorClass}`}>
              {isDerivative ? displayPrice.toFixed(1) : formatPrice(displayPrice)}
            </span>
            <span className={`font-mono text-sm font-bold ${headerColorClass}`}>
              ({formatSignedPct2(displayChangePct)})
            </span>
            <span className="rounded-md border border-slate-700 bg-slate-900 px-2 py-0.5 text-xs text-slate-300">
              {isDerivative
                ? "Hợp đồng tương lai VN30F1M"
                : `${stock?.sectorName ?? "Chứng khoán VN"} · ${stock?.exchange ?? "HOSE"}`}
            </span>
            <span className="rounded bg-cyan-500/15 px-1.5 py-0.5 font-mono text-[10px] text-cyan-300 border border-cyan-500/30">
              {candleSource === "LIVE_API" ? "VPS LIVE" : "SIMULATED"}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 rounded-lg border border-slate-700/80 bg-slate-950/90 p-0.5">
              {TIMEFRAMES.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setTf(item)}
                  className={`rounded-md px-2.5 py-1 font-mono text-xs font-bold transition ${
                    tf === item
                      ? "bg-emerald-500/25 text-emerald-300 border border-emerald-500/50"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={onClose}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700 bg-slate-900 text-slate-300 hover:border-rose-500/60 hover:text-rose-300 transition"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Modal Body */}
        <div className="overflow-y-auto">
          {/* Interactive Chart Area */}
          <div className="relative bg-[#09101d]">
            {/* OHLCV Floating Overlay */}
            {hoverCandle && (
              <div className="pointer-events-none absolute left-3 top-2.5 z-10 flex flex-wrap items-center gap-2.5 rounded-lg border border-slate-700/70 bg-slate-950/85 px-2.5 py-1 font-mono text-[11px] backdrop-blur-sm">
                <span className="text-slate-400">
                  O: <strong className="text-slate-100">{hoverCandle.open.toFixed(2)}</strong>
                </span>
                <span className="text-slate-400">
                  H: <strong className="text-emerald-400">{hoverCandle.high.toFixed(2)}</strong>
                </span>
                <span className="text-slate-400">
                  L: <strong className="text-rose-400">{hoverCandle.low.toFixed(2)}</strong>
                </span>
                <span className="text-slate-400">
                  C: <strong className="text-slate-100">{hoverCandle.close.toFixed(2)}</strong>
                </span>
                <span className="text-slate-600">|</span>
                <span className="text-slate-400">
                  KL: <strong className="text-cyan-300">{formatVolume(hoverCandle.volume)}</strong>
                </span>
              </div>
            )}

            {loading ? (
              <div className="flex h-[390px] items-center justify-center gap-2 text-sm text-cyan-300">
                <Loader2 className="h-5 w-5 animate-spin" />
                Đang tải dữ liệu biểu đồ {symbol} ({tf})...
              </div>
            ) : (
              <div ref={chartContainerRef} className="h-[390px] w-full" />
            )}
          </div>

          {/* TA/FA Summary Strip */}
          <div className="border-t border-slate-800 bg-[#0d1525] px-4 py-2.5 font-mono text-xs">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-slate-400">
              {isDerivative ? (
                <>
                  <span>
                    VN30 SPOT:{" "}
                    <strong className="text-white">{derivatives.vn30Spot.toFixed(1)}</strong>
                  </span>
                  <span>
                    BASIS:{" "}
                    <strong className="text-amber-300">
                      {derivatives.basis >= 0 ? "+" : ""}
                      {derivatives.basis.toFixed(2)}
                    </strong>
                  </span>
                  <span>
                    KL HĐ:{" "}
                    <strong className="text-cyan-300">
                      {formatVolume(derivatives.contractVolume)}
                    </strong>
                  </span>
                  <span>
                    BIÊN ĐỘ:{" "}
                    <strong className="text-emerald-300">
                      {derivatives.rangePoints.toFixed(1)} điểm
                    </strong>
                  </span>
                </>
              ) : (
                <>
                  <span>
                    KL 10D:{" "}
                    <strong className="text-slate-100">
                      {formatVolume(stock?.avgVol10d ?? 0)}
                    </strong>
                  </span>
                  <span>
                    RVOL:{" "}
                    <strong className="text-cyan-300">{stock?.rvol ?? 100}%</strong>
                  </span>
                  <span>
                    Đỉnh:{" "}
                    <strong className="text-emerald-300">{highSeries.toFixed(2)}</strong>
                  </span>
                  <span>
                    Đáy:{" "}
                    <strong className="text-rose-300">{lowSeries.toFixed(2)}</strong>
                  </span>
                  <span>
                    Nến VSA:{" "}
                    <strong className="text-amber-300">
                      {stock?.vsaRatio ?? 50}% ({stock?.vsaLabel ?? "Cân bằng"})
                    </strong>
                  </span>
                  <span>
                    P/E:{" "}
                    <strong className="text-slate-100">
                      {stock?.pe !== null && stock?.pe !== undefined ? stock.pe.toFixed(1) : "--"}
                    </strong>
                  </span>
                  <span>
                    P/B:{" "}
                    <strong className="text-slate-100">
                      {stock?.pb !== null && stock?.pb !== undefined ? stock.pb.toFixed(1) : "--"}
                    </strong>
                  </span>
                  <span>
                    ROE:{" "}
                    <strong className="text-emerald-300">
                      {stock?.roe !== null && stock?.roe !== undefined
                        ? `${stock.roe.toFixed(1)}%`
                        : "--"}
                    </strong>
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Minervini Stage 2 & SEPA Banner */}
          {!isDerivative && stock && (
            <div className="border-t border-emerald-500/20 bg-emerald-950/20 px-4 py-2 font-mono text-xs flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-4">
                <span
                  className={`font-extrabold ${
                    stock.stage2 ? "text-emerald-400" : "text-amber-300"
                  }`}
                >
                  STAGE 2: {stock.stage2 ? "ĐẠT" : "THEO DÕI"} ({stock.stage2Criteria}/7)
                </span>
                <span className="text-slate-600">|</span>
                <span className="font-extrabold text-cyan-300">
                  SEPA SCORE: {stock.sepaScore}/100
                </span>
              </div>

              <div className="flex items-center gap-4 text-[11px]">
                <span className="text-slate-400">
                  ĐỈNH 52W:{" "}
                  <strong className="text-rose-300">{dist52wHigh}</strong>
                </span>
                <span className="text-slate-600">|</span>
                <span className="text-slate-400">
                  ĐÁY 52W:{" "}
                  <strong className="text-emerald-300">{dist52wLow}</strong>
                </span>
              </div>
            </div>
          )}

          {/* Radar Dòng Tiền & Order Flow Cá Mập */}
          <div className="border-t border-slate-800 bg-[#0b1322] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="flex items-center gap-2 text-sm font-extrabold text-white">
                  <Waves className="h-4 w-4 text-cyan-400" />
                  Radar Dòng Tiền & Order Flow Cá Mập
                </h3>
                <p className="text-xs text-slate-400">
                  Bóc tách áp lực Mua/Bán chủ động & Vị thế Lệnh Lớn trong phiên
                </p>
              </div>

              <span className={`rounded-lg border px-2.5 py-1 text-xs font-bold ${flowSignal.cls}`}>
                Tín hiệu: {flowSignal.label}
              </span>
            </div>

            {/* Active Buy vs Sell Progress */}
            <div className="mt-3 rounded-xl border border-slate-800 bg-slate-950/70 p-3">
              <div className="flex items-center justify-between font-mono text-xs font-bold">
                <span className="text-emerald-400">
                  Mua Chủ Động: {activeBuyPct}%
                </span>
                <span className="text-cyan-300">
                  Tỷ lệ Cầu / Cung: {demandRatio.toFixed(2)}x
                </span>
                <span className="text-rose-400">
                  Bán Chủ Động: {activeSellPct}%
                </span>
              </div>
              <div className="mt-2 flex h-2.5 w-full overflow-hidden rounded-full bg-slate-900">
                <div
                  style={{ width: `${activeBuyPct}%` }}
                  className="bg-gradient-to-r from-emerald-500 to-teal-300 transition-all duration-500"
                />
                <div
                  style={{ width: `${activeSellPct}%` }}
                  className="bg-gradient-to-r from-rose-500 to-red-400 transition-all duration-500"
                />
              </div>
            </div>

            {/* 4-tier Order Flow Breakdown Table */}
            {!isDerivative && stock && (
              <div className="mt-3 overflow-hidden rounded-xl border border-slate-800 bg-slate-950/60">
                <table className="w-full text-left font-mono text-xs">
                  <thead className="border-b border-slate-800 bg-slate-900/80 text-[10px] text-slate-400 uppercase">
                    <tr>
                      <th className="px-3 py-2">Phân Nhóm Lệnh</th>
                      <th className="px-3 py-2 text-right">Mua (Tỷ)</th>
                      <th className="px-3 py-2 text-right">Bán (Tỷ)</th>
                      <th className="px-3 py-2 text-right">Net Flow</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {[
                      {
                        label: "🐋 Cá Mập (> 1 Tỷ)",
                        buy: stock.whaleBuyBillion,
                        sell: stock.whaleSellBillion,
                        net: stock.whaleBuyBillion - stock.whaleSellBillion,
                      },
                      {
                        label: "🦈 Tổ Chức (200Tr - 1 Tỷ)",
                        buy: stock.instBuyBillion,
                        sell: stock.instSellBillion,
                        net: stock.instBuyBillion - stock.instSellBillion,
                      },
                      {
                        label: "🦐 Nhỏ Lẻ (< 200Tr)",
                        buy: stock.retailBuyBillion,
                        sell: stock.retailSellBillion,
                        net: stock.retailBuyBillion - stock.retailSellBillion,
                      },
                    ].map((row) => (
                      <tr key={row.label} className="hover:bg-slate-900/50">
                        <td className="px-3 py-2 font-sans font-semibold text-slate-200">
                          {row.label}
                        </td>
                        <td className="px-3 py-2 text-right text-emerald-400">
                          {row.buy.toFixed(2)}
                        </td>
                        <td className="px-3 py-2 text-right text-rose-400">
                          {row.sell.toFixed(2)}
                        </td>
                        <td
                          className={`px-3 py-2 text-right font-bold ${
                            row.net >= 0 ? "text-emerald-300" : "text-rose-300"
                          }`}
                        >
                          {formatBillion(row.net, true)}
                        </td>
                      </tr>
                    ))}
                    <tr className="bg-slate-900/40">
                      <td className="px-3 py-2 font-sans font-semibold text-sky-300">
                        🌐 Khối Ngoại (F-Net)
                      </td>
                      <td className="px-3 py-2 text-right text-slate-500">--</td>
                      <td className="px-3 py-2 text-right text-slate-500">--</td>
                      <td
                        className={`px-3 py-2 text-right font-bold ${
                          stock.foreignNetBillion >= 0
                            ? "text-emerald-300"
                            : "text-rose-300"
                        }`}
                      >
                        {formatBillion(stock.foreignNetBillion, true)}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
