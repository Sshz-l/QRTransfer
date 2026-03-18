import { createConfig, http } from "wagmi";
import { injected, walletConnect } from "wagmi/connectors";
import { mainnet, polygon, polygonAmoy, sepolia } from "wagmi/chains";

export const networkMode =
  import.meta.env.VITE_NETWORK_MODE?.trim().toLowerCase() === "testnet"
    ? "testnet"
    : "mainnet";
export const supportedChains =
  networkMode === "testnet" ? ([sepolia, polygonAmoy] as const) : ([mainnet, polygon] as const);
export const walletConnectProjectId =
  import.meta.env.VITE_WALLETCONNECT_PROJECT_ID?.trim() ?? "";
export const isWalletConnectEnabled = walletConnectProjectId.length > 0;
export const appUrl =
  import.meta.env.VITE_PUBLIC_APP_URL?.trim() ||
  (typeof window !== "undefined" ? window.location.origin : "http://localhost:5173");

export const wagmiConfig = createConfig({
  chains: supportedChains,
  connectors: [
    injected({
      shimDisconnect: true,
    }),
    ...(isWalletConnectEnabled
      ? [
          walletConnect({
            projectId: walletConnectProjectId,
            showQrModal: true,
            metadata: {
              name: "QR Transfer MVP",
              description: "Scan-to-pay MVP for EVM wallet payments",
              url: appUrl,
              icons: [`${appUrl}/favicon.ico`],
            },
          }),
        ]
      : []),
  ],
  transports: Object.fromEntries(
    supportedChains.map((chain) => [chain.id, http()]),
  ) as Record<(typeof supportedChains)[number]["id"], ReturnType<typeof http>>,
});
