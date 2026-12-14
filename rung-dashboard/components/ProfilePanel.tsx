import type { CustomerProfile } from "../types";
import { dateOnly, dateTime, flowLabel, money } from "../format";
import { ConsentBadge } from "./StatusBadge";
import { SkeletonRows } from "./Skeleton";

export interface ProfilePanelProps {
  profile: CustomerProfile | null;
  timezone: string;
  loading?: boolean;
}

/** What Rung remembers about a shopper. Used beside a thread and from the Customers table. */
export function ProfilePanel({ profile, timezone, loading }: ProfilePanelProps) {
  if (loading || !profile) {
    return (
      <s-section heading="Customer">
        {loading ? <SkeletonRows rows={3} /> : <s-paragraph color="subdued">Pick a conversation to see the customer.</s-paragraph>}
      </s-section>
    );
  }
  const p = profile;
  return (
    <s-stack gap="base">
      <s-section>
        <s-stack gap="base">
          <s-stack direction="inline" gap="small" alignItems="center">
            <s-avatar initials={p.name.split(" ").map((x) => x[0]).join("").slice(0, 2)} alt={p.name} />
            <s-stack gap="small-300">
              <s-heading>{p.name}</s-heading>
              <s-text color="subdued">{`•••• ${p.phoneLast4}${p.email ? ` · ${p.email}` : ""}`}</s-text>
            </s-stack>
          </s-stack>
          {p.consent.status === "opted_out" ? (
            <s-banner tone="critical" heading="Opted out">
              {`${p.name.split(" ")[0]} asked not to be texted${p.consent.at ? ` on ${dateOnly(p.consent.at, timezone)}` : ""}. Rung won't message them.`}
            </s-banner>
          ) : null}
          <s-grid gridTemplateColumns="1fr 1fr 1fr" gap="small">
            <s-stack gap="small-300"><s-text color="subdued">Orders</s-text><s-text type="strong">{p.orders}</s-text></s-stack>
            <s-stack gap="small-300"><s-text color="subdued">Spent</s-text><s-text type="strong">{money(p.totalSpentCents)}</s-text></s-stack>
            <s-stack gap="small-300"><s-text color="subdued">From Rung</s-text><s-text type="strong">{money(p.rungRevenueCents)}</s-text></s-stack>
          </s-grid>
        </s-stack>
      </s-section>

      <s-section heading="Consent">
        <s-stack gap="small-200">
          <s-stack direction="inline" gap="small" alignItems="center">
            <ConsentBadge status={p.consent.status} />
            {p.consent.source ? <s-text color="subdued">{p.consent.source}</s-text> : null}
          </s-stack>
          {p.consent.at ? <s-text color="subdued">{`Recorded ${dateOnly(p.consent.at, timezone)}`}</s-text> : <s-text color="subdued">No consent record yet.</s-text>}
        </s-stack>
      </s-section>

      <s-section heading="What Rung knows">
        <s-stack gap="small">
          {p.products.length ? (
            <s-unordered-list>
              {p.products.map((x) => <s-list-item key={x.title}>{`${x.title} × ${x.count}`}</s-list-item>)}
            </s-unordered-list>
          ) : <s-text color="subdued">No orders yet.</s-text>}
          {p.preferences.length ? (
            <s-stack direction="inline" gap="small-200">
              {p.preferences.map((x) => <s-chip key={x}>{x}</s-chip>)}
            </s-stack>
          ) : null}
          {p.goal ? <s-text>{`Goal: ${p.goal}`}</s-text> : null}
        </s-stack>
      </s-section>

      <s-section heading="Upcoming messages">
        {p.upcoming.length ? (
          <s-stack gap="small">
            {p.upcoming.map((u, i) => (
              <s-stack key={i} gap="small-300">
                <s-text type="strong">{flowLabel(u.flow)}</s-text>
                <s-text color="subdued">{`${dateTime(u.at, timezone)} · ${u.purpose}`}</s-text>
              </s-stack>
            ))}
          </s-stack>
        ) : <s-text color="subdued">Nothing scheduled.</s-text>}
      </s-section>
    </s-stack>
  );
}
