import { getPriceState } from "@/lib/formatters";
import { MarketBreadth, StockQuote } from "@/types/market";

export function computeBreadth(stocks: StockQuote[]): MarketBreadth {
  let ceil = 0;
  let up = 0;
  let ref = 0;
  let down = 0;
  let floor = 0;

  for (const s of stocks) {
    const st = getPriceState(s.price, s.refPrice, s.ceilPrice, s.floorPrice);
    if (st === "ceil") ceil++;
    else if (st === "up") up++;
    else if (st === "ref") ref++;
    else if (st === "down") down++;
    else floor++;
  }

  return { ceil, up, ref, down, floor, total: stocks.length };
}
