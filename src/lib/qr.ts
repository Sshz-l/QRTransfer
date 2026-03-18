import { isAddress, parseEther, type Address } from "viem";

export type ParsedPaymentRequest = {
  raw: string;
  orderId?: string;
  chainId?: number;
  recipient?: Address;
  amount?: string;
  fiatAmount?: string;
  fiatCurrency?: string;
  memo?: string;
  tokenAddress?: Address;
  functionName?: string;
  errors: string[];
};

export type PaymentQRCodePayload = {
  orderId?: string;
  recipient: Address;
  chainId?: number;
  amount?: string;
  fiatAmount?: string;
  fiatCurrency?: string;
  memo?: string;
};

function parseChainId(segment?: string) {
  if (!segment) return undefined;
  const chainId = Number(segment.replace("@", ""));
  return Number.isInteger(chainId) ? chainId : undefined;
}

function safeDecode(value: string | null) {
  if (!value) return undefined;
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

export function parsePaymentQRCode(input: string): ParsedPaymentRequest {
  const raw = input.trim();
  const errors: string[] = [];

  if (!raw) {
    return { raw, errors: ["二维码内容为空"] };
  }

  if (raw.startsWith("ethereum:")) {
    const payload = raw.replace("ethereum:", "");
    const [targetPart, queryString = ""] = payload.split("?");
    const [pathPart, functionName] = targetPart.split("/");
    const [recipientPart, chainPart] = pathPart.split("@");
    const params = new URLSearchParams(queryString);

    const recipient = isAddress(recipientPart)
      ? (recipientPart as Address)
      : undefined;

    if (!recipient) {
      errors.push("二维码里的收款地址无效");
    }

    const amount = safeDecode(params.get("value")) ?? safeDecode(params.get("amount"));
    const fiatAmount = safeDecode(params.get("fiatAmount"));
    const fiatCurrency = safeDecode(params.get("fiatCurrency"));
    const memo = safeDecode(params.get("memo")) ?? safeDecode(params.get("message"));
    const orderId = safeDecode(params.get("orderId"));

    const request: ParsedPaymentRequest = {
      raw,
      orderId,
      recipient,
      chainId: parseChainId(chainPart ? `@${chainPart}` : undefined),
      amount,
      fiatAmount,
      fiatCurrency,
      memo,
      functionName,
      tokenAddress: isAddress(params.get("address") ?? "")
        ? (params.get("address") as Address)
        : undefined,
      errors,
    };

    if (functionName === "transfer" && request.tokenAddress) {
      errors.push("当前 MVP 只支持原生币转账，暂不支持 ERC-20 Token 二维码");
    }

    if (amount) {
      try {
        parseEther(amount);
      } catch {
        errors.push("二维码金额格式无效，需为十进制原生币数量");
      }
    }

    return request;
  }

  if (isAddress(raw)) {
    return {
      raw,
      recipient: raw as Address,
      errors,
    };
  }

  errors.push("当前仅支持 EVM 地址或 EIP-681 二维码");
  return { raw, errors };
}

export function buildPaymentQRCode({
  orderId,
  recipient,
  chainId,
  amount,
  fiatAmount,
  fiatCurrency,
  memo,
}: PaymentQRCodePayload) {
  const params = new URLSearchParams();

  if (amount?.trim()) {
    parseEther(amount);
    params.set("value", amount.trim());
  }

  if (memo?.trim()) {
    params.set("memo", memo.trim());
  }

  if (orderId?.trim()) {
    params.set("orderId", orderId.trim());
  }

  if (fiatAmount?.trim()) {
    params.set("fiatAmount", fiatAmount.trim());
  }

  if (fiatCurrency?.trim()) {
    params.set("fiatCurrency", fiatCurrency.trim().toUpperCase());
  }

  const suffix = params.toString();
  const chainSegment = chainId ? `@${chainId}` : "";

  return `ethereum:${recipient}${chainSegment}${suffix ? `?${suffix}` : ""}`;
}
