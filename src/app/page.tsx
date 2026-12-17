import React from "react";
import { getMarketSnapshot } from "@/lib/vnMarketService";
import TaCockpitApp from "@/components/TaCockpitApp";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const initialSnapshot = await getMarketSnapshot(false);
  return <TaCockpitApp initialSnapshot={initialSnapshot} />;
}
