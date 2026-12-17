"use client";

import React, { useMemo, useState } from "react";
import { Bookmark, Flame, Plus, X, Activity } from "lucide-react";
import { MarketBreadth, SortMetric, StockQuote } from "@/types/market";
import {
  formatPrice,
  formatSignedPct,
  formatVolume,
  getStateTextClass,
  getStockState,
} from "@/lib/formatters";

interface LeftColumnPanelsProps {
  stocks: StockQuote[];
  universeBreadth: MarketBreadth;
  fullMarketBreadth: MarketBreadth;
  watchlist: string[];
  onAddWatchlist: (raw: string) => void;
  onRemoveWatchlist: (symbol: string) => void;
  onSelectStock: (symbol: string) => void;
}

function sortStocks(list: StockQuote[], metric: SortMetric): StockQuote[] {
  const copy = [...list];
  switch (metric) {
    case "VOL":
      return copy.sort((a, b) => b.volume - a.volume);
    case "GTGD":
      return copy.sort((a, b) => b.valueBillion - a.valueBillion);
    case "UP":
      return copy.sort((a, b) => b.changePct - a.changePct);
    case "DOWN":
      return copy.sort((a, b) => a.changePct - b.changePct);
  }
}

const SORT_TABS: { key: SortMetric; label: string }[] = [
  { key: "VOL", label: "VOL" },
  { key: "GTGD", label: "GTGD" },
  { key: "UP", label: "Tăng" },
  { key: "DOWN", label: "Giảm" },
];

