import type { PaymentOrder, PaymentReceipt } from "@/lib/payment";

const STORAGE_KEY = "qr-transfer-orders";

function readOrders(): PaymentOrder[] {
  if (typeof window === "undefined") return [];

  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) return [];

  try {
    return JSON.parse(raw) as PaymentOrder[];
  } catch {
    return [];
  }
}

function writeOrders(orders: PaymentOrder[]) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
}

export function listOrders() {
  return readOrders().sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export function createOrder(input: Omit<PaymentOrder, "createdAt" | "updatedAt" | "status">) {
  const now = new Date().toISOString();
  const order: PaymentOrder = {
    ...input,
    status: "pending",
    createdAt: now,
    updatedAt: now,
  };

  writeOrders([order, ...readOrders()]);
  return order;
}

export function markOrderPaid(orderId: string, receipt: PaymentReceipt) {
  const nextOrders = readOrders().map((order) =>
    order.id === orderId
      ? {
          ...order,
          status: "paid" as const,
          updatedAt: new Date().toISOString(),
          paidHash: receipt.hash,
          paidAt: receipt.paidAt,
        }
      : order,
  );

  writeOrders(nextOrders);
  return nextOrders.find((order) => order.id === orderId) ?? null;
}
