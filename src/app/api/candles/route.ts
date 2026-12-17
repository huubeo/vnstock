import { NextRequest, NextResponse } from "next/server";
import { getSymbolCandles } from "@/lib/vnMarketService";
import { Timeframe } from "@/types/market";

export const dynamic = "force-dynamic";

const ALLOWED_TF = new Set<Timeframe>(["1m", "5m", "15m", "1H", "1D"]);

export async function GET(request: NextRequest) {
  const symbol = (request.nextUrl.searchParams.get("symbol") || "FPT").trim().toUpperCase();
  const rawTf = (request.nextUrl.searchParams.get("tf") || "1D") as Timeframe;
  const tf: Timeframe = ALLOWED_TF.has(rawTf) ? rawTf : "1D";
  const anchorRaw = request.nextUrl.searchParams.get("price");
  const anchorPrice = anchorRaw ? Number(anchorRaw) : undefined;

  try {
    const result = await getSymbolCandles(symbol, tf, anchorPrice);
    return NextResponse.json(
      {
        symbol,
        tf,
        ...result,
      },
      {
        headers: {
          "Cache-Control": "no-store, max-age=0",
        },
      }
    );
  } catch (error) {
    console.error("Failed to fetch candles:", error);
    return NextResponse.json(
      { error: "Unable to load candle data" },
      { status: 500 }
    );
  }
}
