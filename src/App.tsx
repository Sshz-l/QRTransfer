import { lazy, Suspense, useMemo, useState } from "react";
import { HandCoins, ShieldCheck, Wallet2, Zap } from "lucide-react";
import { OrderList } from "@/components/order-list";
import { PaymentRequestCard } from "@/components/payment-request-card";
import { PaymentReceiptCard } from "@/components/payment-receipt-card";
import { WalletConnectCard } from "@/components/wallet-connect";
import { useOrders } from "@/hooks/use-orders";
import type { PaymentReceipt } from "@/lib/payment";
import { parsePaymentQRCode } from "@/lib/qr";

const ScanPanel = lazy(async () => import("@/components/scan-panel").then((module) => ({ default: module.ScanPanel })));
const ReceivePanel = lazy(async () =>
  import("@/components/receive-panel").then((module) => ({ default: module.ReceivePanel })),
);

export function App() {
  const [scanValue, setScanValue] = useState("");
  const [mode, setMode] = useState<"pay" | "receive">("pay");
  const [receipt, setReceipt] = useState<PaymentReceipt | null>(null);
  const { orders, refreshOrders } = useOrders();

  const request = useMemo(() => {
    if (!scanValue) return null;
    return parsePaymentQRCode(scanValue);
  }, [scanValue]);

  function handleNewPayment() {
    setReceipt(null);
    setScanValue("");
    setMode("pay");
    refreshOrders();
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-7xl flex-col px-4 py-8 sm:px-6 lg:px-8">
      <section className="relative overflow-hidden rounded-[36px] border border-white/60 bg-white/55 px-6 py-8 shadow-[0_30px_120px_rgba(15,23,42,0.12)] backdrop-blur sm:px-8">
        <div className="absolute inset-y-0 right-[-120px] w-[280px] rounded-full bg-[radial-gradient(circle,_rgba(15,118,110,0.24),_transparent_65%)]" />
        <div className="relative">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/70 bg-white/70 px-3 py-1 text-xs font-bold uppercase tracking-[0.24em] text-slate-600">
            <Zap size={14} />
            QR Transfer MVP
          </div>
          <h1 className="mt-5 max-w-3xl text-4xl font-extrabold tracking-[-0.04em] text-slate-950 sm:text-5xl">
            用 React + wagmi 快速搭一个能扫码发起链上支付的前端 MVP
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-600 sm:text-base">
            面向线下或收银台场景，先聚焦最短链路：连接钱包、扫描二维码、解析 EIP-681、确认网络与金额、发起原生币转账。
          </p>

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <Feature
              title="扫码即填单"
              description="摄像头读取二维码，自动带入收款地址、链 ID 和金额。"
            />
            <Feature
              title="最小安全护栏"
              description="MVP 先做地址校验、网络切换提示、Token 二维码拦截。"
            />
          </div>
        </div>
      </section>

      <section className="mt-6">
        <WalletConnectCard />
      </section>

      <section className="mt-6 flex gap-3">
        <ModeButton
          active={mode === "pay"}
          icon={<Wallet2 size={16} />}
          label="用户付款"
          onClick={() => setMode("pay")}
        />
        <ModeButton
          active={mode === "receive"}
          icon={<HandCoins size={16} />}
          label="商户收款"
          onClick={() => setMode("receive")}
        />
      </section>

      <section className="mt-6 grid gap-6 lg:grid-cols-[1.08fr_0.92fr]">
        {mode === "pay" ? (
          <>
            <Suspense fallback={<PanelSkeleton title="扫码面板加载中" />}>
              <ScanPanel onScan={setScanValue} />
            </Suspense>
            {receipt ? (
              <PaymentReceiptCard receipt={receipt} onNewPayment={handleNewPayment} />
            ) : (
              <PaymentRequestCard
                request={request}
                onPaid={(nextReceipt) => {
                  setReceipt(nextReceipt);
                  refreshOrders();
                }}
              />
            )}
          </>
        ) : (
          <>
            <Suspense fallback={<PanelSkeleton title="收款面板加载中" />}>
              <ReceivePanel onOrderCreated={refreshOrders} />
            </Suspense>
            <OrderList orders={orders} />
          </>
        )}
      </section>
    </main>
  );
}

function PanelSkeleton({ title }: { title: string }) {
  return (
    <section className="rounded-[28px] border border-[color:var(--color-line)] bg-white/60 p-6 shadow-[0_24px_90px_rgba(15,23,42,0.08)] backdrop-blur">
      <p className="text-xs uppercase tracking-[0.28em] text-slate-500">{title}</p>
      <div className="mt-4 h-[360px] animate-pulse rounded-[24px] bg-slate-200/70" />
    </section>
  );
}

function Feature({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-3xl border border-white/70 bg-white/65 p-4">
      <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
        <ShieldCheck size={16} className="text-[color:var(--color-primary)]" />
        {title}
      </div>
      <p className="mt-2 text-sm leading-6 text-slate-600">{description}</p>
    </div>
  );
}

function ModeButton({
  active,
  icon,
  label,
  onClick,
}: {
  active: boolean;
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      className={[
        "inline-flex h-11 items-center gap-2 rounded-2xl px-4 text-sm font-semibold transition",
        active
          ? "bg-[color:var(--color-primary)] text-white shadow-[0_18px_50px_rgba(15,118,110,0.28)]"
          : "border border-[color:var(--color-line)] bg-white/70 text-slate-700 hover:bg-white",
      ].join(" ")}
      onClick={onClick}
    >
      {icon}
      {label}
    </button>
  );
}
