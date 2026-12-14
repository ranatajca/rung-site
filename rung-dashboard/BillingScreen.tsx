import type { Billing } from "./types";
import { dateOnly, money } from "./format";
import { ScreenFrame, type ScreenBaseProps } from "./components/ScreenFrame";
import { StatTile } from "./components/StatTile";
import { EmptyState } from "./components/EmptyState";
import { SkeletonTiles } from "./components/Skeleton";
import { usePending } from "./components/usePending";

export interface BillingScreenProps extends ScreenBaseProps {
  billing: Billing | null;
  loading?: boolean;
  onUpdateCard: () => void | Promise<void>;
  /** Opens Orders won filtered to that order. */
  onOpenOrder?: (orderName: string) => void;
}

const STATUS: Record<Billing["charges"][number]["status"], { label: string; tone: "success" | "critical" | "info" }> = {
  paid: { label: "Paid", tone: "success" }, failed: { label: "Failed", tone: "critical" }, pending: { label: "Pending", tone: "info" },
};

export function BillingScreen(props: BillingScreenProps) {
  const { shop, billing, loading, onUpdateCard, onOpenOrder } = props;
  const { run, isPending } = usePending();
  const tz = shop.timezone;
  const b = billing;

  return (
    <ScreenFrame base={props} heading="Billing">
      <s-paragraph>You pay one third of each order Rung brings in. Nothing else.</s-paragraph>
      {loading || !b ? <SkeletonTiles count={4} /> : (
        <s-grid gridTemplateColumns="repeat(auto-fit, minmax(180px, 1fr))" gap="base">
          <s-section>
            <s-stack gap="small-200">
              <s-text color="subdued">Card on file</s-text>
              <s-heading fontSize="large-100">{b.card ? `${b.card.brand} •••• ${b.card.last4}` : "No card"}</s-heading>
              <s-button variant="tertiary" loading={isPending("card")} disabled={isPending("card")} onClick={() => run("card", onUpdateCard)}>{b.card ? "Update" : "Add card"}</s-button>
            </s-stack>
          </s-section>
          <StatTile label="Free allowance left" value={money(b.freeAllowanceLeftCents)} />
          <StatTile label="Fees this month" value={money(b.feesThisMonthCents)} />
          <StatTile label="Next charge" value={b.nextChargeAt ? dateOnly(b.nextChargeAt, tz) : "None scheduled"} />
        </s-grid>
      )}

      <s-section heading="Charges" padding="none">
        <s-table loading={loading}>
          <s-table-header-row>
            <s-table-header listSlot="primary">Date</s-table-header>
            <s-table-header format="numeric">Orders</s-table-header>
            <s-table-header format="currency">Amount</s-table-header>
            <s-table-header listSlot="secondary">Status</s-table-header>
            <s-table-header>Receipt</s-table-header>
          </s-table-header-row>
          <s-table-body>
            {[...(b?.charges ?? [])].sort((x, y) => y.at.localeCompare(x.at)).map((c) => (
              <s-table-row key={c.id}>
                <s-table-cell>{dateOnly(c.at, tz)}</s-table-cell>
                <s-table-cell>{c.orders}</s-table-cell>
                <s-table-cell>{money(c.amountCents)}</s-table-cell>
                <s-table-cell><s-badge tone={STATUS[c.status].tone}>{STATUS[c.status].label}</s-badge></s-table-cell>
                <s-table-cell>{c.receiptUrl ? <s-link href={c.receiptUrl} target="_blank">Receipt</s-link> : "—"}</s-table-cell>
              </s-table-row>
            ))}
          </s-table-body>
        </s-table>
        {!loading && b && b.charges.length === 0 ? <EmptyState heading="No charges yet">Your first charge comes after Rung brings in orders beyond your free allowance.</EmptyState> : null}
      </s-section>

      <s-section heading="Fee ledger" padding="none">
        <s-table loading={loading}>
          <s-table-header-row>
            <s-table-header listSlot="primary">Order</s-table-header>
            <s-table-header>Date</s-table-header>
            <s-table-header format="currency">Order total</s-table-header>
            <s-table-header format="currency">Fee</s-table-header>
            <s-table-header format="currency">Credit</s-table-header>
          </s-table-header-row>
          <s-table-body>
            {[...(b?.ledger ?? [])].sort((x, y) => y.at.localeCompare(x.at)).map((l) => (
              <s-table-row key={l.orderName}>
                <s-table-cell><s-link onClick={() => onOpenOrder?.(l.orderName)}>{l.orderName}</s-link></s-table-cell>
                <s-table-cell>{dateOnly(l.at, tz)}</s-table-cell>
                <s-table-cell>{money(l.totalCents)}</s-table-cell>
                <s-table-cell>{money(l.feeCents)}</s-table-cell>
                <s-table-cell>{l.creditCents ? `−${money(l.creditCents)}` : "—"}</s-table-cell>
              </s-table-row>
            ))}
          </s-table-body>
        </s-table>
        {!loading && b && b.ledger.length === 0 ? <EmptyState heading="No fees yet">Each order Rung brings in will be listed here with its fee.</EmptyState> : null}
      </s-section>
    </ScreenFrame>
  );
}
