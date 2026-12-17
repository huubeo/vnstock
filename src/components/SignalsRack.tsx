"use client";

import React, { useMemo, useState } from "react";
import { StockQuote } from "@/types/market";
import {
  formatPrice,
  formatSignedPct,
  formatVolume,
  getStateTextClass,
  getStockState,
} from "@/lib/formatters";

interface SignalsRackProps {
  stocks: StockQuote[];
  stage2Only: boolean;
  onSelectStock: (symbol: string) => void;
}

const MAX_OPTIONS = [5, 10, 20, 30] as const;

export default function SignalsRack({
  stocks,
  stage2Only,
  onSelectStock,
}: SignalsRackProps) {
  const [maxCount, setMaxCount] = useState<(typeof MAX_OPTIONS)[number]>(20);

  const rankedSignals = useMemo(() => {
    return [...stocks]
      .filter((s) => s.signalType !== null || s.changePct > 0.2)
      .sort((a, b) => b.signalScore - a.signalScore)
      .slice(0, maxCount);
  }, [stocks, maxCount]);

  return (
    <section className="flex w-[444px] shrink-0 flex-col">
      {/* Header */}
      <div className="mb-1.5 flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(16,185,129,0.9)]" />
          <h2 className="font-mono text-[11px] font-bold tracking-wider text-slate-300 uppercase">
            SIGNALS &amp; FLOW RATING RACK (MAX {maxCount})
          </h2>
        </div>

        <div className="flex items-center gap-1">
          {MAX_OPTIONS.map((num) => (
            <button
              key={num}
              type="button"
              onClick={() => setMaxCount(num)}
              className={`rounded border px-1.5 py-0.5 font-mono text-[10px] font-bold transition ${
                maxCount === num
                  ? "border-amber-400/70 bg-amber-500/20 text-amber-300"
                  : "border-slate-700/80 bg-slate-900/80 text-slate-400 hover:text-slate-200"
              }`}
            >
              {num}
            </button>
          ))}
        </div>
      </div>

      {/* 2-Column Signal Card Grid */}
      <div className="grid grid-cols-2 gap-1.5">
        {rankedSignals.map((stock) => {
          const st = getStockState(stock);
          const colorClass = getStateTextClass(st);
          const isMoney = stock.signalType === "MONEY";
          const isDimmed = stage2Only && !stock.stage2;

          return (
            <button
              key={stock.symbol}
              type="button"
              onClick={() => onSelectStock(stock.symbol)}
              className={`glass-panel group flex flex-col gap-1 rounded-lg px-2 py-1.5 text-left transition-all hover:border-cyan-400/60 hover:bg-[#111c30] ${
                isDimmed
                  ? "opacity-25 saturate-50"
                  : stage2Only && stock.stage2
                  ? "border-cyan-400/60 shadow-[0_0_12px_rgba(34,211,238,0.2)]"
                  : ""
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <div className="flex items-center gap-1.5 font-mono text-[11.5px] font-extrabold">
                  <span className={`${colorClass} group-hover:underline`}>
                    {stock.symbol}
                  </span>
                  <span className={colorClass}>
                    {formatSignedPct(stock.changePct)}
                  </span>
                </div>

                <span
                  className={`rounded px-1.5 py-[1px] font-mono text-[8.5px] font-extrabold tracking-wider border ${
                    isMoney
                      ? "border-amber-400/50 bg-amber-500/15 text-amber-300"
                      : "border-emerald-400/50 bg-emerald-500/15 text-emerald-300"
                  }`}
                >
                  {isMoney ? "MONEY" : "MOMENT"}
                </span>
              </div>

              <div className="flex items-center justify-between gap-1 border-t border-slate-800/80 pt-1 font-mono text-[9.5px] whitespace-nowrap">
                <span className="text-slate-400">
                  G:<strong className="text-slate-100">{formatPrice(stock.price)}</strong>
                </span>
                <span className="text-slate-400">
                  V:<strong className="text-slate-100">{formatVolume(stock.volume)}</strong>
                </span>
                <span className="text-slate-400">
                  PE:<strong className="text-slate-200">{stock.pe !== null ? stock.pe.toFixed(0) : "--"}</strong>
                </span>
                <span className="text-slate-400">
                  ROE:<strong className="text-emerald-300">{stock.roe !== null ? `${stock.roe.toFixed(0)}%` : "--"}</strong>
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
