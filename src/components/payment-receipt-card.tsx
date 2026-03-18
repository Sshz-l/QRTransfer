import { CheckCheck, ReceiptText, RotateCcw } from "lucide-react";
import type { PaymentReceipt } from "@/lib/payment";
import { Button, Card, GhostButton } from "@/components/ui";

type PaymentReceiptCardProps = {
  receipt: PaymentReceipt;
  onNewPayment: () => void;
};

export function PaymentReceiptCard({
  receipt,
  onNewPayment,
}: PaymentReceiptCardProps) {
  return (
    <Card className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.28em] text-slate-500">
            Payment Receipt
          </p>
          <h2 className="mt-2 text-2xl font-extrabold text-slate-900">
            支付已完成
          </h2>
        </div>
        <div className="rounded-2xl bg-emerald-100 p-3 text-emerald-700">
          <ReceiptText size={22} />
        </div>
      </div>

      <div className="rounded-3xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-700">
        <div className="flex items-center gap-2 text-sm font-semibold">
          <CheckCheck size={16} />
          链上交易已确认，可以作为前端回执页展示给用户或商户。
        </div>
      </div>

      <div className="grid gap-3 rounded-3xl border border-[color:var(--color-line)] bg-white/70 p-4 text-sm text-slate-700">
        <Row label="订单编号" value={receipt.orderId || "-"} />
        <Row label="支付网络" value={receipt.chainName ?? "-"} />
        <Row label="收款地址" value={receipt.recipient} />
        <Row label="支付金额" value={`${receipt.amount} ${receipt.tokenSymbol ?? ""}`.trim()} />
        <Row
          label="订单金额"
          value={
            receipt.fiatAmount && receipt.fiatCurrency
              ? `${receipt.fiatAmount} ${receipt.fiatCurrency}`
              : "-"
          }
        />
        <Row label="成交汇率" value={receipt.quoteRate ? `1 ${receipt.tokenSymbol} = ${receipt.quoteRate} ${receipt.fiatCurrency}` : "-"} />
        <Row label="订单备注" value={receipt.memo || "-"} />
        <Row label="确认时间" value={receipt.paidAt} />
        <Row label="交易哈希" value={receipt.hash} long />
      </div>

      <div className="flex gap-3">
        <Button className="flex-1" onClick={onNewPayment}>
          返回继续扫码
        </Button>
        <GhostButton className="gap-2 px-5" onClick={() => window.location.reload()}>
          <RotateCcw size={16} />
          刷新页面
        </GhostButton>
      </div>
    </Card>
  );
}

function Row({
  label,
  value,
  long,
}: {
  label: string;
  value: string;
  long?: boolean;
}) {
  return (
    <div className="grid gap-1 sm:grid-cols-[88px_1fr] sm:items-start">
      <span className="text-slate-500">{label}</span>
      <span className={long ? "break-all" : ""}>{value}</span>
    </div>
  );
}
