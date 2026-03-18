import type { StablecoinQuote } from "@/lib/quote";
import type { ParsedPaymentRequest } from "@/lib/qr";
import { Button, GhostButton } from "@/components/ui";

type PaymentConfirmModalProps = {
  open: boolean;
  request: ParsedPaymentRequest;
  amount: string;
  memo: string;
  targetChainName?: string;
  quote: StablecoinQuote | null;
  pending: boolean;
  onClose: () => void;
  onConfirm: () => void;
};

export function PaymentConfirmModal({
  open,
  request,
  amount,
  memo,
  targetChainName,
  quote,
  pending,
  onClose,
  onConfirm,
}: PaymentConfirmModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/40 p-4 backdrop-blur-sm sm:items-center">
      <div className="w-full max-w-lg rounded-[32px] border border-white/60 bg-white p-6 shadow-[0_32px_120px_rgba(15,23,42,0.2)]">
        <p className="text-xs uppercase tracking-[0.28em] text-slate-500">
          Final Check
        </p>
        <h3 className="mt-2 text-2xl font-extrabold text-slate-950">
          确认支付信息
        </h3>
        <div className="mt-5 space-y-3 rounded-3xl border border-[color:var(--color-line)] bg-slate-50 p-4 text-sm">
          <Row label="收款地址" value={request.recipient ?? "-"} />
          <Row label="支付网络" value={targetChainName ?? "当前钱包网络"} />
          <Row
            label="订单金额"
            value={quote ? `${quote.fiatAmount} ${quote.fiatCurrency}` : amount || "-"}
          />
          <Row
            label="支付金额"
            value={quote ? `${quote.tokenAmount} ${quote.tokenSymbol}` : "-"}
          />
          <Row
            label="成交汇率"
            value={
              quote
                ? `1 ${quote.tokenSymbol} = ${quote.rate} ${quote.fiatCurrency}`
                : "-"
            }
          />
          <Row label="订单备注" value={memo || "-"} />
        </div>
        <p className="mt-4 text-sm leading-6 text-slate-600">
          这个确认层是收银场景里必要的最小护栏，用来避免误扫、错链、错金额直接发起链上交易。
        </p>
        <div className="mt-6 flex gap-3">
          <GhostButton className="flex-1" onClick={onClose} disabled={pending}>
            返回修改
          </GhostButton>
          <Button className="flex-1" onClick={onConfirm} disabled={pending}>
            {pending ? "处理中..." : "确认提交"}
          </Button>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid gap-1 sm:grid-cols-[88px_1fr]">
      <span className="text-slate-500">{label}</span>
      <span className="break-all text-slate-900">{value}</span>
    </div>
  );
}
