import { useEffect, useState } from "react";
import { Link2, LogOut, Smartphone, Wallet } from "lucide-react";
import { useAccount, useConnect, useDisconnect } from "wagmi";
import { isWalletConnectEnabled } from "@/lib/wagmi";
import { Button, GhostButton } from "@/components/ui";

function shortenAddress(address?: string) {
  if (!address) return "";
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

export function WalletConnectCard() {
  const { address, isConnected, chain } = useAccount();
  const { connect, connectors, isPending } = useConnect();
  const { disconnect } = useDisconnect();
  const [connectingType, setConnectingType] = useState<
    "injected" | "walletConnect" | null
  >(null);

  const injectedConnector =
    connectors.find((connector) => connector.type === "injected") ?? null;
  const walletConnectConnector =
    connectors.find((connector) => connector.type === "walletConnect") ?? null;

  useEffect(() => {
    if (!isPending) {
      setConnectingType(null);
    }
  }, [isPending]);

  if (isConnected) {
    return (
      <div className="flex flex-col gap-3 rounded-3xl border border-[color:var(--color-line)] bg-white/70 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <p className="text-xs uppercase tracking-[0.24em] text-slate-500">
            Wallet Ready
          </p>
          <p className="text-base font-bold text-slate-900">{shortenAddress(address)}</p>
          <p className="text-sm text-slate-600">
            {chain?.name ?? "Unknown Chain"}
          </p>
        </div>
        <GhostButton onClick={() => disconnect()} className="gap-2">
          <LogOut size={16} />
          断开钱包
        </GhostButton>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 rounded-3xl border border-dashed border-[color:var(--color-line)] bg-white/55 p-4">
      <div className="space-y-1">
        <p className="text-xs uppercase tracking-[0.24em] text-slate-500">
          Connect Wallet
        </p>
        <p className="text-base font-bold text-slate-900">
          连接浏览器钱包或 WalletConnect
        </p>
        <p className="text-sm text-slate-600">
          桌面端可直接弹出 WalletConnect 二维码，移动端可通过兼容钱包深链拉起。
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <Button
          onClick={() => {
            if (!injectedConnector) return;
            setConnectingType("injected");
            connect({ connector: injectedConnector });
          }}
          disabled={isPending || !injectedConnector}
          className="gap-2"
        >
          <Wallet size={16} />
          {isPending && connectingType === "injected" ? "连接中..." : "浏览器钱包"}
        </Button>

        <Button
          onClick={() => {
            if (!walletConnectConnector) return;
            setConnectingType("walletConnect");
            connect({ connector: walletConnectConnector });
          }}
          disabled={isPending || !walletConnectConnector}
          className="gap-2 bg-slate-900 hover:bg-slate-800"
        >
          <Smartphone size={16} />
          {isPending && connectingType === "walletConnect"
            ? "连接中..."
            : "WalletConnect"}
        </Button>
      </div>

      <div className="grid gap-2 text-sm text-slate-600 sm:grid-cols-2">
        <div className="rounded-2xl border border-[color:var(--color-line)] bg-white/60 p-3">
          <div className="mb-1 flex items-center gap-2 font-semibold text-slate-800">
            <Wallet size={14} />
            浏览器钱包
          </div>
          <p>适合桌面端 MetaMask、OKX、Rabby 直接连接。</p>
        </div>
        <div className="rounded-2xl border border-[color:var(--color-line)] bg-white/60 p-3">
          <div className="mb-1 flex items-center gap-2 font-semibold text-slate-800">
            <Link2 size={14} />
            WalletConnect
          </div>
          <p>
            {isWalletConnectEnabled
              ? "适合移动端扫码或从钱包 App 深链唤起。"
              : "需先配置 VITE_WALLETCONNECT_PROJECT_ID 才能启用。"}
          </p>
        </div>
      </div>
    </div>
  );
}