export default function LeftColumnPanels({
  stocks,
  universeBreadth,
  fullMarketBreadth,
  watchlist,
  onAddWatchlist,
  onRemoveWatchlist,
  onSelectStock,
}: LeftColumnPanelsProps) {
  const [breadthScope, setBreadthScope] = useState<"universe" | "full">("universe");
  const [topSort, setTopSort] = useState<SortMetric>("GTGD");
  const [watchSort, setWatchSort] = useState<SortMetric>("VOL");
  const [watchInput, setWatchInput] = useState("");

  const activeBreadth = breadthScope === "universe" ? universeBreadth : fullMarketBreadth;
  const totalAdv = activeBreadth.ceil + activeBreadth.up;
  const totalDec = activeBreadth.down + activeBreadth.floor;
  const denom = Math.max(1, activeBreadth.total);

  const top10 = useMemo(() => sortStocks(stocks, topSort).slice(0, 10), [stocks, topSort]);

  const stockMap = useMemo(() => new Map(stocks.map((s) => [s.symbol, s])), [stocks]);

  const watchedStocks = useMemo(() => {
    const matched = watchlist
      .map((sym) => stockMap.get(sym))
      .filter((s): s is StockQuote => Boolean(s));
    return sortStocks(matched, watchSort);
  }, [watchlist, stockMap, watchSort]);

  const handleWatchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!watchInput.trim()) return;
    onAddWatchlist(watchInput);
    setWatchInput("");
  };

  return (
    <div className="flex w-[268px] shrink-0 flex-col gap-2.5">
      {/* 1. ĐỘ RỘNG THỊ TRƯỜNG */}
      <section className="glass-panel-glow rounded-xl p-2.5">
        <div className="mb-2 flex items-center gap-1 rounded-lg bg-slate-950/80 p-0.5 border border-slate-800">
          <button
            type="button"
            onClick={() => setBreadthScope("universe")}
            className={`flex-1 rounded-md py-1 text-[10px] font-bold transition ${
              breadthScope === "universe"
                ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            Universe {universeBreadth.total}
          </button>
          <button
            type="button"
            onClick={() => setBreadthScope("full")}
            className={`flex-1 rounded-md py-1 text-[10px] font-bold transition ${
              breadthScope === "full"
                ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/40"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            Toàn thị trường
          </button>
        </div>

        <div className="flex items-center justify-between gap-1 text-[10px]">
          <span className="flex items-center gap-1 font-bold tracking-wide text-slate-300 whitespace-nowrap">
            <Activity className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
            ĐỘ RỘNG THỊ TRƯỜNG
          </span>
          <span className="font-mono text-[10px] font-bold whitespace-nowrap">
            <span className="text-emerald-400">{totalAdv} Tăng</span>
            <span className="text-slate-500"> / </span>
            <span className="text-rose-400">{totalDec} Giảm</span>
          </span>
        </div>

        {/* 5-segment horizontal bar */}
        <div className="mt-2 flex h-2 w-full overflow-hidden rounded-full bg-slate-900">
          <div
            style={{ width: `${(activeBreadth.ceil / denom) * 100}%` }}
            className="bg-purple-400 transition-all duration-500"
            title={`Trần: ${activeBreadth.ceil}`}
          />
          <div
            style={{ width: `${(activeBreadth.up / denom) * 100}%` }}
            className="bg-emerald-500 transition-all duration-500"
            title={`Tăng: ${activeBreadth.up}`}
          />
          <div
            style={{ width: `${(activeBreadth.ref / denom) * 100}%` }}
            className="bg-amber-400 transition-all duration-500"
            title={`Tham chiếu: ${activeBreadth.ref}`}
          />
          <div
            style={{ width: `${(activeBreadth.down / denom) * 100}%` }}
            className="bg-rose-500 transition-all duration-500"
            title={`Giảm: ${activeBreadth.down}`}
          />
          <div
            style={{ width: `${(activeBreadth.floor / denom) * 100}%` }}
            className="bg-cyan-400 transition-all duration-500"
            title={`Sàn: ${activeBreadth.floor}`}
          />
        </div>

        <div className="mt-2 grid grid-cols-5 gap-1 text-center font-mono text-[10px]">
          <div className="rounded bg-purple-500/10 py-0.5 text-purple-300 border border-purple-500/20">
            {activeBreadth.ceil} Trần
          </div>
          <div className="rounded bg-emerald-500/10 py-0.5 text-emerald-300 border border-emerald-500/20">
            {activeBreadth.up} Tăng
          </div>
          <div className="rounded bg-amber-500/10 py-0.5 text-amber-300 border border-amber-500/20">
            {activeBreadth.ref} TC
          </div>
          <div className="rounded bg-rose-500/10 py-0.5 text-rose-300 border border-rose-500/20">
            {activeBreadth.down} Giảm
          </div>
          <div className="rounded bg-cyan-500/10 py-0.5 text-cyan-300 border border-cyan-500/20">
            {activeBreadth.floor} Sàn
          </div>
        </div>
      </section>

      {/* 2. TOP 10 DẪN DẮT */}
      <section className="glass-panel rounded-xl p-2.5">
        <div className="mb-1.5 flex items-center justify-between gap-1">
          <h2 className="flex items-center gap-1.5 text-[11px] font-extrabold tracking-wide text-slate-100">
            <Flame className="h-3.5 w-3.5 text-orange-400" />
            TOP 10 DẪN DẮT
          </h2>
          <div className="flex items-center gap-0.5 rounded-md bg-slate-950/90 p-0.5 border border-slate-800">
            {SORT_TABS.map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => setTopSort(t.key)}
                className={`rounded px-1.5 py-0.5 text-[9px] font-bold transition ${
                  topSort === t.key
                    ? "bg-amber-500/25 text-amber-300 border border-amber-400/40"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-0.5">
          {top10.map((s) => {
            const st = getStockState(s);
            const txtColor = getStateTextClass(st);
            return (
              <button
                key={s.symbol}
                type="button"
                onClick={() => onSelectStock(s.symbol)}
                className="group grid w-full grid-cols-[40px_44px_44px_50px_1fr] gap-0.5 items-center rounded-md border border-transparent bg-slate-950/55 px-1.5 py-[3px] text-left font-mono text-[10.5px] hover:border-cyan-500/40 hover:bg-slate-900/90 transition"
              >
                <span className={`font-extrabold ${txtColor} group-hover:underline`}>
                  {s.symbol}
                </span>
                <span className={`text-right font-semibold ${txtColor}`}>
                  {formatPrice(s.price)}
                </span>
                <span className={`text-right text-[10px] font-semibold ${txtColor}`}>
                  {formatSignedPct(s.changePct)}
                </span>
                <span className="text-right text-[10px] text-amber-300/90">
                  {s.valueBillion.toFixed(0)} Tỷ
                </span>
                <span className="text-right text-[10px] text-slate-400">
                  {formatVolume(s.volume)}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. CP THEO DÕI (WATCHLIST) */}
      <section className="glass-panel rounded-xl p-2.5">
        <div className="mb-2 flex items-center justify-between gap-1">
          <h2 className="flex items-center gap-1.5 text-[11px] font-extrabold tracking-wide text-slate-100">
            <Bookmark className="h-3.5 w-3.5 text-cyan-400" />
            CP THEO DÕI
            <span className="rounded bg-emerald-500/20 px-1.5 py-0.2 font-mono text-[10px] text-emerald-300">
              {watchedStocks.length}
            </span>
          </h2>
          <div className="flex items-center gap-0.5 rounded-md bg-slate-950/90 p-0.5 border border-slate-800">
            {SORT_TABS.map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => setWatchSort(t.key)}
                className={`rounded px-1.5 py-0.5 text-[9px] font-bold transition ${
                  watchSort === t.key
                    ? "bg-cyan-500/25 text-cyan-300 border border-cyan-400/40"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleWatchSubmit} className="mb-2 flex items-center gap-1">
          <input
            type="text"
            value={watchInput}
            onChange={(e) => setWatchInput(e.target.value)}
            placeholder="Nhập mã CP (VD: VCB, TCB...)"
            className="w-full rounded-md border border-slate-700/80 bg-slate-950/90 px-2 py-1 text-[11px] text-slate-100 placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none"
          />
          <button
            type="submit"
            className="flex shrink-0 items-center gap-0.5 rounded-md border border-emerald-500/50 bg-emerald-500/20 px-2 py-1 text-[10px] font-bold text-emerald-300 hover:bg-emerald-500/30 transition"
          >
            <Plus className="h-3 w-3" />
            Thêm
          </button>
        </form>

        <div className="max-h-[195px] space-y-0.5 overflow-y-auto pr-0.5">
          {watchedStocks.length === 0 ? (
            <div className="py-4 text-center text-[11px] text-slate-500">
              Chưa có mã nào trong danh sách theo dõi.
            </div>
          ) : (
            watchedStocks.map((s) => {
              const st = getStockState(s);
              const txtColor = getStateTextClass(st);
              return (
                <div
                  key={s.symbol}
                  className="group flex items-center justify-between rounded-md border border-transparent bg-slate-950/55 px-1.5 py-[3px] font-mono text-[10.5px] hover:border-cyan-500/40 hover:bg-slate-900/90 transition"
                >
                  <button
                    type="button"
                    onClick={() => onSelectStock(s.symbol)}
                    className="grid flex-1 grid-cols-[38px_43px_42px_48px_1fr] gap-0.5 items-center text-left"
                  >
                    <span className={`font-extrabold ${txtColor} group-hover:underline`}>
                      {s.symbol}
                    </span>
                    <span className={`text-right font-semibold ${txtColor}`}>
                      {formatPrice(s.price)}
                    </span>
                    <span className={`text-right text-[10px] font-semibold ${txtColor}`}>
                      {formatSignedPct(s.changePct)}
                    </span>
                    <span className="text-right text-[10px] text-amber-300/90">
                      {s.valueBillion.toFixed(0)} Tỷ
                    </span>
                    <span className="text-right text-[10px] text-slate-400">
                      {formatVolume(s.volume)}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemoveWatchlist(s.symbol)}
                    title={`Xóa ${s.symbol} khỏi Watchlist`}
                    className="ml-1 opacity-0 group-hover:opacity-100 text-slate-500 hover:text-rose-400 transition"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              );
            })
          )}
        </div>
      </section>
    </div>
  );
}
