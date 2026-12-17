"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { DEFAULT_WATCHLIST } from "@/data/vnUniverse";
import { formatTimeHMS } from "@/lib/formatters";
import { computeBreadth } from "@/lib/clientBreadth";
import {
  DerivativesState,
  MarketBreadth,
  MarketSnapshot,
  StockQuote,
  WhaleOrder,
} from "@/types/market";
import TopHeader from "./TopHeader";
import TaToolbar from "./TaToolbar";
import LeftColumnPanels from "./LeftColumnPanels";
import SectorBoard from "./SectorBoard";
import SignalsRack from "./SignalsRack";
import WhaleCockpit from "./WhaleCockpit";
import DerivativesCockpit from "./DerivativesCockpit";
import ChartModal from "./ChartModal";
import MacroModal from "./MacroModal";

interface TaCockpitAppProps {
  initialSnapshot: MarketSnapshot;
}

const BOARD_BASE_WIDTH = 1488;
const DEFAULT_BOARD_HEIGHT = 760;
const WATCHLIST_STORAGE_KEY = "vnstock_watchlist_v1";

export default function TaCockpitApp({ initialSnapshot }: TaCockpitAppProps) {
  const [stocks, setStocks] = useState<StockQuote[]>(initialSnapshot.stocks);
  const [universeBreadth, setUniverseBreadth] = useState<MarketBreadth>(
    initialSnapshot.universeBreadth
  );
  const [fullMarketBreadth, setFullMarketBreadth] = useState<MarketBreadth>(
    initialSnapshot.fullMarketBreadth
  );
  const [derivatives, setDerivatives] = useState<DerivativesState>(
    initialSnapshot.derivatives
  );
  const [whales, setWhales] = useState<WhaleOrder[]>(initialSnapshot.whales);
  const [whaleSource, setWhaleSource] = useState<"LIVE_1M" | "MOCK_SIMULATOR">(
    initialSnapshot.source === "LIVE_API" ? "LIVE_1M" : "MOCK_SIMULATOR"
  );
  const [whaleSessionDate, setWhaleSessionDate] = useState<string>("");
  const [isLoadingWhales, setIsLoadingWhales] = useState<boolean>(false);

  const [source, setSource] = useState<"LIVE_API" | "MOCK_SIMULATOR">(
    initialSnapshot.source
  );
  const [sourceDetail, setSourceDetail] = useState<string>(
    initialSnapshot.sourceDetail
  );
  const [forceMock, setForceMock] = useState<boolean>(false);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  // Toolbar controls
  const [isLive, setIsLive] = useState<boolean>(true);
  const [liveTime, setLiveTime] = useState<string>("--:--:--");
  const [stage2Only, setStage2Only] = useState<boolean>(false);
  const [upOnly, setUpOnly] = useState<boolean>(false);

  // Floating Cockpits & Modals
  const [showWhales, setShowWhales] = useState<boolean>(false);
  const [showDerivatives, setShowDerivatives] = useState<boolean>(false);
  const [showMacro, setShowMacro] = useState<boolean>(false);
  const [chartSymbol, setChartSymbol] = useState<string | null>(null);
  const [topZ, setTopZ] = useState<{ whale: number; deriv: number }>({
    whale: 50,
    deriv: 51,
  });

  // Watchlist persisted in localStorage
  const [watchlist, setWatchlist] = useState<string[]>(DEFAULT_WATCHLIST);
  const [toast, setToast] = useState<string | null>(null);

  // Zoom & Pan canvas state
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const boardRef = useRef<HTMLDivElement | null>(null);
  const [boardHeight, setBoardHeight] = useState<number>(DEFAULT_BOARD_HEIGHT);
  const [zoom, setZoom] = useState<number>(0.92);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const panDragRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  }>({ active: false, startX: 0, startY: 0, origX: 0, origY: 0 });

  const showToastMessage = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  // Load watchlist & initialize client clock after hydration
  useEffect(() => {
    setLiveTime(formatTimeHMS());
    try {
      const saved = window.localStorage.getItem(WATCHLIST_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setWatchlist(parsed.filter((x) => typeof x === "string"));
        }
      }
    } catch {
      // ignore
    }
  }, []);

  const persistWatchlist = useCallback((next: string[]) => {
    setWatchlist(next);
    try {
      window.localStorage.setItem(WATCHLIST_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  }, []);

  // Auto fit screen helper measuring actual rendered board dimensions
  const fitToScreen = useCallback(() => {
    const vp = viewportRef.current;
    if (!vp) return;
    const measuredH = boardRef.current?.offsetHeight || DEFAULT_BOARD_HEIGHT;
    setBoardHeight(measuredH);
    const availW = vp.clientWidth - 20;
    const availH = vp.clientHeight - 16;
    const scaleX = availW / BOARD_BASE_WIDTH;
    const scaleY = availH / measuredH;
    const nextZoom = Math.max(0.42, Math.min(1.12, Math.min(scaleX, scaleY)));
    setZoom(Number(nextZoom.toFixed(2)));
    setPan({ x: 0, y: 0 });
  }, []);

  useEffect(() => {
    fitToScreen();
    const raf = requestAnimationFrame(() => fitToScreen());
    const onResize = () => fitToScreen();
    window.addEventListener("resize", onResize);

    const ro =
      typeof ResizeObserver !== "undefined" && boardRef.current
        ? new ResizeObserver(() => {
            if (boardRef.current) {
              setBoardHeight(boardRef.current.offsetHeight || DEFAULT_BOARD_HEIGHT);
            }
          })
        : null;
    if (ro && boardRef.current) {
      ro.observe(boardRef.current);
    }

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      ro?.disconnect();
    };
  }, [fitToScreen]);

  // Fetch real 1-minute intraday whale bars (> 3 Billion VND) in GMT+7 from VPS
  const fetchRealWhales = useCallback(async (extraSymbols?: string[]) => {
    setIsLoadingWhales(true);
    try {
      const qs =
        extraSymbols && extraSymbols.length > 0
          ? `?symbols=${encodeURIComponent(extraSymbols.slice(0, 12).join(","))}`
          : "";
      const res = await fetch(`/api/whales${qs}`, { cache: "no-store" });
      if (!res.ok) return;
      const json = await res.json();
      if (Array.isArray(json.orders)) {
        setWhales(json.orders);
        setWhaleSource(json.source === "LIVE_1M" ? "LIVE_1M" : "MOCK_SIMULATOR");
        if (typeof json.sessionDate === "string") {
          setWhaleSessionDate(json.sessionDate);
        }
      }
    } catch {
      // keep existing orders
    } finally {
      setIsLoadingWhales(false);
    }
  }, []);

  // Fetch snapshot from backend API proxy with real tick diff
  const fetchSnapshot = useCallback(
    async (preferMockFlag: boolean) => {
      setIsRefreshing(true);
      try {
        const res = await fetch(
          `/api/market${preferMockFlag ? "?mode=mock" : ""}`,
          { cache: "no-store" }
        );
        if (!res.ok) return;
        const data: MarketSnapshot = await res.json();

        setStocks((prevStocks) => {
          const prevMap = new Map(prevStocks.map((s) => [s.symbol, s]));
          return data.stocks.map((nextItem) => {
            const old = prevMap.get(nextItem.symbol);
            let tickDir: "up" | "down" | null = null;
            if (old) {
              if (nextItem.price > old.price) tickDir = "up";
              else if (nextItem.price < old.price) tickDir = "down";
            }
            return { ...nextItem, lastTickDir: tickDir };
          });
        });

        setUniverseBreadth(data.universeBreadth);
        setFullMarketBreadth(data.fullMarketBreadth);
        setDerivatives(data.derivatives);
        setSource(data.source);
        setSourceDetail(data.sourceDetail);
        if (data.source === "MOCK_SIMULATOR" && preferMockFlag) {
          setWhales(data.whales);
          setWhaleSource("MOCK_SIMULATOR");
        }
        setLiveTime(formatTimeHMS());
      } catch {
        // Keep existing state seamlessly
      } finally {
        setIsRefreshing(false);
      }
    },
    []
  );

  // Initial load of real 1M whales on mount (when not forced to mock)
  useEffect(() => {
    if (!forceMock) {
      fetchRealWhales();
    }
  }, [forceMock, fetchRealWhales]);

  // Live clock (GMT+7) + periodic backend sync (5s for VPS LIVE API, 20s for 1M Whales)
  useEffect(() => {
    if (!isLive) return;
    const clockTimer = setInterval(() => {
      setLiveTime(formatTimeHMS());
    }, 1000);

    const pollMs = !forceMock && source === "LIVE_API" ? 5000 : 20000;
    const apiTimer = setInterval(() => {
      fetchSnapshot(forceMock);
    }, pollMs);

    const whaleTimer = !forceMock
      ? setInterval(() => {
          fetchRealWhales();
        }, 20000)
      : null;

    return () => {
      clearInterval(clockTimer);
      clearInterval(apiTimer);
      if (whaleTimer) clearInterval(whaleTimer);
    };
  }, [isLive, forceMock, source, fetchSnapshot, fetchRealWhales]);

  // Smooth real-time micro-tick simulator ONLY when running in MOCK_SIMULATOR mode
  useEffect(() => {
    if (!isLive || (source === "LIVE_API" && !forceMock)) return;

    const tickTimer = setInterval(() => {
      setStocks((prev) => {
        const next: StockQuote[] = prev.map((s) => ({ ...s, lastTickDir: null }));
        const count = 5;
        const pickedIndices = new Set<number>();
        while (pickedIndices.size < Math.min(count, next.length)) {
          pickedIndices.add(Math.floor(Math.random() * next.length));
        }

        let whaleCandidate: StockQuote | null = null;

        pickedIndices.forEach((idx) => {
          const item = next[idx];
          const step = item.price < 10 ? 0.05 : item.price < 50 ? 0.05 : 0.1;
          const dir = Math.random() > 0.46 ? 1 : -1;
          const nextPrice = Number(
            Math.max(
              item.floorPrice,
              Math.min(item.ceilPrice, item.price + dir * step)
            ).toFixed(2)
          );
          const nextChange = Number((nextPrice - item.refPrice).toFixed(2));
          const nextChangePct = Number(
            ((nextChange / Math.max(0.1, item.refPrice)) * 100).toFixed(2)
          );
          const addedVol = Math.round((5000 + Math.random() * 45000) / 100) * 100;
          const nextVol = item.volume + addedVol;
          const nextVal = Number(((nextVol * nextPrice) / 1_000_000).toFixed(2));

          const updated: StockQuote = {
            ...item,
            price: nextPrice,
            change: nextChange,
            changePct: nextChangePct,
            volume: nextVol,
            valueBillion: nextVal,
            rvol: item.avgVol10d > 0 ? Math.round((nextVol / item.avgVol10d) * 100) : item.rvol,
            lastTickDir: nextPrice > item.price ? "up" : nextPrice < item.price ? "down" : null,
          };

          next[idx] = updated;
          if (!whaleCandidate || updated.valueBillion > whaleCandidate.valueBillion) {
            whaleCandidate = updated;
          }
        });

        const ub = computeBreadth(next);
        setUniverseBreadth(ub);

        // Emit a new whale order ~60% of ticks
        if (whaleCandidate && Math.random() > 0.35) {
          const target = whaleCandidate as StockQuote;
          const valueB = Number((3.1 + Math.random() * 9.5).toFixed(2));
          const shares = Math.max(
            20000,
            Math.round(((valueB * 1_000_000) / Math.max(1, target.price)) / 1000) * 1000
          );
          const now = new Date();
          const newOrder: WhaleOrder = {
            id: `wh-${now.getTime()}-${Math.random().toString(36).slice(2, 6)}`,
            time: formatTimeHMS(now),
            timestamp: now.getTime(),
            symbol: target.symbol,
            side: target.lastTickDir === "down" ? "SELL" : "BUY",
            volume: shares,
            price: target.price,
            valueBillion: Number(((shares * target.price) / 1_000_000).toFixed(2)),
            isHuge500k: shares >= 500_000,
          };
          setWhales((wPrev) => [newOrder, ...wPrev].slice(0, 80));
        }

        return next;
      });

      // Micro-update VN30F1M derivatives state
      setDerivatives((prev) => {
        const delta = (Math.random() > 0.48 ? 1 : -1) * (Math.random() > 0.5 ? 0.2 : 0.1);
        const nextPrice = Number((prev.price + delta).toFixed(1));
        const nextChange = Number((nextPrice - prev.refPrice).toFixed(1));
        const nextChangePct = Number(((nextChange / prev.refPrice) * 100).toFixed(2));
        const nextBasis = Number((nextPrice - prev.vn30Spot).toFixed(2));
        const nextLong = Math.max(
          25,
          Math.min(78, prev.longPct + (delta > 0 ? 1 : -1))
        );
        const nextShort = 100 - nextLong;
        const nextStatus: DerivativesState["status"] =
          nextLong >= 58 ? "LONG MẠNH" : nextShort >= 58 ? "SHORT MẠNH" : "GIẰNG CO";
        const nextHigh = Math.max(prev.high, nextPrice);
        const nextLow = Math.min(prev.low, nextPrice);
        const nextWave = [
          ...prev.intradayWave.slice(1),
          {
            time: formatTimeHMS().slice(0, 5),
            value: nextPrice,
          },
        ];

        return {
          ...prev,
          price: nextPrice,
          change: nextChange,
          changePct: nextChangePct,
          basis: nextBasis,
          longPct: nextLong,
          shortPct: nextShort,
          status: nextStatus,
          high: nextHigh,
          low: nextLow,
          rangePoints: Number((nextHigh - nextLow).toFixed(1)),
          contractVolume: prev.contractVolume + Math.round(15 + Math.random() * 85),
          intradayWave: nextWave,
        };
      });
    }, 2400);

    return () => clearInterval(tickTimer);
  }, [isLive]);

  // Handlers
  const stockMap = useMemo(
    () => new Map(stocks.map((s) => [s.symbol, s])),
    [stocks]
  );

  const handleAddWatchlist = useCallback(
    (raw: string) => {
      const tokens = raw
        .toUpperCase()
        .split(/[\s,;]+/)
        .map((t) => t.trim())
        .filter((t) => t.length >= 2 && t.length <= 8);

      if (tokens.length === 0) return;

      const added: string[] = [];
      const next = [...watchlist];
      for (const sym of tokens) {
        if (!next.includes(sym)) {
          if (stockMap.has(sym)) {
            next.unshift(sym);
            added.push(sym);
          } else {
            showToastMessage(`Mã "${sym}" chưa có trong danh mục Universe hiện tại.`);
          }
        }
      }
      if (added.length > 0) {
        persistWatchlist(next);
        showToastMessage(`Đã thêm ${added.join(", ")} vào danh sách theo dõi.`);
      }
    },
    [watchlist, stockMap, persistWatchlist, showToastMessage]
  );

  const handleRemoveWatchlist = useCallback(
    (symbol: string) => {
      persistWatchlist(watchlist.filter((s) => s !== symbol));
    },
    [watchlist, persistWatchlist]
  );

  const handleOpenChartSymbol = useCallback((symbol: string) => {
    setChartSymbol(symbol.toUpperCase());
  }, []);

  const handleToggleSourceMode = useCallback(() => {
    const nextMock = !forceMock;
    setForceMock(nextMock);
    fetchSnapshot(nextMock);
    showToastMessage(
      nextMock
        ? "Đã chuyển sang chế độ Live Simulator (Mô phỏng Real-time)."
        : "Đang thử kết nối trực tiếp VPS Live API..."
    );
  }, [forceMock, fetchSnapshot, showToastMessage]);

  // Background Canvas Panning & Ctrl+Wheel Zoom
  const handleCanvasMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (
      target.closest("button") ||
      target.closest("input") ||
      target.closest("form")
    ) {
      return;
    }
    panDragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      origX: pan.x,
      origY: pan.y,
    };
  };

  const handleCanvasMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!panDragRef.current.active) return;
    setPan({
      x: panDragRef.current.origX + (e.clientX - panDragRef.current.startX),
      y: panDragRef.current.origY + (e.clientY - panDragRef.current.startY),
    });
  };

  const handleCanvasMouseUp = () => {
    panDragRef.current.active = false;
  };

  const handleCanvasWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (!e.ctrlKey) return;
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.08 : -0.08;
    setZoom((z) => Number(Math.max(0.45, Math.min(1.4, z + delta)).toFixed(2)));
  };

  const activeChartStock = chartSymbol ? stockMap.get(chartSymbol) ?? null : null;

  return (
    <div className="cockpit-bg flex h-screen w-screen flex-col overflow-hidden select-none">
      {/* Top Floating Header */}
      <TopHeader
        source={source}
        sourceDetail={sourceDetail}
        forceMock={forceMock}
        onToggleSourceMode={handleToggleSourceMode}
        onRefreshNow={() => fetchSnapshot(forceMock)}
        isRefreshing={isRefreshing}
        onShowToast={showToastMessage}
      />

      {/* Secondary TA Control Toolbar */}
      <TaToolbar
        liveTime={liveTime}
        isLive={isLive}
        onToggleLive={() => setIsLive((v) => !v)}
        stage2Only={stage2Only}
        onToggleStage2={() => setStage2Only((v) => !v)}
        upOnly={upOnly}
        onToggleUpOnly={() => setUpOnly((v) => !v)}
        showMacro={showMacro}
        onOpenMacro={() => setShowMacro(true)}
        showDerivatives={showDerivatives}
        onToggleDerivatives={() => {
          setShowDerivatives((v) => !v);
          setTopZ((z) => ({ ...z, deriv: Math.max(z.whale, z.deriv) + 1 }));
        }}
        showWhales={showWhales}
        onToggleWhales={() => {
          setShowWhales((v) => !v);
          setTopZ((z) => ({ ...z, whale: Math.max(z.whale, z.deriv) + 1 }));
        }}
        onOpenChartSymbol={handleOpenChartSymbol}
        zoom={zoom}
        onZoomIn={() =>
          setZoom((z) => Number(Math.min(1.4, z + 0.1).toFixed(2)))
        }
        onZoomOut={() =>
          setZoom((z) => Number(Math.max(0.45, z - 0.1).toFixed(2)))
        }
        onFitScreen={fitToScreen}
      />

      {/* Main Zoomable / Pannable Circuit Board Viewport */}
      <main
        ref={viewportRef}
        onMouseDown={handleCanvasMouseDown}
        onMouseMove={handleCanvasMouseMove}
        onMouseUp={handleCanvasMouseUp}
        onMouseLeave={handleCanvasMouseUp}
        onWheel={handleCanvasWheel}
        className="relative flex-1 overflow-auto cursor-grab active:cursor-grabbing"
      >
        <div className="flex min-h-full w-full items-center justify-center p-2">
          <div
            style={{
              width: Math.ceil(BOARD_BASE_WIDTH * zoom),
              height: Math.ceil(boardHeight * zoom),
            }}
            className="relative shrink-0"
          >
            <div
              ref={boardRef}
              style={{
                width: BOARD_BASE_WIDTH,
                transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                transformOrigin: "top left",
              }}
              className="relative transition-transform duration-150 ease-out"
            >
              {/* Glowing Cyan-Emerald Circuit Bus Connector SVG Overlay */}
              <svg
                width={BOARD_BASE_WIDTH}
                height={Math.max(boardHeight, 720)}
                viewBox={`0 0 ${BOARD_BASE_WIDTH} ${Math.max(boardHeight, 720)}`}
                className="pointer-events-none absolute top-0 left-0 z-0"
              >
                <defs>
                  <linearGradient id="circuitGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.85" />
                    <stop offset="50%" stopColor="#10b981" stopOpacity="0.95" />
                    <stop offset="100%" stopColor="#22d3ee" stopOpacity="0.85" />
                  </linearGradient>
                </defs>

                {/* Top horizontal main bus connecting Left -> Center Sectors -> Right Signals */}
                <path
                  d="M 142 20 L 142 6 L 1258 6 L 1258 20"
                  className="circuit-line"
                />
                <path
                  d="M 142 20 L 142 6 L 1258 6 L 1258 20"
                  className="circuit-pulse"
                />

                {/* Vertical circuit spines feeding the 3 Sector Columns */}
                <path
                  d={`M 410 6 L 410 ${Math.max(boardHeight - 30, 620)}`}
                  className="circuit-line"
                  opacity="0.45"
                />
                <path
                  d={`M 656 6 L 656 ${Math.max(boardHeight - 30, 620)}`}
                  className="circuit-line"
                  opacity="0.45"
                />
                <path
                  d={`M 902 6 L 902 ${Math.max(boardHeight - 60, 580)}`}
                  className="circuit-line"
                  opacity="0.45"
                />

                {/* Junction nodes */}
                {[142, 410, 656, 902, 1258].map((cx) => (
                  <circle
                    key={cx}
                    cx={cx}
                    cy={6}
                    r={3.5}
                    fill="#22d3ee"
                    className="drop-shadow-[0_0_6px_rgba(34,211,238,0.95)]"
                  />
                ))}
              </svg>

              {/* 3-Section Board Content */}
              <div className="relative z-10 flex items-start gap-4 px-2 pt-3 pb-2">
                <LeftColumnPanels
                  stocks={stocks}
                  universeBreadth={universeBreadth}
                  fullMarketBreadth={fullMarketBreadth}
                  watchlist={watchlist}
                  onAddWatchlist={handleAddWatchlist}
                  onRemoveWatchlist={handleRemoveWatchlist}
                  onSelectStock={handleOpenChartSymbol}
                />

                <SectorBoard
                  stocks={stocks}
                  upOnly={upOnly}
                  stage2Only={stage2Only}
                  onToggleUpOnly={() => setUpOnly((v) => !v)}
                  onSelectStock={handleOpenChartSymbol}
                />

                <SignalsRack
                  stocks={stocks}
                  stage2Only={stage2Only}
                  onSelectStock={handleOpenChartSymbol}
                />
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Floating Draggable Cockpit: CÁ MẬP WHALE */}
      {showWhales && (
        <WhaleCockpit
          orders={whales}
          stockMap={stockMap}
          whaleSource={whaleSource}
          sessionDate={whaleSessionDate}
          isLoading={isLoadingWhales}
          onRefresh={() => fetchRealWhales()}
          onClear={() => setWhales([])}
          onClose={() => setShowWhales(false)}
          onSelectStock={handleOpenChartSymbol}
          zIndex={topZ.whale}
          onFocus={() =>
            setTopZ((z) => ({ ...z, whale: Math.max(z.whale, z.deriv) + 1 }))
          }
        />
      )}

      {/* Floating Draggable Cockpit: VN30F1M FLOW */}
      {showDerivatives && (
        <DerivativesCockpit
          data={derivatives}
          onClose={() => setShowDerivatives(false)}
          onOpenF1mChart={() => handleOpenChartSymbol("VN30F1M")}
          zIndex={topZ.deriv}
          onFocus={() =>
            setTopZ((z) => ({ ...z, deriv: Math.max(z.whale, z.deriv) + 1 }))
          }
        />
      )}

      {/* Interactive Chart & Order Flow Modal */}
      {chartSymbol && (
        <ChartModal
          symbol={chartSymbol}
          stock={activeChartStock}
          derivatives={derivatives}
          onClose={() => setChartSymbol(null)}
        />
      )}

      {/* Global Macro & Sector News Modal */}
      {showMacro && (
        <MacroModal
          stockMap={stockMap}
          onClose={() => setShowMacro(false)}
          onSelectStock={handleOpenChartSymbol}
        />
      )}

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-4 left-1/2 z-[120] -translate-x-1/2 rounded-xl border border-cyan-500/50 bg-[#0b1528]/95 px-4 py-2 text-xs font-semibold text-cyan-200 shadow-[0_12px_32px_rgba(0,0,0,0.6)] backdrop-blur-md">
          {toast}
        </div>
      )}
    </div>
  );
}
