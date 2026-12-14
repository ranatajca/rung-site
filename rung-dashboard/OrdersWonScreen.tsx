import { useMemo, useState } from "react";
import type { WonOrder } from "./types";
import { dateOnly, flowLabel, money } from "./format";
import { ScreenFrame, type ScreenBaseProps } from "./components/ScreenFrame";
import { EmptyState } from "./components/EmptyState";

export type DateRange = "7d" | "30d" | "month" | "all";

export interface OrdersWonScreenProps extends ScreenBaseProps {
  orders: WonOrder[];
  loading?: boolean;
  range?: DateRange;
  onRangeChange?: (range: DateRange) => void;
  /** Opens the winning message inside its thread. */
  onOpenMessage: (conversationId: string, messageId: string) => void;
  now?: Date;
}

const RANGE_LABEL: Record<DateRange, string> = { "7d": "Last 7 days", "30d": "Last 30 days", month: "This month", all: "All time" };

export function OrdersWonScreen(props: OrdersWonScreenProps) {
  const { shop, orders, loading, onOpenMessage, onRangeChange, now = new Date() } = props;
  const [range, setRange] = useState<DateRange>(props.range ?? "30d");
  const tz = shop.timezone;

  const rows = useMemo(() => {
    const cutoff = range === "7d" ? now.getTime() - 7 * 864e5 : range === "30d" ? now.getTime() - 30 * 864e5
      : range === "month" ? new Date(now.getFullYear(), now.getMonth(), 1).getTime() : 0;
    return orders.filter((o) => new Date(o.at).getTime() >= cutoff);
  }, [orders, range, now]);
  const totals = rows.reduce((t, o) => ({ total: t.total + o.totalCents, fee: t.fee + o.feeCents, credit: t.credit + o.creditCents }), { total: 0, fee: 0, credit: 0 });

  return (
    <ScreenFrame base={props} heading="Orders won" inlineSize="large">
      <s-section padding="none">
        <s-table loading={loading}>
          <s-box slot="filters" padding="small">
            <s-stack direction="inline" justifyContent="space-between" alignItems="center">
              <s-text color="subdued">Orders that used a Rung link or code. Refunds within 30 days are credited back.</s-text>
              <s-select label="Date range" labelAccessibilityVisibility="exclusive" value={range} onChange={(e) => { const v = (e.currentTarget as unknown as { value: DateRange }).value; setRange(v); onRangeChange?.(v); }}>
                {(Object.keys(RANGE_LABEL) as DateRange[]).map((r) => <s-option key={r} value={r}>{RANGE_LABEL[r]}</s-option>)}
              </s-select>
            </s-stack>
          </s-box>
          <s-table-header-row>
            <s-table-header listSlot="primary">Order</s-table-header>
            <s-table-header>Customer</s-table-header>
            <s-table-header format="currency">Total</s-table-header>
            <s-table-header format="currency">Fee</s-table-header>
            <s-table-header>Date</s-table-header>
            <s-table-header>Flow</s-table-header>
            <s-table-header>Attributed by</s-table-header>
            <s-table-header>Message</s-table-header>
          </s-table-header-row>
          <s-table-body>
            {rows.map((o) => (
              <s-table-row key={o.id}>
                <s-table-cell>
                  <s-stack direction="inline" gap="small-200" alignItems="center">
                    <s-link href={o.adminUrl} target="_top">{o.name}</s-link>
                    {o.creditCents > 0 ? <s-badge tone="warning">Refunded</s-badge> : null}
                  </s-stack>
                </s-table-cell>
                <s-table-cell>{o.customerName}</s-table-cell>
                <s-table-cell>{money(o.totalCents)}</s-table-cell>
                <s-table-cell>
                  {o.creditCents > 0 ? `${money(o.feeCents)}, ${money(o.creditCents)} credited` : money(o.feeCents)}
                </s-table-cell>
                <s-table-cell>{dateOnly(o.at, tz)}</s-table-cell>
                <s-table-cell>{flowLabel(o.flow)}</s-table-cell>
                <s-table-cell>{o.via.kind === "link" ? "Link" : `Code ${o.via.code}`}</s-table-cell>
                <s-table-cell><s-button variant="tertiary" onClick={() => onOpenMessage(o.conversationId, o.messageId)}>View message</s-button></s-table-cell>
              </s-table-row>
            ))}
            {rows.length > 0 ? (
              <s-table-row>
                <s-table-cell><s-text type="strong">{`${rows.length} order${rows.length === 1 ? "" : "s"}`}</s-text></s-table-cell>
                <s-table-cell>{RANGE_LABEL[range]}</s-table-cell>
                <s-table-cell><s-text type="strong">{money(totals.total)}</s-text></s-table-cell>
                <s-table-cell><s-text type="strong">{money(totals.fee - totals.credit)}</s-text>{totals.credit ? <s-text color="subdued">{` after ${money(totals.credit)} credits`}</s-text> : null}</s-table-cell>
                <s-table-cell></s-table-cell><s-table-cell></s-table-cell><s-table-cell></s-table-cell><s-table-cell></s-table-cell>
              </s-table-row>
            ) : null}
          </s-table-body>
        </s-table>
        {!loading && rows.length === 0 ? (
          <EmptyState heading={orders.length ? "No orders in this range" : "No orders won yet"}>
            {orders.length ? "Try a longer date range." : "When a shopper buys through a Rung link or code, the order shows up here."}
          </EmptyState>
        ) : null}
      </s-section>
    </ScreenFrame>
  );
}
