import { useMemo, useState } from "react";
import QRCode from "react-qr-code";
import { Copy, Plus, QrCode, Store } from "lucide-react";
import { useAccount, useChainId } from "wagmi";
import type { Address } from "viem";
import { buildPaymentQRCode } from "@/lib/qr";
import { createOrder } from "@/lib/orders";
import { Button, Card, GhostButton, Input } from "@/components/ui";

type ReceivePanelProps = {
  onOrderCreated?: () => void;
};

export function ReceivePanel({ onOrderCreated }: ReceivePanelProps) {
  const { address, isConnected } = useAccount();
  const chainId = useChainId();
  const [merchantAddress, setMerchantAddress] = useState("");
  const [amount, setAmount] = useState("12000");
  const [memo, setMemo] = useState("Order #1001");
  const [copyLabel, setCopyLabel] = useState("复制收款码");
  const [orderId, setOrderId] = useState(() => crypto.randomUUID());

  const recipient = (merchantAddress.trim() || address) as Address | undefined;

  const qrValue = useMemo(() => {
    if (!recipient) return "";

    try {
      return buildPaymentQRCode({
        orderId,
        recipient,
        chainId,
        fiatAmount: amount,
        fiatCurrency: "VND",
        memo,
      });
    } catch {
      return "";
    }
  }, [amount, chainId, memo, orderId, recipient]);

  function handleCreateOrder() {
    if (!recipient || !qrValue) return;

    createOrder({
      id: orderId,
      recipient,
      amount,
      fiatCurrency: "VND",
      settlementToken: "USDC",
      memo,
      chainId,
      chainName: chainId?.toString(),
      qrValue,
    });

    setOrderId(crypto.randomUUID());
    onOrderCreated?.();
  }

  async function copyQRCode() {
    if (!qrValue) return;
    await navigator.clipboard.writeText(qrValue);
    setCopyLabel("已复制");
    window.setTimeout(() => setCopyLabel("复制收款码"), 1500);
  }

  return (
    <Card className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.28em] text-slate-500">
            Receive Mode
          </p>
          <h2 className="mt-2 text-2xl font-extrabold text-slate-900">
            生成商户收款二维码
          </h2>
        </div>
        <div className="rounded-2xl bg-sky-100 p-3 text-sky-700">
          <Store size={22} />
        </div>
      </div>

      <div className="grid gap-3">
        <label className="text-sm font-semibold text-slate-700">收款地址</label>
        <Input
          value={merchantAddress}
          onChange={(event) => setMerchantAddress(event.target.value)}
          placeholder={address ?? "优先使用当前连接钱包地址"}
        />
        <label className="text-sm font-semibold text-slate-700">订单金额 (VND)</label>
        <Input
          value={amount}
          onChange={(event) => setAmount(event.target.value)}
          placeholder="12000"
        />
        <label className="text-sm font-semibold text-slate-700">订单备注</label>
        <Input
          value={memo}
          onChange={(event) => setMemo(event.target.value)}
          placeholder="Order #1001 / Coffee"
        />
      </div>

      <div className="rounded-3xl border border-[color:var(--color-line)] bg-white/70 p-5">
        {qrValue ? (
          <div className="flex flex-col items-center gap-4">
            <div className="rounded-[28px] bg-white p-4 shadow-[0_20px_60px_rgba(15,23,42,0.08)]">
              <QRCode value={qrValue} size={220} />
            </div>
            <p className="text-center text-sm text-slate-600">
              客户扫码后输入或确认 VND 金额，系统再换算成等值 USDC。
            </p>
          </div>
        ) : (
          <div className="flex min-h-[320px] flex-col items-center justify-center gap-4 rounded-[28px] border border-dashed border-[color:var(--color-line)] bg-white/60 p-6 text-center">
            <QrCode size={28} className="text-slate-400" />
            <p className="max-w-sm text-sm leading-6 text-slate-500">
              {isConnected
                ? "填写金额后即可生成收款二维码。"
                : "先连接钱包，或手动填写商户收款地址。"}
            </p>
          </div>
        )}
      </div>

      <div className="rounded-3xl border border-[color:var(--color-line)] bg-slate-950 p-4 text-sm text-slate-200">
        <p className="mb-2 text-xs uppercase tracking-[0.24em] text-slate-400">
          EIP-681 Payload
        </p>
        <p className="break-all">{qrValue || "暂未生成"}</p>
      </div>

      <div className="flex gap-3">
        <Button className="flex-1 gap-2" onClick={() => void copyQRCode()} disabled={!qrValue}>
          <Copy size={16} />
          {copyLabel}
        </Button>
        <Button className="flex-1 gap-2" onClick={handleCreateOrder} disabled={!qrValue}>
          <Plus size={16} />
          创建订单
        </Button>
        <GhostButton
          className="px-5"
          onClick={() => {
            setAmount("12000");
            setMemo("Order #1001");
          }}
        >
          重置表单
        </GhostButton>
      </div>
    </Card>
  );
}
