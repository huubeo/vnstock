"use client";

import React, { useEffect, useState } from "react";
import { Globe, Terminal, X } from "lucide-react";
import { MACRO_SECTOR_BRIEFS } from "@/data/vnUniverse";
import { StockQuote } from "@/types/market";
import { getStatePillClasses, getStockState } from "@/lib/formatters";

interface MacroModalProps {
  stockMap: Map<string, StockQuote>;
  onClose: () => void;
  onSelectStock: (symbol: string) => void;
}

export default function MacroModal({ stockMap, onClose, onSelectStock }: MacroModalProps) {
  const [selectedSector, setSelectedSector] = useState<string>("ALL");

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const briefs =
    selectedSector === "ALL"
      ? MACRO_SECTOR_BRIEFS
      : MACRO_SECTOR_BRIEFS.filter((b) => b.sectorId === selectedSector);

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-3 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[90vh] w-full max-w-[1060px] flex-col overflow-hidden rounded-2xl border border-cyan-500/40 bg-[#080f1d] shadow-[0_24px_80px_rgba(0,0,0,0.85)]"
      >
        {/* macOS-style Terminal Title Bar */}
        <div className="flex items-center justify-between border-b border-slate-800 bg-[#0c1526] px-4 py-2.5">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-full bg-rose-500/90" />
              <span className="h-3 w-3 rounded-full bg-amber-400/90" />
              <span className="h-3 w-3 rounded-full bg-emerald-400/90" />
            </div>
            <div className="flex items-center gap-2 font-mono text-xs font-bold text-cyan-300">
              <Terminal className="h-3.5 w-3.5" />
              Global_Macro_Scanner &amp; Sector_Catalysts
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            title="Đóng"
            className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-700 bg-slate-900 text-slate-300 hover:border-rose-400 hover:text-rose-300 transition"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Subheader & Sector Filter Bar */}
        <div className="border-b border-slate-800/90 bg-[#0a1222] px-4 py-3">
          <div className="flex items-center gap-2 text-sm font-extrabold text-white">
            <Globe className="h-4 w-4 text-sky-400" />
            TỔNG HỢP VĨ MÔ &amp; TIN TỨC DOANH NGHIỆP THEO 15 NHÓM NGÀNH
          </div>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedSector("ALL")}
              className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold transition ${
                selectedSector === "ALL"
                  ? "border-cyan-400 bg-cyan-500/20 text-cyan-200"
                  : "border-slate-700 bg-slate-900 text-slate-400 hover:text-white"
              }`}
            >
              Tất cả (15 ngành)
            </button>
            {MACRO_SECTOR_BRIEFS.map((b) => (
              <button
                key={b.sectorId}
                type="button"
                onClick={() => setSelectedSector(b.sectorId)}
                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold transition ${
                  selectedSector === b.sectorId
                    ? "border-emerald-400 bg-emerald-500/20 text-emerald-200"
                    : "border-slate-800 bg-slate-900/80 text-slate-400 hover:text-slate-200"
                }`}
              >
                {b.sectorName}
              </button>
            ))}
          </div>
        </div>

        {/* Content List */}
        <div className="overflow-y-auto p-4 space-y-3">
          {briefs.map((item) => {
            const biasClass =
              item.bias === "TÍCH CỰC"
                ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                : item.bias === "THẬN TRỌNG"
                ? "border-rose-500/40 bg-rose-500/15 text-rose-300"
                : "border-amber-500/40 bg-amber-500/15 text-amber-300";

            return (
              <div
                key={item.sectorId}
                className="rounded-xl border border-slate-800 bg-[#0d1628]/90 p-3.5 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-2">
                  <h3 className="text-sm font-extrabold text-white">
                    {item.sectorName}
                  </h3>
                  <span className={`rounded-md border px-2 py-0.5 font-mono text-[10px] font-bold ${biasClass}`}>
                    {item.bias}
                  </span>
                </div>

                <div className="grid gap-2 md:grid-cols-2 text-xs leading-relaxed">
                  <div className="rounded-lg border border-slate-800/90 bg-slate-950/60 p-2.5">
                    <span className="font-mono text-[10px] font-bold text-cyan-400">
                      [CỐT LÕI]
                    </span>
                    <p className="mt-1 text-slate-300">{item.coreThesis}</p>
                  </div>

                  <div className="rounded-lg border border-slate-800/90 bg-slate-950/60 p-2.5">
                    <span className="font-mono text-[10px] font-bold text-amber-400">
                      [24H QUA]
                    </span>
                    <p className="mt-1 text-slate-300">{item.last24hCatalyst}</p>
                  </div>
                </div>

                {/* Company News */}
                <div>
                  <div className="mb-1.5 font-mono text-[10px] font-bold text-emerald-400">
                    [TIN DOANH NGHIỆP TRONG NGÀNH] — Click mã để mở Chart
                  </div>
                  <div className="space-y-1">
                    {item.companyNews.map((news, idx) => {
                      const q = stockMap.get(news.symbol);
                      const badgeCls = q
                        ? getStatePillClasses(getStockState(q))
                        : "bg-cyan-500/20 text-cyan-300 border-cyan-500/35";
                      return (
                        <button
                          key={`${news.symbol}-${idx}`}
                          type="button"
                          onClick={() => {
                            onClose();
                            onSelectStock(news.symbol);
                          }}
                          className="flex w-full items-start gap-2 rounded-lg border border-transparent bg-slate-950/45 px-2.5 py-1.5 text-left text-xs hover:border-cyan-500/40 hover:bg-slate-900/80 transition"
                        >
                          <span className="shrink-0 font-mono text-[10px] text-slate-500 pt-0.5">
                            {news.time}
                          </span>
                          <span
                            className={`shrink-0 rounded border px-1.5 py-0.2 font-mono text-[11px] font-extrabold ${badgeCls}`}
                          >
                            {news.symbol}
                          </span>
                          <span className="text-slate-200">{news.title}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
