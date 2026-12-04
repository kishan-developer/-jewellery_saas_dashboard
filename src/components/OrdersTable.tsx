"use client";

import { useEffect, useState } from "react";
import type { Order, OrderStatus } from "@/lib/analytics";
import { ordersApi, useAuthSession } from "@/lib/apiClient";
import { formatDate, formatPrice } from "@/lib/format";
import { StatusBadge } from "./ui";

type Row = {
  id: string;
  date: string;
  customerName: string;
  city: string;
  itemsSummary: string;
  status: OrderStatus;
  total: number;
};

const VALID_STATUSES = new Set<OrderStatus>(["Delivered", "Shipped", "Processing", "Cancelled", "Returned"]);

function toStatus(raw: unknown): OrderStatus {
  const s = String(raw ?? "Processing") as OrderStatus;
  return VALID_STATUSES.has(s) ? s : "Processing";
}

export function OrdersTable({ orders }: { orders: Order[] }) {
  const auth = useAuthSession();
  const [liveRows, setLiveRows] = useState<Row[] | null>(null);

  useEffect(() => {
    if (!auth) {
      setLiveRows(null);
      return;
    }
    ordersApi
      .list(`?limit=${Math.max(10, orders.length)}`)
      .then((res) => {
        if (res.items?.length) {
          setLiveRows(
            res.items.map((o) => {
              const addr = (o.shippingAddress as Record<string, unknown> | undefined) ?? {};
              const items = Array.isArray(o.items) ? (o.items as Record<string, unknown>[]) : [];
              return {
                id: String(o.invoiceNumber ?? o.orderNumber ?? o._id),
                date: String(o.createdAt ?? "").slice(0, 10),
                customerName: String(o.customerName ?? "Customer"),
                city: String(addr.city ?? "Online"),
                itemsSummary:
                  items
                    .map((i) => `${String(i.name ?? "Jewellery")}${Number(i.quantity ?? 1) > 1 ? ` × ${i.quantity}` : ""}`)
                    .join(", ") || "Jewellery",
                status: toStatus(o.status),
                total: Number(o.total ?? 0),
              };
            }),
          );
        }
      })
      .catch(() => {});
  }, [auth, orders.length]);

  const rows: Row[] =
    liveRows ??
    orders.map((order) => ({
      id: order.id,
      date: order.date,
      customerName: order.customer.name,
      city: order.customer.city,
      itemsSummary: order.lines
        .map((line) => `${line.product.name}${line.quantity > 1 ? ` × ${line.quantity}` : ""}`)
        .join(", "),
      status: order.status,
      total: order.total,
    }));

  return (
    <div className="overflow-x-auto">
      <table className="table">
        <thead>
          <tr>
            <th>Order</th>
            <th>Date</th>
            <th>Customer</th>
            <th>Items</th>
            <th>Status</th>
            <th className="text-right">Total</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((order) => (
            <tr key={order.id}>
              <td className="font-semibold text-primary-dark">{order.id}</td>
              <td className="text-muted">{formatDate(order.date)}</td>
              <td>
                {order.customerName}
                <span className="ml-2 text-xs text-muted">{order.city}</span>
              </td>
              <td className="text-muted">{order.itemsSummary}</td>
              <td>
                <StatusBadge status={order.status} />
              </td>
              <td className="text-right font-semibold">{formatPrice(order.total)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
