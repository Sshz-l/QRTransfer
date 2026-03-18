import { useEffect, useMemo, useState } from "react";
import { AlertTriangle, ArrowRightLeft, CheckCircle2, RefreshCcw } from "lucide-react";
import {
  useAccount,
  useChainId,
  useSwitchChain,
  useWriteContract,
  useWaitForTransactionReceipt,
} from "wagmi";
import { parseUnits } from "viem";
import { markOrderPaid } from "@/lib/orders";
import { fetchStablecoinQuote, type StablecoinQuote } from "@/lib/quote";
import { erc20Abi, stablecoinByChainId } from "@/lib/stablecoin";
import { supportedChains } from "@/lib/wagmi";
import type { ParsedPaymentRequest } from "@/lib/qr";
import type { PaymentReceipt } from "@/lib/payment";
import { Button, Card, GhostButton, Input } from "@/components/ui";
import { PaymentConfirmModal } from "@/components/payment-confirm-modal";

type PaymentRequestCardProps = {
  request: ParsedPaymentRequest | null;
  onPaid?: (receipt: PaymentReceipt) => void;
};

function formatAddress(address?: string) {
  if (!address) return "-";
  return `${address.slice(0, 8)}...${address.slice(-6)}`;
}

export function PaymentRequestCard({
  request,
  onPaid,
}: PaymentRequestCardProps) {
  const { isConnected } = useAccount();
  const activeChainId = useChainId();
  const { switchChainAsync, isPending: isSwitching } = useSwitchChain();
  const [fiatAmount, setFiatAmount] = useState("");
  const [memo, setMemo] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [quote, setQuote] = useState<StablecoinQuote | null>(null);
  const [quoteError, setQuoteError] = useState("");
  const [quotePending, setQuotePending] = useState(false);

  useEffect(() => {
    setFiatAmount(request?.fiatAmount ?? request?.amount ?? "");
    setMemo(request?.memo ?? "");
    setConfirmOpen(false);
    setQuote(null);
    setQuoteError("");
  }, [request]);

  const { data: hash, isPending, writeContract, error } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash,
  });

  useEffect(() => {
    if (!isSuccess || !hash || !currentRequestSnapshot(request)?.recipient) return;

    const receipt = {
      orderId: request?.orderId,
      hash,
      recipient: currentRequestSnapshot(request)!.recipient!,
      amount: quote?.tokenAmount ?? "",
      fiatAmount: quote?.fiatAmount,
      fiatCurrency: quote?.fiatCurrency,
      tokenSymbol: quote?.tokenSymbol,
      quoteRate: quote?.rate,
      memo,
      chainName: supportedChains.find((chain) => chain.id === request?.chainId)?.name,
      paidAt: new Date().toLocaleString("zh-CN"),
    } satisfies PaymentReceipt;

    if (receipt.orderId) {
      markOrderPaid(receipt.orderId, receipt);
    }

    onPaid?.(receipt);
  }, [hash, isSuccess, memo, onPaid, quote, request]);

  if (!request) {
    return (
      <Card className="flex min-h-[420px] flex-col justify-center gap-4">
        <p className="text-xs uppercase tracking-[0.28em] text-slate-500">
          Payment Request
        </p>
        <h2 className="text-2xl font-extrabold text-slate-900">
          等待扫码结果
        </h2>
        <p className="max-w-md text-sm leading-6 text-slate-600">
          MVP 只做最短闭环：读取二维码，解析收款地址与金额，确认后发起链上原生币转账。
        </p>
      </Card>
    );
  }

  const currentRequest = request;
  const targetChain = supportedChains.find((chain) => chain.id === currentRequest.chainId);
  const settlementToken = useMemo(
    () => (currentRequest.chainId ? stablecoinByChainId[currentRequest.chainId] : undefined),
    [currentRequest.chainId],
  );
  const needsSwitch = Boolean(currentRequest.chainId && currentRequest.chainId !== activeChainId);
  const canSubmit =
    isConnected &&
    !needsSwitch &&
    Boolean(settlementToken) &&
    Boolean(currentRequest.recipient) &&
    currentRequest.errors.length === 0 &&
    Boolean(quote) &&
    Date.now() < (quote?.expiresAt ?? 0);

  async function refreshQuote() {
    if (!settlementToken) {
      setQuote(null);
      setQuoteError("当前链路未配置稳定币结算，MVP 仅支持 Ethereum / Polygon 的 USDC");
      return;
    }

    if (!fiatAmount.trim()) {
      setQuote(null);
      setQuoteError("");
      return;
    }

    setQuotePending(true);
    setQuoteError("");

    try {
      const nextQuote = await fetchStablecoinQuote({
        fiatAmount,
        fiatCurrency: currentRequest.fiatCurrency ?? "VND",
        stablecoin: settlementToken,
      });
      setQuote(nextQuote);
    } catch (quoteFetchError) {
      setQuote(null);
      setQuoteError(
        quoteFetchError instanceof Error ? quoteFetchError.message : "获取报价失败",
      );
    } finally {
      setQuotePending(false);
    }
  }

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void refreshQuote();
    }, 400);

    return () => window.clearTimeout(timeoutId);
  }, [fiatAmount, currentRequest.fiatCurrency, settlementToken]);

  async function handlePay() {
    if (!currentRequest.recipient || !quote || !settlementToken) return;

    if (needsSwitch && currentRequest.chainId) {
      await switchChainAsync({ chainId: currentRequest.chainId });
      return;
    }

    writeContract({
      address: settlementToken.address,
      abi: erc20Abi,
      functionName: "transfer",
      args: [
        currentRequest.recipient,
        parseUnits(quote.tokenAmount, settlementToken.decimals),
      ],
    });
  }

  return (
    <Card className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.28em] text-slate-500">
            Payment Request
          </p>
          <h2 className="mt-2 text-2xl font-extrabold text-slate-900">
            确认并发起转账
          </h2>
        </div>
        <div className="rounded-2xl bg-emerald-100 p-3 text-[color:var(--color-primary)]">
          <ArrowRightLeft size={22} />
        </div>
      </div>

      <div className="grid gap-3 rounded-3xl border border-[color:var(--color-line)] bg-white/70 p-4 text-sm text-slate-700">
        <Row label="订单编号" value={currentRequest.orderId ?? "-"} />
        <Row label="收款地址" value={formatAddress(currentRequest.recipient)} />
        <Row label="目标网络" value={targetChain?.name ?? currentRequest.chainId?.toString() ?? "未指定"} />
        <Row label="结算币种" value={settlementToken?.symbol ?? "当前链暂不支持"} />
        <Row label="扫码模式" value={currentRequest.functionName ? "EIP-681" : "Plain Address"} />
        <Row label="原始内容" value={currentRequest.raw} long />
      </div>

      <div className="space-y-3">
        <label className="text-sm font-semibold text-slate-700">
          订单金额 ({currentRequest.fiatCurrency ?? "VND"})
        </label>
        <Input
          value={fiatAmount}
          onChange={(event) => setFiatAmount(event.target.value)}
          placeholder="12000"
        />
        <label className="text-sm font-semibold text-slate-700">备注</label>
        <Input value={memo} onChange={(event) => setMemo(event.target.value)} placeholder="Coffee / Order #1001" />
      </div>

      <div className="rounded-3xl border border-[color:var(--color-line)] bg-white/70 p-4 text-sm text-slate-700">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <p className="font-semibold text-slate-900">实时稳定币报价</p>
            <p className="text-xs text-slate-500">输入 VND 后自动换算成等值 USDC</p>
          </div>
          <GhostButton
            className="h-9 gap-2 px-3 text-xs"
            onClick={() => void refreshQuote()}
            disabled={quotePending}
          >
            <RefreshCcw size={14} />
            {quotePending ? "刷新中..." : "刷新报价"}
          </GhostButton>
        </div>
        <div className="grid gap-2">
          <Row
            label="法币金额"
            value={
              fiatAmount
                ? `${fiatAmount} ${currentRequest.fiatCurrency ?? "VND"}`
                : "-"
            }
          />
          <Row
            label="应付金额"
            value={quote ? `${quote.tokenAmount} ${quote.tokenSymbol}` : "-"}
          />
          <Row
            label="实时汇率"
            value={
              quote
                ? `1 ${quote.tokenSymbol} = ${quote.rate} ${quote.fiatCurrency}`
                : "-"
            }
          />
          <Row
            label="报价状态"
            value={
              quote
                ? Date.now() < quote.expiresAt
                  ? "有效"
                  : "已过期，请刷新"
                : quotePending
                  ? "获取中..."
                  : "-"
            }
          />
        </div>
      </div>

      {currentRequest.errors.length > 0 ? (
        <div className="rounded-3xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <div className="mb-2 flex items-center gap-2 font-semibold">
            <AlertTriangle size={16} />
            当前二维码不可直接支付
          </div>
          {currentRequest.errors.map((item) => (
            <p key={item}>{item}</p>
          ))}
        </div>
      ) : null}

      {quoteError ? (
        <div className="rounded-3xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {quoteError}
        </div>
      ) : null}

      {needsSwitch ? (
        <div className="rounded-3xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          当前钱包网络与二维码要求不一致，需要先切换到 {targetChain?.name ?? currentRequest.chainId}。
        </div>
      ) : null}

      {isSuccess ? (
        <div className="rounded-3xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
          <div className="mb-1 flex items-center gap-2 font-semibold">
            <CheckCircle2 size={16} />
            转账已确认
          </div>
          <p className="break-all">交易哈希：{hash}</p>
        </div>
      ) : null}

      {error ? (
        <div className="rounded-3xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error.message}
        </div>
      ) : null}

      <div className="flex gap-3">
        <Button
          className="flex-1"
          disabled={!canSubmit || isPending || isConfirming || isSwitching}
          onClick={() => {
            if (needsSwitch) {
              void handlePay();
              return;
            }
            setConfirmOpen(true);
          }}
        >
          {needsSwitch
            ? isSwitching
              ? "切换网络中..."
              : "先切换网络"
            : isPending
              ? "等待钱包确认..."
              : isConfirming
                ? "链上确认中..."
                : "确认支付"}
        </Button>
        <GhostButton className="px-5" onClick={() => window.location.reload()}>
          重置
        </GhostButton>
      </div>

      <PaymentConfirmModal
        open={confirmOpen}
        request={currentRequest}
        amount={fiatAmount}
        memo={memo}
        targetChainName={targetChain?.name}
        quote={quote}
        pending={isPending || isConfirming}
        onClose={() => setConfirmOpen(false)}
        onConfirm={() => {
          setConfirmOpen(false);
          void handlePay();
        }}
      />
    </Card>
  );
}

function currentRequestSnapshot(request: ParsedPaymentRequest | null) {
  if (!request || !request.recipient || request.errors.length > 0) return null;
  return request;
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
    <div className="grid gap-1 sm:grid-cols-[96px_1fr] sm:items-start">
      <span className="text-slate-500">{label}</span>
      <span className={long ? "break-all" : ""}>{value}</span>
    </div>
  );
}
