import { NextRequest, NextResponse } from "next/server";
import { scanRealWhales1M } from "@/lib/vnMarketService";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const symbolsParam = request.nextUrl.searchParams.get("symbols");
  const extraSymbols = symbolsParam
    ? symbolsParam
        .split(",")
        .map((s) => s.trim().toUpperCase())
        .filter((s) => s.length >= 2 && s.length <= 8)
    : [];

  try {
    const result = await scanRealWhales1M(extraSymbols);
    return NextResponse.json(result, {
      headers: {
        "Cache-Control": "no-store, max-age=0",
      },
    });
  } catch (error) {
    console.error("Failed to scan 1M whales:", error);
    return NextResponse.json(
      { error: "Unable to scan whale orders" },
      { status: 500 }
    );
  }
}
