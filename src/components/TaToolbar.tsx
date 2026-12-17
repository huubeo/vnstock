"use client";

import React, { useState } from "react";
import {
  Activity,
  Fish,
  Globe,
  LineChart,
  Maximize2,
  Pause,
  Play,
  TrendingUp,
  Zap,
  ZoomIn,
  ZoomOut,
} from "lucide-react";

interface TaToolbarProps {
  liveTime: string;
  isLive: boolean;
  onToggleLive: () => void;
  stage2Only: boolean;
  onToggleStage2: () => void;
  upOnly: boolean;
  onToggleUpOnly: () => void;
  showMacro: boolean;
  onOpenMacro: () => void;
  showDerivatives: boolean;
  onToggleDerivatives: () => void;
  showWhales: boolean;
  onToggleWhales: () => void;
  onOpenChartSymbol: (symbol: string) => void;
  zoom: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onFitScreen: () => void;
}

export default function TaToolbar({
  liveTime,
  isLive,
  onToggleLive,
  stage2Only,
  onToggleStage2,
  upOnly,
  onToggleUpOnly,
  showMacro,
  onOpenMacro,
  showDerivatives,
  onToggleDerivatives,
  showWhales,
  onToggleWhales,
  onOpenChartSymbol,
  zoom,
  onZoomIn,
  onZoomOut,
  onFitScreen,
}: TaToolbarProps) {
  const [symbolInput, setSymbolInput] = useState("");

  const handleSubmitChart = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = symbolInput.trim().toUpperCase();
    if (!cleaned) return;
    onOpenChartSymbol(cleaned);
    setSymbolInput("");
  };

  return (
    <div className="relative z-30 mx-2 mt-1.5 flex items-center justify-center gap-1 overflow-x-auto whitespace-nowrap rounded-xl border border-slate-700/60 bg-[#0b1220]/90 px-2.5 py-1 backdrop-blur-md shadow-[0_6px_18px_rgba(0,0,0,0.4)]">
      {/* Live clock + Pause/Play */}
      <div className="flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-950/75 px-2.5 py-1">
        <span
          className={`h-2 w-2 rounded-full ${
            isLive
              ? "bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.9)] animate-pulse"
              : "bg-slate-500"
          }`}
        />
        <span className="font-mono text-xs font-semibold text-rose-300">
          {isLive ? "LIVE" : "PAUSED"} - {liveTime}
        </span>
      </div>

      <button
        type="button"
        onClick={onToggleLive}
        className={`flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-bold transition ${
          isLive
            ? "border-rose-500/50 bg-rose-500/15 text-rose-300 hover:bg-rose-500/25"
            : "border-emerald-500/50 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25"
        }`}
      >
        {isLive ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
        {isLive ? "PAUSE LIVE" : "START LIVE"}
      </button>

      <div className="h-4 w-px bg-slate-700/70 mx-0.5 hidden sm:block" />

      {/* STAGE 2 Filter */}
      <button
        type="button"
        onClick={onToggleStage2}
        title="Lọc & làm nổi bật các cổ phiếu đạt chuẩn Minervini Stage 2 Uptrend"
        className={`flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-bold transition ${
          stage2Only
            ? "border-cyan-400 bg-cyan-500/25 text-cyan-200 shadow-[0_0_12px_rgba(34,211,238,0.35)]"
            : "border-slate-700/80 bg-slate-900/80 text-cyan-300 hover:border-cyan-500/50"
        }`}
      >
        <TrendingUp className="h-3.5 w-3.5" />
        STAGE 2
      </button>

      {/* MÃ TĂNG / TẤT CẢ */}
      <button
        type="button"
        onClick={onToggleUpOnly}
        title="Chuyển đổi giữa chỉ hiển thị mã tăng hoặc 100% cổ phiếu toàn bảng"
        className={`flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-bold transition ${
          upOnly
            ? "border-emerald-400/70 bg-emerald-500/20 text-emerald-300 shadow-[0_0_12px_rgba(16,185,129,0.25)]"
            : "border-slate-600 bg-slate-800/80 text-slate-200 hover:border-emerald-400/50"
        }`}
      >
        <Activity className="h-3.5 w-3.5" />
        {upOnly ? "MÃ TĂNG" : "TẤT CẢ (100%)"}
      </button>

      <div className="h-4 w-px bg-slate-700/70 mx-0.5 hidden sm:block" />

      {/* VĨ MÔ */}
      <button
        type="button"
        onClick={onOpenMacro}
        className={`flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-bold transition ${
          showMacro
            ? "border-sky-400 bg-sky-500/25 text-sky-200"
            : "border-slate-700/80 bg-slate-900/80 text-sky-300 hover:border-sky-400/60"
        }`}
      >
        <Globe className="h-3.5 w-3.5" />
        VĨ MÔ
      </button>

      {/* PHÁI SINH F1M */}
      <button
        type="button"
        onClick={onToggleDerivatives}
        className={`flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-bold transition ${
          showDerivatives
            ? "border-amber-400 bg-amber-500/20 text-amber-200 shadow-[0_0_12px_rgba(245,158,11,0.28)]"
            : "border-slate-700/80 bg-slate-900/80 text-amber-300 hover:border-amber-400/60"
        }`}
      >
        <Zap className="h-3.5 w-3.5" />
        PHÁI SINH F1M
      </button>

      {/* CÁ MẬP WHALE */}
      <button
        type="button"
        onClick={onToggleWhales}
        className={`flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-bold transition ${
          showWhales
            ? "border-cyan-400 bg-cyan-500/20 text-cyan-200 shadow-[0_0_12px_rgba(34,211,238,0.28)]"
            : "border-slate-700/80 bg-slate-900/80 text-cyan-300 hover:border-cyan-400/60"
        }`}
      >
        <Fish className="h-3.5 w-3.5" />
        CÁ MẬP WHALE
      </button>

      <div className="h-4 w-px bg-slate-700/70 mx-0.5 hidden md:block" />

      {/* Quick Chart Search */}
      <form onSubmit={handleSubmitChart} className="flex items-center gap-1">
        <input
          type="text"
          value={symbolInput}
          onChange={(e) => setSymbolInput(e.target.value)}
          placeholder="Mã CP..."
          maxLength={10}
          className="w-[86px] rounded-lg border border-slate-700/80 bg-slate-950/90 px-2 py-1 font-mono text-xs uppercase text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
        />
        <button
          type="submit"
          className="flex items-center gap-1 rounded-lg border border-emerald-500/50 bg-emerald-500/15 px-2.5 py-1 text-[11px] font-bold text-emerald-300 hover:bg-emerald-500/25 transition"
        >
          <LineChart className="h-3.5 w-3.5" />
          CHART
        </button>
      </form>

      <div className="h-4 w-px bg-slate-700/70 mx-0.5 hidden lg:block" />

      {/* Zoom Controls */}
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={onZoomIn}
          title="Phóng to (+)"
          className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-700/80 bg-slate-900/80 text-slate-200 hover:border-cyan-400 hover:text-cyan-300 transition"
        >
          <ZoomIn className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={onZoomOut}
          title="Thu nhỏ (-)"
          className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-700/80 bg-slate-900/80 text-slate-200 hover:border-cyan-400 hover:text-cyan-300 transition"
        >
          <ZoomOut className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={onFitScreen}
          title="Tự động co giãn toàn bộ bảng mạch vừa khung hình"
          className="flex items-center gap-1 rounded-lg border border-slate-500/80 bg-slate-800/85 px-2.5 py-1 text-[11px] font-bold text-white hover:border-cyan-400 hover:text-cyan-200 transition"
        >
          <Maximize2 className="h-3 w-3" />
          FIT SCREEN
          <span className="ml-0.5 font-mono text-[10px] text-slate-400">
            {Math.round(zoom * 100)}%
          </span>
        </button>
      </div>
    </div>
  );
}
