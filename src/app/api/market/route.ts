import { NextRequest, NextResponse } from "next/server";
import { getMarketSnapshot } from "@/lib/vnMarketService";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const mode = request.nextUrl.searchParams.get("mode");
  const preferMock = mode === "mock";

  try {
    const snapshot = await getMarketSnapshot(preferMock);
    return NextResponse.json(snapshot, {
      headers: {
        "Cache-Control": "no-store, max-age=0",
      },
    });
  } catch (error) {
    console.error("Failed to fetch market snapshot:", error);
    return NextResponse.json(
      { error: "Unable to load market data" },
      { status: 500 }
    );
  }
}
