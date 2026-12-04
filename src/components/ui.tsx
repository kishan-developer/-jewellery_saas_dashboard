import type { ReactNode } from "react";
import type { OrderStatus } from "@/lib/analytics";
import { formatPercent } from "@/lib/format";
import { FullscreenToggle } from "./FullscreenToggle";

export function PageHeader({
  title,
  subtitle,
  badge = "Live workspace",
  actions,
}: {
  title: string;
  subtitle: string;
  badge?: string;
  actions?: ReactNode;
}) {
  return (
    <header className="mb-5 flex flex-col gap-3 sm:mb-6 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">{title}</h1>
        <p className="mt-1 text-xs leading-relaxed text-muted sm:text-sm">{subtitle}</p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {actions}
        {badge && <span className="rounded-full bg-tint px-3 py-1 text-xs whitespace-nowrap text-primary-dark">{badge}</span>}
        <FullscreenToggle />
      </div>
    </header>
  );
}

export type Tone = "gold" | "green" | "amber" | "red" | "slate";

const toneStyles: Record<Tone, string> = {
  gold: "bg-tint text-primary-dark",
  green: "bg-emerald-50 text-emerald-700",
  amber: "bg-amber-50 text-amber-700",
  red: "bg-rose-50 text-rose-700",
  slate: "bg-slate-100 text-slate-600",
};

export function Badge({ children, tone = "gold" }: { children: ReactNode; tone?: Tone }) {
  return <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${toneStyles[tone]}`}>{children}</span>;
}

export function StatCard({ label, value, change, hint }: { label: string; value: string; change?: number; hint?: string }) {
  return (
    <div className="card">
      <p className="truncate text-[11px] tracking-wide text-muted uppercase sm:text-xs">{label}</p>
      <p className="mt-1.5 truncate text-xl font-semibold tracking-tight sm:mt-2 sm:text-2xl">{value}</p>
      <p className="mt-1 truncate text-[11px] text-muted sm:text-xs">
        {change !== undefined && (
          <span className={change >= 0 ? "text-emerald-600" : "text-rose-600"}>
            {change >= 0 ? "▲" : "▼"} {formatPercent(Math.abs(change))}{" "}
          </span>
        )}
        {hint}
      </p>
    </div>
  );
}

export function Card({ title, subtitle, className = "", children }: { title: string; subtitle?: string; className?: string; children: ReactNode }) {
  return (
    <section className={`card ${className}`}>
      <h2 className="card-title">{title}</h2>
      {subtitle && <p className="mt-0.5 text-xs text-muted">{subtitle}</p>}
      <div className="mt-3 sm:mt-4">{children}</div>
    </section>
  );
}

const statusStyles: Record<OrderStatus, string> = {
  Delivered: "bg-emerald-50 text-emerald-700",
  Shipped: "bg-tint text-primary-dark",
  Processing: "bg-amber-50 text-amber-700",
  Returned: "bg-slate-100 text-slate-600",
  Cancelled: "bg-rose-50 text-rose-700",
};

export const StatusBadge = ({ status }: { status: OrderStatus }) => (
  <span className={`inline-block rounded-full px-2.5 py-1 text-xs whitespace-nowrap ${statusStyles[status]}`}>{status}</span>
);
