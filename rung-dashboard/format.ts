import type { Cents, FlowType, ISO, Offer } from "./types";

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const usdWhole = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

/** 123450 -> "$1,234.50" */
export function money(cents: Cents): string {
  return usd.format(cents / 100);
}
/** 123450 -> "$1,235" for headline numbers */
export function moneyWhole(cents: Cents): string {
  return usdWhole.format(Math.round(cents / 100));
}

export function dateTime(iso: ISO, timeZone: string): string {
  return new Intl.DateTimeFormat("en-US", { timeZone, month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }).format(new Date(iso));
}
export function dateOnly(iso: ISO, timeZone: string): string {
  return new Intl.DateTimeFormat("en-US", { timeZone, month: "short", day: "numeric", year: "numeric" }).format(new Date(iso));
}
export function timeOnly(iso: ISO, timeZone: string): string {
  return new Intl.DateTimeFormat("en-US", { timeZone, hour: "numeric", minute: "2-digit" }).format(new Date(iso));
}
/** "Today 3:42 PM", "Yesterday", or "Dec 9" in the shop's time zone. */
export function relative(iso: ISO, timeZone: string, now: Date = new Date()): string {
  const day = (d: Date) => new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
  const d = new Date(iso);
  if (day(d) === day(now)) return timeOnly(iso, timeZone);
  const y = new Date(now.getTime() - 86400000);
  if (day(d) === day(y)) return "Yesterday";
  return new Intl.DateTimeFormat("en-US", { timeZone, month: "short", day: "numeric" }).format(d);
}
export function count(n: number): string {
  return new Intl.NumberFormat("en-US").format(n);
}

export const FLOW_LABEL: Record<FlowType, string> = {
  checkout_recovery: "Checkout recovery",
  vip_checkout_recovery: "VIP recovery",
  reorder: "Reorder",
  failed_payment: "Failed payment",
  browse_abandonment: "Browse abandonment",
};
export function flowLabel(f: FlowType | null): string {
  return f ? FLOW_LABEL[f] : "Question";
}

export const OFFER_TYPE_LABEL: Record<Offer["type"], string> = {
  discount: "Discount", free_shipping: "Free shipping", upsell: "Upsell", cross_sell: "Cross-sell",
};
export const OFFER_MODE_LABEL: Record<Offer["mode"], string> = {
  auto: "On", ask_me_first: "Ask me first", off: "Off",
};
/** Human terms for an offer, e.g. "15% off orders over $80 · 48h". */
export function offerTerms(o: Offer): string {
  const parts: string[] = [];
  if (o.percentOff) parts.push(`${o.percentOff}% off`);
  else if (o.amountOffCents) parts.push(`${money(o.amountOffCents)} off`);
  if (o.freeShipping) parts.push(parts.length ? "free shipping" : "Free shipping");
  let s = parts.join(" + ") || OFFER_TYPE_LABEL[o.type];
  if (o.minSubtotalCents) s += ` on orders over ${moneyWhole(o.minSubtotalCents)}`;
  if (o.appliesTo !== "all") s += ` · ${o.appliesTo.productIds.length} product${o.appliesTo.productIds.length === 1 ? "" : "s"}`;
  s += ` · expires in ${o.expiryHours}h`;
  return s;
}

/** Read the value from a Polaris field event. */
export function fieldValue(e: Event): string {
  return ((e.currentTarget ?? e.target) as unknown as { value?: string }).value ?? "";
}
export function fieldChecked(e: Event): boolean {
  const t = (e.currentTarget ?? e.target) as unknown as { checked?: boolean };
  return Boolean(t.checked);
}
