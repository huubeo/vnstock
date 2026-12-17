"use client";

import React, { useMemo, useRef, useState } from "react";
import { GripHorizontal, HelpCircle, LineChart, Minus, X, Zap } from "lucide-react";
import { DerivativesState } from "@/types/market";

interface DerivativesCockpitProps {
  data: DerivativesState;
  onClose: () => void;
  onOpenF1mChart: () => void;
  zIndex: number;
  onFocus: () => void;
}

export default function DerivativesCockpit({
  data,
  onClose,
  onOpenF1mChart,
  zIndex,
  onFocus,
}: DerivativesCockpitProps) {
  const [minimized, setMinimized] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const [pos, setPos] = useState(() => ({
    x: typeof window !== "undefined" ? Math.max(16, window.innerWidth - 348) : 880,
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
      x: Math.max(8, Math.min(window.innerWidth - 330, dragRef.current.origX + dx)),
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

  // Build SVG polyline & area for Intraday Wave
  const svgWave = useMemo(() => {
    const pts = data.intradayWave;
    if (pts.length < 2) return { line: "", area: "", lastX: 0, lastY: 0 };
    const w = 280;
    const h = 58;
    const vals = pts.map((p) => p.value);
    const min = Math.min(...vals);
    const max = Math.max(...vals);
    const span = Math.max(0.5, max - min);

    const coords = pts.map((p, idx) => {
      const x = (idx / (pts.length - 1)) * w;
      const y = h - 6 - ((p.value - min) / span) * (h - 12);
      return [Number(x.toFixed(1)), Number(y.toFixed(1))];
    });

    const line = coords.map((c) => `${c[0]},${c[1]}`).join(" ");
    const area = `0,${h} ${line} ${w},${h}`;
    const last = coords[coords.length - 1];
    return { line, area, lastX: last[0], lastY: last[1] };
  }, [data.intradayWave]);

  const isPositive = data.change >= 0;
  const statusColor =
    data.status === "LONG MẠNH"
      ? "border-emerald-400/60 bg-emerald-500/20 text-emerald-300"
      : data.status === "SHORT MẠNH"
      ? "border-rose-400/60 bg-rose-500/20 text-rose-300"
      : "border-amber-400/60 bg-amber-500/20 text-amber-300";

  return (
    <div
      style={{ left: pos.x, top: pos.y, zIndex }}
      onMouseDown={onFocus}
      className="fixed w-[330px] max-w-[94vw] rounded-2xl border border-amber-500/45 bg-[#0a1222]/95 backdrop-blur-xl shadow-[0_20px_60px_rgba(0,0,0,0.75)] overflow-hidden"
    >
      {/* Header */}
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        className="flex cursor-grab active:cursor-grabbing items-center justify-between border-b border-slate-700/70 bg-slate-900/90 px-3 py-2 select-none"
      >
        <div className="flex items-center gap-1.5">
          <GripHorizontal className="h-3.5 w-3.5 text-slate-500" />
          <Zap className="h-3.5 w-3.5 text-amber-400" />
          <span className="text-xs font-extrabold tracking-wide text-white">
            VN30F1M FLOW
          </span>
          <span className={`rounded border px-1.5 py-0.5 font-mono text-[9px] font-extrabold ${statusColor}`}>
            {data.status}
          </span>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setShowGuide((g) => !g)}
            className="flex h-6 w-6 items-center justify-center rounded-md border border-slate-700/70 bg-slate-800/80 text-cyan-300 hover:border-cyan-400"
            title="Cẩm nang thực chiến VN30F1M"
          >
            <HelpCircle className="h-3.5 w-3.5" />
          </button>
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
        <div className="p-3 space-y-2.5">
          {showGuide && (
            <div className="rounded-lg border border-cyan-500/40 bg-cyan-950/40 p-2.5 text-[11px] text-slate-200 space-y-1">
              <div className="font-bold text-cyan-300">
                Cẩm Nang Thực Chiến: VN30F1M Quick Flow
              </div>
              <p className="text-slate-300 leading-relaxed">
                • <strong>Basis dương (Premium):</strong> Kỳ vọng tăng ngắn hạn; khi Basis mở rộng kèm Long &gt; 60% xác nhận xu hướng tăng.
              </p>
              <p className="text-slate-300 leading-relaxed">
                • <strong>Basis âm (Discount):</strong> Thận trọng áp lực phòng vệ Short từ tổ chức.
              </p>
            </div>
          )}

          {/* Price & Basis Grid */}
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-2.5">
              <div className="font-mono text-[9px] font-bold text-slate-400">
                VN30F1M (GIÁ KHỚP)
              </div>
              <div
                className={`mt-1 font-mono text-2xl font-extrabold leading-none ${
                  isPositive ? "text-emerald-400" : "text-rose-400"
                }`}
              >
                {data.price.toFixed(1)}
              </div>
              <div
                className={`mt-1 font-mono text-[11px] font-bold ${
                  isPositive ? "text-emerald-300" : "text-rose-300"
                }`}
              >
                {isPositive ? "+" : ""}
                {data.change.toFixed(1)} ({isPositive ? "+" : ""}
                {data.changePct.toFixed(2)}%)
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-2.5">
              <div className="font-mono text-[9px] font-bold text-slate-400">
                ĐỘ LỆCH BASIS
              </div>
              <div className="mt-1 font-mono text-xl font-extrabold text-amber-300 leading-none">
                {data.basis >= 0 ? "+" : ""}
                {data.basis.toFixed(2)}
              </div>
              <div className="mt-1.5 flex items-center justify-between font-mono text-[10px]">
                <span
                  className={`rounded px-1 py-0.2 font-bold ${
                    data.basis >= 0
                      ? "bg-amber-500/20 text-amber-300"
                      : "bg-cyan-500/20 text-cyan-300"
                  }`}
                >
                  {data.basis >= 0 ? "PREMIUM" : "DISCOUNT"}
                </span>
                <span className="text-slate-400">
                  VN30: <strong className="text-slate-200">{data.vn30Spot.toFixed(1)}</strong>
                </span>
              </div>
            </div>
          </div>

          {/* LONG vs SHORT Bar */}
          <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-2">
            <div className="flex items-center justify-between font-mono text-[10px] font-bold">
              <span className="text-emerald-400">● LONG: {data.longPct}%</span>
              <span className="text-[9px] text-slate-400">
                {data.basis >= 0 ? "BASIS PREMIUM" : "BASIS DISCOUNT"}
              </span>
              <span className="text-rose-400">SHORT: {data.shortPct}% ●</span>
            </div>
            <div className="mt-1.5 flex h-2 w-full overflow-hidden rounded-full bg-slate-900">
              <div
                style={{ width: `${data.longPct}%` }}
                className="bg-gradient-to-r from-emerald-500 to-cyan-400 transition-all duration-500"
              />
              <div
                style={{ width: `${data.shortPct}%` }}
                className="bg-gradient-to-r from-rose-500 to-pink-500 transition-all duration-500"
              />
            </div>
          </div>

          {/* Intraday 1M Wave Sparkline */}
          <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-2">
            <div className="mb-1 flex items-center justify-between font-mono text-[9px]">
              <span className="font-bold text-slate-400">
                NHỊP SÓNG 1M (INTRADAY WAVE)
              </span>
              <span className="text-slate-300">
                H: <strong className="text-emerald-300">{data.high.toFixed(1)}</strong> · L:{" "}
                <strong className="text-rose-300">{data.low.toFixed(1)}</strong>
              </span>
            </div>
            <svg viewBox="0 0 280 58" className="h-[58px] w-full overflow-visible">
              <defs>
                <linearGradient id="f1mWaveFill" x1="0" y1="0" x2="0" y2="1">
                  <stop
                    offset="0%"
                    stopColor={isPositive ? "#10b981" : "#f43f5e"}
                    stopOpacity="0.35"
                  />
                  <stop
                    offset="100%"
                    stopColor={isPositive ? "#10b981" : "#f43f5e"}
                    stopOpacity="0.0"
                  />
                </linearGradient>
              </defs>
              <polygon points={svgWave.area} fill="url(#f1mWaveFill)" />
              <polyline
                points={svgWave.line}
                fill="none"
                stroke={isPositive ? "#34d399" : "#fb7185"}
                strokeWidth="2"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
              <circle
                cx={svgWave.lastX}
                cy={svgWave.lastY}
                r="3.2"
                fill={isPositive ? "#34d399" : "#fb7185"}
                className="animate-pulse"
              />
            </svg>
          </div>

          {/* Footer: KL HĐ, BIÊN, SOI CHART */}
          <div className="flex items-center justify-between pt-0.5 font-mono text-[11px]">
            <div className="flex items-center gap-3 text-slate-400">
              <span>
                KL HĐ:{" "}
                <strong className="text-slate-100">
                  {(data.contractVolume / 1000).toFixed(1)}K
                </strong>
              </span>
              <span>
                BIÊN:{" "}
                <strong className="text-cyan-300">
                  {data.rangePoints.toFixed(1)} đ
                </strong>
              </span>
            </div>

            <button
              type="button"
              onClick={onOpenF1mChart}
              className="flex items-center gap-1 rounded-lg border border-amber-400/70 bg-amber-500/20 px-2.5 py-1 text-[10px] font-extrabold text-amber-200 hover:bg-amber-500/35 transition shadow-[0_0_12px_rgba(245,158,11,0.25)]"
            >
              <LineChart className="h-3.5 w-3.5" />
              SOI CHART
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
