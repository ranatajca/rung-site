import { useMemo, useState } from "react";
import type { CustomerProfile } from "./types";
import { fieldValue, money, relative } from "./format";
import { ScreenFrame, type ScreenBaseProps } from "./components/ScreenFrame";
import { ProfilePanel } from "./components/ProfilePanel";
import { ConsentBadge } from "./components/StatusBadge";
import { EmptyState } from "./components/EmptyState";

export interface CustomersScreenProps extends ScreenBaseProps {
  customers: CustomerProfile[];
  /** ISO time of the last message per customer id. */
  lastMessageAt: Record<string, string>;
  loading?: boolean;
  now?: Date;
}

export function CustomersScreen(props: CustomersScreenProps) {
  const { shop, customers, lastMessageAt, loading, now } = props;
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);
  const tz = shop.timezone;
  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    const digits = q.replace(/\D/g, "");
    return customers.filter((c) => !q || c.name.toLowerCase().includes(q) || (digits.length > 0 && c.phoneLast4.includes(digits)));
  }, [customers, query]);
  const open = customers.find((c) => c.id === openId) ?? null;

  return (
    <ScreenFrame base={props} heading="Customers" inlineSize="large">
      <s-grid gridTemplateColumns={open ? "minmax(0, 1fr) 320px" : "1fr"} gap="base" alignItems="start">
        <s-section padding="none">
          <s-table loading={loading}>
            <s-box slot="filters" padding="small">
              <s-search-field label="Search customers" labelAccessibilityVisibility="exclusive" placeholder="Name or last 4 digits" value={query} onInput={(e) => setQuery(fieldValue(e))} />
            </s-box>
            <s-table-header-row>
              <s-table-header listSlot="primary">Name</s-table-header>
              <s-table-header>Phone</s-table-header>
              <s-table-header listSlot="secondary">Consent</s-table-header>
              <s-table-header format="numeric">Orders</s-table-header>
              <s-table-header format="currency">Total spent</s-table-header>
              <s-table-header>Last message</s-table-header>
              <s-table-header format="currency">From Rung</s-table-header>
            </s-table-header-row>
            <s-table-body>
              {rows.map((c) => (
                <s-table-row key={c.id} clickDelegate={`customer-${c.id}`}>
                  <s-table-cell><s-link id={`customer-${c.id}`} onClick={() => setOpenId(c.id)}>{c.name}</s-link></s-table-cell>
                  <s-table-cell>{`•••• ${c.phoneLast4}`}</s-table-cell>
                  <s-table-cell><ConsentBadge status={c.consent.status} /></s-table-cell>
                  <s-table-cell>{c.orders}</s-table-cell>
                  <s-table-cell>{money(c.totalSpentCents)}</s-table-cell>
                  <s-table-cell>{lastMessageAt[c.id] ? relative(lastMessageAt[c.id], tz, now) : "—"}</s-table-cell>
                  <s-table-cell>{money(c.rungRevenueCents)}</s-table-cell>
                </s-table-row>
              ))}
            </s-table-body>
          </s-table>
          {!loading && rows.length === 0 ? (
            <EmptyState heading={customers.length ? "No matches" : "No customers yet"}>
              {customers.length ? "Try another name or number." : "Customers appear here once Rung has imported your store."}
            </EmptyState>
          ) : null}
        </s-section>
        {open ? (
          <s-stack gap="small">
            <s-stack direction="inline" justifyContent="end"><s-button variant="tertiary" onClick={() => setOpenId(null)}>Close</s-button></s-stack>
            <ProfilePanel profile={open} timezone={tz} />
          </s-stack>
        ) : null}
      </s-grid>
    </ScreenFrame>
  );
}
