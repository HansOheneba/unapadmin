import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { isAccraInhouse } from "@/lib/delivery";
import { formatMoney, relative } from "@/lib/format";
import {
  OrderStatusBadge,
  PaymentStatusBadge,
} from "@/components/shared/status-badge";
import type { Order } from "@/types";

function deliveryLabel(order: Order, riderName?: string): string {
  if (!isAccraInhouse(order)) return "Outside Accra";
  if (order.status === "delivered" && order.riderId) {
    return `Delivered by ${riderName ?? order.riderId}`;
  }
  if (order.riderId) return riderName ?? order.riderId;
  return "No rider";
}

export function OrderListCard({
  order,
  riderName,
}: {
  order: Order;
  riderName?: string;
}) {
  const items = order.items ?? [];
  const firstItem = items[0];
  const more = Math.max(0, items.length - 1);
  const qty = items.reduce((s, i) => s + (i.quantity || 0), 0);

  return (
    <Link
      href={`/admin/orders/${order.id}`}
      className="flex items-start gap-3 px-4 py-3.5 touch-manipulation active:bg-zinc-50"
    >
      <div className="min-w-0 flex-1 space-y-1.5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="truncate font-medium text-zinc-900">
              {order.orderNumber ?? order.id}
            </div>
            <div className="truncate text-sm text-zinc-600">
              {order.customerName}
            </div>
          </div>
          <div className="shrink-0 text-right">
            <div className="text-sm font-semibold text-zinc-900">
              {formatMoney(order.total)}
            </div>
            <div className="text-xs text-zinc-400">{relative(order.createdAt)}</div>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <OrderStatusBadge status={order.status} />
          <PaymentStatusBadge status={order.paymentStatus} />
        </div>
        <div className="text-xs text-zinc-500">
          {qty} item{qty === 1 ? "" : "s"}
          {firstItem
            ? ` · ${firstItem.productName}${more > 0 ? ` +${more}` : ""}`
            : ""}
          {" · "}
          {deliveryLabel(order, riderName)}
        </div>
      </div>
      <ChevronRight className="mt-1 h-4 w-4 shrink-0 text-zinc-300" />
    </Link>
  );
}
