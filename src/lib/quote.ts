import type { SupportedStablecoin } from "@/lib/stablecoin";

export type StablecoinQuote = {
  tokenSymbol: string;
  tokenAmount: string;
  fiatAmount: string;
  fiatCurrency: string;
  rate: string;
  rateUpdatedAt?: number;
  expiresAt: number;
};

const COINGECKO_SIMPLE_PRICE_URL = "https://api.coingecko.com/api/v3/simple/price";

export async function fetchStablecoinQuote({
  fiatAmount,
  fiatCurrency,
  stablecoin,
}: {
  fiatAmount: string;
  fiatCurrency: string;
  stablecoin: SupportedStablecoin;
}) {
  const normalizedFiatAmount = Number(fiatAmount);
  if (!Number.isFinite(normalizedFiatAmount) || normalizedFiatAmount <= 0) {
    throw new Error("请输入有效的法币金额");
  }

  const search = new URLSearchParams({
    ids: stablecoin.coingeckoId,
    vs_currencies: fiatCurrency.toLowerCase(),
    include_last_updated_at: "true",
  });

  const response = await fetch(`${COINGECKO_SIMPLE_PRICE_URL}?${search.toString()}`);
  if (!response.ok) {
    throw new Error("汇率服务暂时不可用，请稍后重试");
  }

  const data = (await response.json()) as Record<
    string,
    Record<string, number | undefined>
  >;
  const priceInFiat = data[stablecoin.coingeckoId]?.[fiatCurrency.toLowerCase()];
  const rateUpdatedAt = data[stablecoin.coingeckoId]?.last_updated_at;

  if (!priceInFiat || priceInFiat <= 0) {
    throw new Error("未获取到有效汇率");
  }

  return {
    tokenSymbol: stablecoin.symbol,
    tokenAmount: (normalizedFiatAmount / priceInFiat).toFixed(4),
    fiatAmount: fiatAmount.trim(),
    fiatCurrency: fiatCurrency.toUpperCase(),
    rate: priceInFiat.toFixed(2),
    rateUpdatedAt,
    expiresAt: Date.now() + 30_000,
  } satisfies StablecoinQuote;
}
