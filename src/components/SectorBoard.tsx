"use client";

import React, { useMemo } from "react";
import { SECTORS } from "@/data/vnUniverse";
import { SectorGroup, StockQuote } from "@/types/market";
import {
  formatSignedPct,
  getStatePillClasses,
  getStockState,
} from "@/lib/formatters";

interface SectorBoardProps {
  stocks: StockQuote[];
  upOnly: boolean;
  stage2Only: boolean;
  onToggleUpOnly: () => void;
  onSelectStock: (symbol: string) => void;
}

export default function SectorBoard({
  stocks,
  upOnly,
  stage2Only,
  onToggleUpOnly,
  onSelectStock,
}: SectorBoardProps) {
  const columns = useMemo(() => {
    const bySector = new Map<string, StockQuote[]>();
    for (const s of stocks) {
      const arr = bySector.get(s.sectorId) ?? [];
      arr.push(s);
      bySector.set(s.sectorId, arr);
    }

    const groups: SectorGroup[] = SECTORS.map((meta) => {
      const all = bySector.get(meta.id) ?? [];
      const avgChangePct =
        all.length > 0
          ? all.reduce((sum, item) => sum + item.changePct, 0) / all.length
          : 0;

      const sorted = [...all].sort((a, b) => b.changePct - a.changePct);
      const visible = upOnly ? sorted.filter((item) => item.changePct > 0.04) : sorted;

      return {
        id: meta.id,
        name: meta.name,
        column: meta.column,
        avgChangePct,
        stocks: visible,
      };
    });

    return [
      groups.filter((g) => g.column === 0),
      groups.filter((g) => g.column === 1),
      groups.filter((g) => g.column === 2),
    ];
  }, [stocks, upOnly]);

  return (
    <section className="relative flex w-[728px] shrink-0 flex-col">
      {/* Header strip */}
      <div className="mb-1.5 flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.9)]" />
          <h2 className="font-mono text-[11px] font-bold tracking-wider text-slate-300 uppercase">
            CỔ PHIẾU THEO TỪNG NGÀNH (15 NHÓM)
          </h2>
        </div>

        <button
          type="button"
          onClick={onToggleUpOnly}
          className={`rounded-md border px-2.5 py-0.5 font-mono text-[10px] font-bold transition ${
            upOnly
              ? "border-emerald-400/60 bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30"
              : "border-cyan-400/50 bg-cyan-500/15 text-cyan-200 hover:bg-cyan-500/25"
          }`}
        >
          {upOnly ? "CHỈ MÃ TĂNG" : "100% ĐẦY ĐỦ"}
        </button>
      </div>

      {/* 3-Column Sector Circuit Grid */}
      <div className="grid grid-cols-3 gap-2.5">
        {columns.map((colGroups, colIdx) => (
          <div key={colIdx} className="flex flex-col gap-2.5">
            {colGroups.map((group) => {
              const avgColor =
                group.avgChangePct > 0.05
                  ? "text-emerald-400"
                  : group.avgChangePct < -0.05
                  ? "text-rose-400"
                  : "text-amber-400";

              return (
                <div
                  key={group.id}
                  className="glass-panel rounded-xl p-2 hover:border-cyan-500/45 transition-colors"
                >
                  <div className="mb-1.5 flex items-center justify-between border-b border-slate-800/90 pb-1">
                    <h3 className="text-[11px] font-bold text-slate-100 truncate pr-1">
                      {group.name}
                    </h3>
                    <span className={`font-mono text-[11px] font-bold ${avgColor}`}>
                      {group.avgChangePct > 0 ? "+" : ""}
                      {group.avgChangePct.toFixed(2)}%
                    </span>
                  </div>

                  {group.stocks.length === 0 ? (
                    <div className="py-1 text-[10px] italic text-slate-500">
                      Không có mã tăng
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-1">
                      {group.stocks.map((stock) => {
                        const state = getStockState(stock);
                        const pillClass = getStatePillClasses(state);
                        const isDimmed = stage2Only && !stock.stage2;
                        const flashClass =
                          stock.lastTickDir === "up"
                            ? "flash-up"
                            : stock.lastTickDir === "down"
                            ? "flash-down"
                            : "";

                        return (
                          <button
                            key={stock.symbol}
                            type="button"
                            onClick={() => onSelectStock(stock.symbol)}
                            title={`${stock.symbol} (${stock.name}) — Giá: ${stock.price} | GTGD: ${stock.valueBillion} Tỷ | Click xem chart`}
                            className={`inline-flex items-center gap-1 rounded border px-1.5 py-[2px] font-mono text-[10px] font-semibold transition-all ${pillClass} ${flashClass} ${
                              isDimmed
                                ? "opacity-20 saturate-50 scale-[0.97]"
                                : stage2Only && stock.stage2
                                ? "ring-1 ring-cyan-300/80 shadow-[0_0_10px_rgba(34,211,238,0.35)]"
                                : ""
                            }`}
                          >
                            <span className="font-extrabold">{stock.symbol}</span>
                            <span>{formatSignedPct(stock.changePct)}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </section>
  );
}
