"use client";

import React from "react";
import {
  Activity,
  BarChart3,
  PieChart,
  Radio,
  ShieldCheck,
  Sparkles,
  Trophy,
  RefreshCw,
} from "lucide-react";

interface TopHeaderProps {
  source: "LIVE_API" | "MOCK_SIMULATOR";
  sourceDetail: string;
  forceMock: boolean;
  onToggleSourceMode: () => void;
  onRefreshNow: () => void;
  isRefreshing: boolean;
  onShowToast: (msg: string) => void;
}

export default function TopHeader({
  source,
  sourceDetail,
  forceMock,
  onToggleSourceMode,
  onRefreshNow,
  isRefreshing,
  onShowToast,
}: TopHeaderProps) {
  return (
    <header className="relative z-40 mx-2 mt-1.5 rounded-xl border border-slate-700/60 bg-[#0b1220]/90 px-3 py-1.5 backdrop-blur-md shadow-[0_8px_24px_rgba(0,0,0,0.45)]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        {/* Left: Brand Logo */}
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-400 via-cyan-400 to-blue-500 p-[1.5px] shadow-[0_0_14px_rgba(16,185,129,0.35)]">
            <div className="flex h-full w-full items-center justify-center rounded-[7px] bg-[#080e1a]">
              <Activity className="h-4 w-4 text-emerald-400" />
            </div>
          </div>
          <div className="leading-tight">
            <div className="flex items-center gap-1.5">
              <span className="text-sm font-extrabold tracking-wide text-white">
                VN<span className="text-emerald-400">STOCK</span>
              </span>
              <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[9px] font-semibold text-emerald-300 border border-emerald-500/30">
                PRO
              </span>
            </div>
            <p className="text-[10px] text-slate-400 hidden sm:block">
              Real-time Technical &amp; Order Flow Terminal
            </p>
          </div>
        </div>

        {/* Center: Main Navigation Pills */}
        <nav className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() =>
              onShowToast(
                "Tab Bộ Lọc & Xếp Hạng có thể mở rộng thêm ở giai đoạn tiếp theo. Hiện đang tập trung toàn bộ tính năng Phân Tích TA."
              )
            }
            className="hidden md:flex items-center gap-1.5 rounded-full border border-slate-700/70 bg-slate-900/70 px-3.5 py-1.5 text-xs font-semibold text-slate-300 hover:border-slate-500 hover:text-white transition"
          >
            <Trophy className="h-3.5 w-3.5 text-amber-400" />
            Bộ Lọc & Xếp Hạng
          </button>

          <button
            type="button"
            className="flex items-center gap-1.5 rounded-full border border-emerald-400/60 bg-emerald-500/15 px-4 py-1.5 text-xs font-bold text-emerald-300 shadow-[0_0_14px_rgba(16,185,129,0.25)]"
          >
            <BarChart3 className="h-3.5 w-3.5 text-emerald-400" />
            Phân Tích TA
          </button>

          <button
            type="button"
            onClick={() =>
              onShowToast(
                "Click bất kỳ mã cổ phiếu nào trên bảng để xem nhanh chỉ số P/E, P/B, ROE, Stage 2, SEPA & Order Flow trong Chart Modal."
              )
            }
            className="hidden md:flex items-center gap-1.5 rounded-full border border-slate-700/70 bg-slate-900/70 px-3.5 py-1.5 text-xs font-semibold text-slate-300 hover:border-slate-500 hover:text-white transition"
          >
            <PieChart className="h-3.5 w-3.5 text-cyan-400" />
            Phân Tích FA
          </button>
        </nav>

        {/* Right: Data Source Status & Actions */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleSourceMode}
            title={`${sourceDetail} — Click để chuyển chế độ nguồn dữ liệu (Auto Live API / Force Simulator)`}
            className={`flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-mono font-semibold transition ${
              source === "LIVE_API" && !forceMock
                ? "border-emerald-500/50 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25"
                : "border-cyan-500/45 bg-cyan-500/10 text-cyan-300 hover:bg-cyan-500/20"
            }`}
          >
            <Radio
              className={`h-3 w-3 ${
                source === "LIVE_API" ? "text-emerald-400 animate-pulse" : "text-cyan-400"
              }`}
            />
            <span>{source === "LIVE_API" ? "VPS LIVE API" : "LIVE SIMULATOR"}</span>
          </button>

          <button
            type="button"
            onClick={onRefreshNow}
            title="Đồng bộ lại dữ liệu từ API ngay"
            className="flex h-7 w-7 items-center justify-center rounded-full border border-slate-700/80 bg-slate-900/80 text-slate-300 hover:border-cyan-400/60 hover:text-cyan-300 transition"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? "animate-spin text-cyan-400" : ""}`} />
          </button>

          <div className="hidden lg:flex items-center gap-1.5 rounded-full border border-amber-500/45 bg-gradient-to-r from-amber-500/20 to-orange-500/15 px-3 py-1 text-[11px] font-bold text-amber-300">
            <Sparkles className="h-3.5 w-3.5 text-amber-400" />
            REALTIME COCKPIT
          </div>

          <div className="hidden xl:flex items-center gap-1 rounded-full border border-slate-700/70 bg-slate-900/70 px-2.5 py-1 text-[11px] font-semibold text-slate-400">
            <ShieldCheck className="h-3.5 w-3.5 text-cyan-400" />
            HOSE · HNX · UPCOM
          </div>
        </div>
      </div>
    </header>
  );
}
