import { useEffect, useState } from "react";
import type { PaymentOrder } from "@/lib/payment";
import { listOrders } from "@/lib/orders";

export function useOrders() {
  const [orders, setOrders] = useState<PaymentOrder[]>([]);

  function refreshOrders() {
    setOrders(listOrders());
  }

  useEffect(() => {
    refreshOrders();
  }, []);

  return {
    orders,
    refreshOrders,
  };
}
