import Link from "next/link";
import { AreaChart, BarList, DonutChart } from "@/components/charts";
import { OrdersTable } from "@/components/OrdersTable";
import { Badge, Card, PageHeader, StatCard } from "@/components/ui";
import { categorySales, funnel, monthly, orders, periodLabel, productSales, totals, trafficSources } from "@/lib/analytics";
import { digitalBullionStats, initialSellerKycApplications, initialUsers, notificationsData, stockRecords } from "@/lib/dashboardData";
import { formatCompact, formatNumber, formatPercent, formatPrice } from "@/lib/format";
import goldRates from "@store/data/gold-rates.json";
import { vendors } from "@store/lib/vendors";

export default function Overview() {
  const lowStockCount = stockRecords.filter((item) => item.quantity <= item.reorderLevel).length;
  const activeStaff = initialUsers.filter((user) => user.role !== "customer" && user.status === "Active").length;
  const unreadAlerts = notificationsData.filter((item) => item.unread).length;

  return (
    <>
      <PageHeader
        title="Marketplace Overview"
        subtitle={`Multi-Vendor Jewellery Marketplace · ${vendors.length} Verified Partner Jewellers · ${periodLabel}`}
        actions={
          <div className="flex flex-wrap gap-2">
            <Link
              href="/seller-kyc-applications"
              className="rounded-[10px] border border-line bg-white px-3.5 py-2 text-xs font-semibold text-ink transition-colors hover:border-primary hover:text-primary-dark"
            >
              Seller KYC ({initialSellerKycApplications.filter((a) => a.status === "Pending KYC").length})
            </Link>
            <Link
              href="/products/new"
              className="rounded-[10px] bg-primary px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-primary-dark"
            >
              + Add Product
            </Link>
            <Link
              href="/all-users"
              className="rounded-[10px] border border-line bg-white px-3.5 py-2 text-xs font-semibold text-ink transition-colors hover:border-primary hover:text-primary-dark"
            >
              Manage Users
            </Link>
          </div>
        }
      />

      <section className="mb-4 flex flex-col gap-2.5 rounded-2xl bg-obsidian px-4 py-3.5 text-xs text-white/80 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:px-5">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 sm:gap-x-5">
          <span className="inline-flex items-center gap-2 font-semibold tracking-wider text-gold-light uppercase">
            <span className="h-2 w-2 rounded-full bg-gold-light" />
            {goldRates.city} Live Bullion Board
          </span>
          <span>
            24K: <strong className="text-white">{formatPrice(goldRates.gold24kPer10g)}</strong>
          </span>
          <span>
            22K: <strong className="text-white">{formatPrice(goldRates.gold22kPer10g)}</strong>
          </span>
          <span>
            18K: <strong className="text-white">{formatPrice(goldRates.gold18kPer10g)}</strong>
          </span>
          <span>
            14K: <strong className="text-white">{formatPrice(goldRates.gold14kPer10g)}</strong>
          </span>
          <span>
            Silver 999: <strong className="text-white">{formatPrice(goldRates.silver999Per10g)}/10g</strong>
          </span>
          <span>
            Platinum: <strong className="text-white">{formatPrice(goldRates.platinum950Per10g)}/10g</strong>
          </span>
        </div>
        <Link href="/gold-rate-settings" className="w-fit font-medium text-gold-light underline underline-offset-4 hover:text-white">
          Set rates &amp; auto-price
        </Link>
      </section>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard label="Revenue" value={formatCompact(totals.revenue)} change={totals.revenueChange} hint="vs previous month" />
        <StatCard label="Orders" value={formatNumber(totals.orders)} change={totals.ordersChange} hint="vs previous month" />
        <StatCard
          label="Average order"
          value={formatCompact(totals.averageOrder)}
          change={totals.averageOrderChange}
          hint="vs previous month"
        />
        <StatCard
          label="Conversion rate"
          value={formatPercent(totals.conversion, 2)}
          change={totals.conversionChange}
          hint="vs previous month"
        />
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <Link href="/partner-jewellers" className="card flex flex-col justify-between gap-2 transition-colors hover:border-primary sm:flex-row sm:items-center">
          <div className="min-w-0">
            <p className="truncate text-[11px] text-muted uppercase sm:text-xs">Partner Jewellers</p>
            <p className="mt-1 text-lg font-semibold sm:text-xl">{vendors.length} verified</p>
          </div>
          <Badge tone="gold">Sellers</Badge>
        </Link>
        <Link href="/digital-gold-vault" className="card flex flex-col justify-between gap-2 transition-colors hover:border-primary sm:flex-row sm:items-center">
          <div className="min-w-0">
            <p className="truncate text-[11px] text-muted uppercase sm:text-xs">Digital Gold Vault</p>
            <p className="mt-1 text-lg font-semibold sm:text-xl">{digitalBullionStats.gold24kVaultGrams.toFixed(0)}g · 24K</p>
          </div>
          <Badge tone="green">Bullion</Badge>
        </Link>
        <Link href="/low-stock-alerts" className="card flex flex-col justify-between gap-2 transition-colors hover:border-primary sm:flex-row sm:items-center">
          <div className="min-w-0">
            <p className="truncate text-[11px] text-muted uppercase sm:text-xs">Low Stock Vault</p>
            <p className="mt-1 text-lg font-semibold sm:text-xl">{lowStockCount} designs</p>
          </div>
          <Badge tone="amber">Action</Badge>
        </Link>
        <Link href="/notifications" className="card flex flex-col justify-between gap-2 transition-colors hover:border-primary sm:flex-row sm:items-center">
          <div className="min-w-0">
            <p className="truncate text-[11px] text-muted uppercase sm:text-xs">Team &amp; Alerts</p>
            <p className="mt-1 text-lg font-semibold sm:text-xl">{activeStaff} staff · {unreadAlerts} alerts</p>
          </div>
          <Badge tone="red">Inbox</Badge>
        </Link>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        <Card title="Revenue" subtitle="Paid orders per month" className="xl:col-span-2">
          <AreaChart data={monthly.map((month) => ({ label: month.label, value: month.revenue }))} format={formatCompact} />
        </Card>
        <Card title="Sales by category" subtitle="Share of revenue">
          <DonutChart data={categorySales} format={formatCompact} centerLabel="Revenue" />
        </Card>
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <Card title="Storefront funnel" subtitle={`From landing to order · ${monthly[monthly.length - 1].label}`}>
          <BarList
            data={funnel.map((step) => ({ ...step, note: formatPercent(step.value / funnel[0].value) }))}
            format={formatNumber}
          />
        </Card>
        <Card title="Traffic sources" subtitle="Share of sessions">
          <BarList data={trafficSources} format={(value) => `${value}%`} />
        </Card>
        <Card title="Top products" subtitle="By revenue" className="md:col-span-2 xl:col-span-1">
          <BarList
            data={productSales.slice(0, 5).map((sale) => ({
              label: sale.product.name,
              value: sale.revenue,
              note: `${sale.units} sold`,
            }))}
            format={formatCompact}
          />
        </Card>
      </div>

      <section className="card mt-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="card-title">Recent orders</h2>
          <Link href="/orders" className="text-sm text-primary-dark underline underline-offset-4">
            View all
          </Link>
        </div>
        <OrdersTable orders={orders.slice(0, 6)} />
      </section>
    </>
  );
}
