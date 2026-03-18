export type PaymentReceipt = {
  orderId?: string;
  hash: string;
  recipient: string;
  amount: string;
  fiatAmount?: string;
  fiatCurrency?: string;
  tokenSymbol?: string;
  quoteRate?: string;
  memo?: string;
  chainName?: string;
  paidAt: string;
};

export type OrderStatus = "draft" | "pending" | "paid";

export type PaymentOrder = {
  id: string;
  recipient: string;
  amount: string;
  fiatCurrency?: string;
  settlementToken?: string;
  memo?: string;
  chainId?: number;
  chainName?: string;
  qrValue: string;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
  paidHash?: string;
  paidAt?: string;
};
