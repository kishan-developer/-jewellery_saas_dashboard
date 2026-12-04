export { formatPrice } from "@store/lib/format";

const compact = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  notation: "compact",
  maximumFractionDigits: 1,
});
const number = new Intl.NumberFormat("en-IN");
const date = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

export const formatCompact = (amount: number) => compact.format(amount);
export const formatNumber = (value: number) => number.format(value);
export const formatPercent = (value: number, digits = 1) => `${(value * 100).toFixed(digits)}%`;
export const formatDate = (iso: string) => date.format(new Date(`${iso}T00:00:00Z`));
