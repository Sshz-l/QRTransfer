import { CheckCircle2, Clock3, Receipt } from "lucide-react";
import type { PaymentOrder } from "@/lib/payment";
import { Card } from "@/components/ui";

type OrderListProps = {
  orders: PaymentOrder[];
};

export function OrderList({ orders }: OrderListProps) {
  return (
    <Card className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.28em] text-slate-500">
            Orders
          </p>
          <h2 className="mt-2 text-2xl font-extrabold text-slate-900">
            本地订单状态
          </h2>
        </div>
        <div className="rounded-2xl bg-slate-100 p-3 text-slate-700">
          <Receipt size={22} />
        </div>
      </div>

      {orders.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[color:var(--color-line)] bg-white/60 p-6 text-sm text-slate-500">
          还没有订单。先在收款模式创建一笔收款单，再用付款模式扫码完成它。
        </div>
      ) : (
        <div className="space-y-3">
          {orders.slice(0, 6).map((order) => (
            <div
              key={order.id}
              className="rounded-3xl border border-[color:var(--color-line)] bg-white/70 p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-bold text-slate-900">{order.memo || order.id}</p>
                  <p className="mt-1 text-xs text-slate-500">{order.id}</p>
                </div>
                <StatusChip status={order.status} />
              </div>
              <div className="mt-3 grid gap-1 text-sm text-slate-600">
                <p>
                  订单金额：{order.amount} {order.fiatCurrency || ""}
                </p>
                <p>结算币种：{order.settlementToken || "-"}</p>
                <p>网络：{order.chainName || order.chainId || "-"}</p>
                <p className="break-all">收款：{order.recipient}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}

function StatusChip({ status }: { status: PaymentOrder["status"] }) {
  if (status === "paid") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
        <CheckCircle2 size={12} />
        已支付
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700">
      <Clock3 size={12} />
      待支付
    </span>
  );
}
