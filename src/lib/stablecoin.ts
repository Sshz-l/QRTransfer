import { erc20Abi, type Address } from "viem";

export type SupportedStablecoin = {
  symbol: "USDC";
  decimals: 6;
  coingeckoId: "usd-coin";
  address: Address;
};

export const stablecoinByChainId: Partial<Record<number, SupportedStablecoin>> = {
  1: {
    symbol: "USDC",
    decimals: 6,
    coingeckoId: "usd-coin",
    address: "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
  },
  137: {
    symbol: "USDC",
    decimals: 6,
    coingeckoId: "usd-coin",
    address: "0x3c499c542cEF5E3811e1192ce70d8cC03d5c3359",
  },
  11155111: {
    symbol: "USDC",
    decimals: 6,
    coingeckoId: "usd-coin",
    address: "0x1c7D4B196Cb0C7B01d743Fbc6116a902379C7238",
  },
  80002: {
    symbol: "USDC",
    decimals: 6,
    coingeckoId: "usd-coin",
    address: "0x41E94Eb019C0762f9Bfcf9Fb1E58725BfB0e7582",
  },
};

export { erc20Abi };
