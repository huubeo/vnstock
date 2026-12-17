"use client";

import React, { useMemo, useRef, useState } from "react";
import { Download, GripHorizontal, Loader2, Minus, RefreshCw, Trash2, X } from "lucide-react";
import { StockQuote, WhaleOrder } from "@/types/market";
import {
  formatBillion,
  formatPrice,
  formatVolumePrecise,
  getStateTextClass,
  getStockState,
} from "@/lib/formatters";

interface WhaleCockpitProps {
  orders: WhaleOrder[];
  stockMap: Map<string, StockQuote>;
  whaleSource: "LIVE_1M" | "MOCK_SIMULATOR";
  sessionDate?: string;
  isLoading?: boolean;
  onRefresh?: () => void;
  onClear: () => void;
  onClose: () => void;
  onSelectStock: (symbol: string) => void;
  zIndex: number;
  onFocus: () => void;
}

type WhaleFilter = "ALL" | "BUY" | "SELL" | "500K";
type WhaleSort = "NEWEST" | "SYM" | "VOL" | "PRICE" | "VALUE";

export default function WhaleCockpit({
  orders,
  stockMap,
  whaleSource,
  sessionDate,
  isLoading,
  onRefresh,
  onClear,
  onClose,
  onSelectStock,
  zIndex,
  onFocus,
}: WhaleCockpitProps) {
  const [filter, setFilter] = useState<WhaleFilter>("ALL");
  const [sortBy, setSortBy] = useState<WhaleSort>("NEWEST");
  const [minimized, setMinimized] = useState(false);
  const [pos, setPos] = useState(() => ({
    x: typeof window !== "undefined" ? Math.max(16, window.innerWidth - 740) : 480,
    y: 118,
  }));
  const dragRef = useRef<{ startX: number; startY: number; origX: number; origY: number } | null>(
    null
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    onFocus();
    if ((e.target as HTMLElement).closest("button")) return;
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: pos.x,
      origY: pos.y,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    setPos({
      x: Math.max(8, Math.min(window.innerWidth - 360, dragRef.current.origX + dx)),
      y: Math.max(60, Math.min(window.innerHeight - 60, dragRef.current.origY + dy)),
    });
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    dragRef.current = null;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };

  const filteredAndSorted = useMemo(() => {
    const filtered = orders.filter((o) => {
      if (filter === "BUY") return o.side === "BUY";
      if (filter === "SELL") return o.side === "SELL";
      if (filter === "500K") return o.isHuge500k;
      return true;
    });

    const copy = [...filtered];
    switch (sortBy) {
      case "NEWEST":
        return copy.sort((a, b) => b.timestamp - a.timestamp);
      case "SYM":
        return copy.sort((a, b) => a.symbol.localeCompare(b.symbol));
      case "VOL":
        return copy.sort((a, b) => b.volume - a.volume);
      case "PRICE":
        return copy.sort((a, b) => b.price - a.price);
      case "VALUE":
        return copy.sort((a, b) => b.valueBillion - a.valueBillion);
    }
  }, [orders, filter, sortBy]);

  const stats = useMemo(() => {
    let buyVal = 0;
    let sellVal = 0;
    for (const o of orders) {
      if (o.side === "BUY") buyVal += o.valueBillion;
      else sellVal += o.valueBillion;
    }
    const total = buyVal + sellVal;
    const buyPct = total > 0 ? Math.round((buyVal / total) * 100) : 50;
    return {
      buyPct,
      sellPct: 100 - buyPct,
      netFlow: Number((buyVal - sellVal).toFixed(2)),
    };
  }, [orders]);

  const handleExportCsv = () => {
    const header = "Gio,Ma,Ben,KhoiLuong,Gia,GiaTri_Ty\n";
    const rows = filteredAndSorted
      .map(
        (o) =>
          `${o.time},${o.symbol},${o.side === "BUY" ? "MUA" : "BAN"},${o.volume},${o.price},${o.valueBillion}`
      )
      .join("\n");
    const blob = new Blob([header + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ca-map-whale-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      style={{ left: pos.x, top: pos.y, zIndex }}
      onMouseDown={onFocus}
      className="fixed w-[410px] max-w-[94vw] rounded-2xl border border-cyan-500/45 bg-[#0a1222]/95 backdrop-blur-xl shadow-[0_20px_60px_rgba(0,0,0,0.75)] overflow-hidden"
    >
      {/* Draggable Header */}
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        className="flex cursor-grab active:cursor-grabbing items-center justify-between border-b border-slate-700/70 bg-slate-900/90 px-3 py-2 select-none"
      >
        <div className="flex items-center gap-1.5">
          <GripHorizontal className="h-3.5 w-3.5 text-slate-500" />
          <span className="h-2 w-2 rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.9)]" />
          <span className="text-xs font-extrabold tracking-wide text-white">
            CÁ MẬP WHALE (&gt; 3 TỶ)
          </span>
          <span
            title={sessionDate ? `Phiên giao dịch ${sessionDate} (GMT+7)` : "Giờ Việt Nam (GMT+7)"}
            className={`rounded px-1.5 py-0.5 font-mono text-[9px] font-bold border ${
              whaleSource === "LIVE_1M"
                ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
                : "bg-cyan-500/20 text-cyan-300 border-cyan-500/35"
            }`}
          >
            {whaleSource === "LIVE_1M" ? "1M REALTIME" : "SIMULATOR"}
          </span>
        </div>

        <div className="flex items-center gap-1">
          {onRefresh && (
            <button
              type="button"
              onClick={onRefresh}
              className="flex h-6 w-6 items-center justify-center rounded-md border border-slate-700/70 bg-slate-800/80 text-cyan-300 hover:border-cyan-400"
              title="Quét lại nến 1M từ VPS"
            >
              <RefreshCw className={`h-3 w-3 ${isLoading ? "animate-spin" : ""}`} />
            </button>
          )}
          <button
            type="button"
            onClick={() => setMinimized((m) => !m)}
            className="flex h-6 w-6 items-center justify-center rounded-md border border-slate-700/70 bg-slate-800/80 text-slate-300 hover:text-white"
            title="Thu gọn"
          >
            <Minus className="h-3 w-3" />
          </button>
          <button
            type="button"
            onClick={onClose}
            className="flex h-6 w-6 items-center justify-center rounded-md border border-slate-700/70 bg-slate-800/80 text-slate-300 hover:border-rose-500/60 hover:text-rose-300"
            title="Đóng"
          >
            <X className="h-3 w-3" />
          </button>
        </div>
      </div>

      {!minimized && (
        <div className="p-2.5">
          {/* Filter + Actions */}
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            <div className="flex items-center gap-1">
              {(["ALL", "BUY", "SELL", "500K"] as WhaleFilter[]).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setFilter(f)}
                  className={`rounded-md border px-2 py-0.5 font-mono text-[10px] font-bold transition ${
                    filter === f
                      ? "border-amber-400 bg-amber-500/20 text-amber-200"
                      : "border-slate-700/80 bg-slate-900/80 text-slate-400 hover:text-slate-200"
                  }`}
                >
                  {f === "BUY" ? "MUA" : f === "SELL" ? "BÁN" : f}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5">
              <span className="font-mono text-[10px] font-bold text-amber-300">
                {filteredAndSorted.length} lệnh
              </span>
              <button
                type="button"
                onClick={handleExportCsv}
                className="flex items-center gap-1 rounded border border-slate-700 bg-slate-900 px-1.5 py-0.5 font-mono text-[9px] font-bold text-slate-200 hover:border-cyan-400"
                title="Xuất file CSV"
              >
                <Download className="h-2.5 w-2.5" />
                XUẤT
              </button>
              <button
                type="button"
                onClick={onClear}
                className="flex items-center gap-1 rounded border border-slate-700 bg-slate-900 px-1.5 py-0.5 font-mono text-[9px] font-bold text-slate-300 hover:border-rose-400 hover:text-rose-300"
                title="Xóa bảng lệnh"
              >
                <Trash2 className="h-2.5 w-2.5" />
                XÓA
              </button>
            </div>
          </div>

          {/* Buy vs Sell Ratio Bar */}
          <div className="mt-2.5 rounded-lg border border-slate-800 bg-slate-950/75 p-2">
            <div className="flex items-center justify-between font-mono text-[10px] font-bold">
              <div className="flex items-center gap-2">
                <span className="text-emerald-400">🟢 MUA: {stats.buyPct}%</span>
                <span className="text-slate-600">|</span>
                <span className="text-rose-400">🔴 BÁN: {stats.sellPct}%</span>
              </div>
              <span
                className={
                  stats.netFlow >= 0 ? "text-emerald-300" : "text-rose-300"
                }
              >
                RÒNG: {formatBillion(stats.netFlow, true)}
              </span>
            </div>
            <div className="mt-1.5 flex h-1.5 w-full overflow-hidden rounded-full bg-slate-900">
              <div
                style={{ width: `${stats.buyPct}%` }}
                className="bg-emerald-400 transition-all duration-500"
              />
              <div
                style={{ width: `${stats.sellPct}%` }}
                className="bg-rose-500 transition-all duration-500"
              />
            </div>
          </div>

          {/* Sort Bar */}
          <div className="mt-2 flex items-center gap-1 font-mono text-[9px]">
            <span className="text-slate-500 font-bold">XẾP:</span>
            {(
              [
                ["NEWEST", "MỚI NHẤT"],
                ["SYM", "MÃ A-Z"],
                ["VOL", "KL ↓"],
                ["PRICE", "GIÁ ↓"],
                ["VALUE", "GIÁ TRỊ ↓"],
              ] as [WhaleSort, string][]
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                onClick={() => setSortBy(k)}
                className={`rounded border px-1.5 py-0.5 font-bold transition ${
                  sortBy === k
                    ? "border-amber-400/70 bg-amber-500/20 text-amber-200"
                    : "border-slate-800 bg-slate-900/70 text-slate-400 hover:text-slate-200"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Tape Table */}
          <div className="mt-2 overflow-hidden rounded-lg border border-slate-800/90 bg-slate-950/60">
            <div className="grid grid-cols-[62px_52px_1fr_54px_74px] border-b border-slate-800 bg-slate-900/80 px-2 py-1 font-mono text-[9px] font-bold text-slate-400">
              <span>GIỜ (VN)</span>
              <span>MÃ</span>
              <span>LỆNH KHỚP</span>
              <span className="text-right">GIÁ</span>
              <span className="text-right">GIÁ TRỊ</span>
            </div>

            <div className="max-h-[340px] space-y-1 overflow-y-auto p-1.5">
              {isLoading && filteredAndSorted.length === 0 ? (
                <div className="flex items-center justify-center gap-2 py-10 text-xs text-cyan-300">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Đang quét nến 1M từ VPS (GMT+7)...
                </div>
              ) : filteredAndSorted.length === 0 ? (
                <div className="py-8 text-center text-xs text-slate-500">
                  Chưa ghi nhận lệnh cá mập (&gt; 3 Tỷ) trong bộ lọc này.
                </div>
              ) : (
                filteredAndSorted.map((order) => {
                  const isBuy = order.side === "BUY";
                  const quote = stockMap.get(order.symbol);
                  const symColor = quote
                    ? getStateTextClass(getStockState(quote))
                    : isBuy
                    ? "text-emerald-400"
                    : "text-rose-400";
                  return (
                    <button
                      key={order.id}
                      type="button"
                      onClick={() => onSelectStock(order.symbol)}
                      className={`grid w-full grid-cols-[62px_52px_1fr_54px_74px] items-center rounded-lg border px-2 py-1.5 text-left font-mono text-[10.5px] transition ${
                        isBuy
                          ? "border-emerald-500/25 bg-emerald-950/20 hover:border-emerald-400/50 hover:bg-emerald-950/40"
                          : "border-rose-500/25 bg-rose-950/20 hover:border-rose-400/50 hover:bg-rose-950/40"
                      }`}
                    >
                      <span className="text-slate-400 text-[10px]">{order.time}</span>
                      <span>
                        <span
                          className={`inline-block rounded border border-slate-700/80 bg-slate-900/90 px-1.5 py-0.2 font-extrabold ${symColor} hover:underline`}
                        >
                          {order.symbol}
                        </span>
                      </span>
                      <span className="flex items-center gap-1.5">
                        <span
                          className={`rounded px-1 py-0.2 text-[9px] font-extrabold ${
                            isBuy
                              ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/35"
                              : "bg-rose-500/20 text-rose-300 border border-rose-500/35"
                          }`}
                        >
                          {isBuy ? "▲ MUA" : "▼ BÁN"}
                        </span>
                        <span className="font-bold text-slate-100">
                          {formatVolumePrecise(order.volume)}
                        </span>
                      </span>
                      <span className="text-right font-semibold text-slate-200">
                        {formatPrice(order.price)}
                      </span>
                      <span
                        className={`text-right font-extrabold ${
                          isBuy ? "text-emerald-400" : "text-rose-400"
                        }`}
                      >
                        {isBuy ? "+" : "-"}
                        {order.valueBillion.toFixed(1)} Tỷ
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
