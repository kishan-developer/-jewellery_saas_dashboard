import type { Metadata } from "next";
import { ColumnChart } from "@/components/charts";
import { OrdersTable } from "@/components/OrdersTable";
import { Card, PageHeader, StatusBadge } from "@/components/ui";
import { monthly, orders, periodLabel, statusCounts } from "@/lib/analytics";
import { formatNumber, formatPercent } from "@/lib/format";

export const metadata: Metadata = { title: "Orders" };

export default function Orders() {
  return (
    <>
      <PageHeader title="Orders" subtitle={`${formatNumber(orders.length)} orders placed · ${periodLabel}`} />

      <div className="grid gap-4 xl:grid-cols-3">
        <Card title="Orders per month" subtitle="Paid orders" className="xl:col-span-2">
          <ColumnChart data={monthly.map((month) => ({ label: month.label, value: month.orders }))} format={formatNumber} />
        </Card>
        <Card title="Order status" subtitle="All orders in the period">
          <ul className="space-y-3 text-sm">
            {statusCounts.map(({ status, count }) => (
              <li key={status} className="flex items-center justify-between gap-3">
                <StatusBadge status={status} />
                <span>
                  {count}
                  <span className="ml-2 text-xs text-muted">{formatPercent(count / orders.length)}</span>
                </span>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <section className="card mt-4">
        <h2 className="card-title mb-3">Latest 30 orders</h2>
        <OrdersTable orders={orders.slice(0, 30)} />
      </section>
    </>
  );
}
