import type { Metadata } from "next";
import { BarList } from "@/components/charts";
import { Card, PageHeader, StatCard } from "@/components/ui";
import { cities, customers, periodLabel, totals } from "@/lib/analytics";
import { formatCompact, formatDate, formatNumber, formatPercent, formatPrice } from "@/lib/format";

export const metadata: Metadata = { title: "Customers" };

export default function Customers() {
  const repeat = customers.filter((customer) => customer.orders > 1).length;

  return (
    <>
      <PageHeader title="Customers" subtitle={`Buyers with a paid order · ${periodLabel}`} />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Customers" value={formatNumber(customers.length)} hint="with a paid order" />
        <StatCard label="Repeat buyers" value={formatPercent(repeat / customers.length, 0)} hint={`${repeat} ordered more than once`} />
        <StatCard label="Revenue per customer" value={formatCompact(totals.revenue / customers.length)} hint="average over the period" />
      </div>

      <div className="mt-4 grid items-start gap-4 xl:grid-cols-3">
        <section className="card xl:col-span-2">
          <h2 className="card-title mb-3">Customers by spend</h2>
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>City</th>
                  <th className="text-right">Orders</th>
                  <th>Last order</th>
                  <th className="text-right">Spent</th>
                </tr>
              </thead>
              <tbody>
                {customers.map((customer) => (
                  <tr key={customer.name}>
                    <td>
                      <span className="mr-3 inline-flex h-8 w-8 items-center justify-center rounded-full bg-tint text-xs text-primary-dark">
                        {customer.name
                          .split(" ")
                          .map((part) => part[0])
                          .join("")}
                      </span>
                      <span className="font-semibold">{customer.name}</span>
                    </td>
                    <td className="text-muted">{customer.city}</td>
                    <td className="text-right">{customer.orders}</td>
                    <td className="text-muted">{customer.lastOrder && formatDate(customer.lastOrder)}</td>
                    <td className="text-right font-semibold">{formatPrice(customer.spent)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
        <Card title="Revenue by city">
          <BarList data={cities} format={formatCompact} />
        </Card>
      </div>
    </>
  );
}
