import { useEffect, useState, type ReactNode } from "react";
import type { FlowSettings, FlowType } from "./types";
import { count, fieldChecked, fieldValue, money } from "./format";
import { ScreenFrame, type ScreenBaseProps } from "./components/ScreenFrame";
import { SkeletonRows } from "./components/Skeleton";

export interface FlowsScreenProps extends ScreenBaseProps {
  flows: FlowSettings | null;
  loading?: boolean;
  onSaveFlows: (settings: FlowSettings) => void | Promise<void>;
}

function Stats({ s }: { s: { sent: number; orders: number; revenueCents: number } }) {
  return (
    <s-stack direction="inline" gap="large">
      <s-stack gap="small-300"><s-text color="subdued">Sent</s-text><s-text type="strong">{count(s.sent)}</s-text></s-stack>
      <s-stack gap="small-300"><s-text color="subdued">Orders</s-text><s-text type="strong">{count(s.orders)}</s-text></s-stack>
      <s-stack gap="small-300"><s-text color="subdued">Revenue</s-text><s-text type="strong">{money(s.revenueCents)}</s-text></s-stack>
    </s-stack>
  );
}

function FlowCard({ title, description, enabled, onToggle, children, stats, soon }: {
  title: string; description: string; enabled?: boolean; onToggle?: (on: boolean) => void;
  children?: ReactNode; stats?: { sent: number; orders: number; revenueCents: number }; soon?: boolean;
}) {
  return (
    <s-section>
      <s-stack gap="base">
        <s-stack direction="inline" justifyContent="space-between" alignItems="start" gap="base">
          <s-stack gap="small-200">
            <s-stack direction="inline" gap="small" alignItems="center">
              <s-heading>{title}</s-heading>
              {soon ? <s-badge>Coming soon</s-badge> : null}
            </s-stack>
            <s-paragraph color="subdued">{description}</s-paragraph>
          </s-stack>
          <s-switch label={`${title} on`} labelAccessibilityVisibility="exclusive" checked={Boolean(enabled)} disabled={soon} onChange={(e) => onToggle?.(fieldChecked(e))} />
        </s-stack>
        {children && !soon ? children : null}
        {stats && !soon ? <Stats s={stats} /> : null}
      </s-stack>
    </s-section>
  );
}

export function FlowsScreen(props: FlowsScreenProps) {
  const { flows, loading, onSaveFlows } = props;
  const [draft, setDraft] = useState<FlowSettings | null>(flows);
  const [saving, setSaving] = useState(false);
  useEffect(() => setDraft(flows), [flows]);
  const dirty = JSON.stringify(draft) !== JSON.stringify(flows);
  const num = (e: Event) => Math.max(0, Number(fieldValue(e)) || 0);

  if (loading || !draft) {
    return <ScreenFrame base={props} heading="Flows"><s-section><SkeletonRows rows={5} /></s-section></ScreenFrame>;
  }
  const set = <K extends keyof Omit<FlowSettings, "stats">>(k: K, patch: Partial<FlowSettings[K]>) =>
    setDraft((d) => (d ? { ...d, [k]: { ...d[k], ...patch } } : d));
  const st = (f: FlowType) => draft.stats[f];

  return (
    <ScreenFrame
      base={props}
      heading="Flows"
      primaryAction={<s-button slot="primary-action" variant="primary" loading={saving} disabled={!dirty || saving} onClick={async () => { setSaving(true); try { await onSaveFlows(draft); } finally { setSaving(false); } }}>Save</s-button>}
      secondaryActions={dirty ? <s-button slot="secondary-actions" disabled={saving} onClick={() => setDraft(flows)}>Discard</s-button> : undefined}
    >
      <FlowCard title="Checkout recovery" description="Texts shoppers who started checkout and didn't finish." enabled={draft.checkout_recovery.enabled} onToggle={(on) => set("checkout_recovery", { enabled: on })} stats={st("checkout_recovery")}>
        <s-grid gridTemplateColumns="repeat(auto-fit, minmax(180px, 1fr))" gap="base" alignItems="end">
          <s-number-field label="First text after" suffix="min" min={5} value={String(draft.checkout_recovery.firstTouchDelayMin)} disabled={!draft.checkout_recovery.enabled} onInput={(e) => set("checkout_recovery", { firstTouchDelayMin: num(e) })} />
          <s-number-field label="Wait for a reply" suffix="hours" min={1} value={String(draft.checkout_recovery.replyWaitHours)} disabled={!draft.checkout_recovery.enabled} onInput={(e) => set("checkout_recovery", { replyWaitHours: num(e) })} />
          <s-checkbox label="Send one follow-up" checked={draft.checkout_recovery.followUpEnabled} disabled={!draft.checkout_recovery.enabled} onChange={(e) => set("checkout_recovery", { followUpEnabled: fieldChecked(e) })} />
        </s-grid>
      </FlowCard>

      <FlowCard title="VIP recovery" description="Big carts get a personal note signed by the founder." enabled={draft.vip_checkout_recovery.enabled} onToggle={(on) => set("vip_checkout_recovery", { enabled: on })} stats={st("vip_checkout_recovery")}>
        <s-grid gridTemplateColumns="repeat(auto-fit, minmax(180px, 1fr))" gap="base">
          <s-money-field currencyCode="USD" label="Carts over" value={String(draft.vip_checkout_recovery.thresholdCents / 100)} disabled={!draft.vip_checkout_recovery.enabled} onInput={(e) => set("vip_checkout_recovery", { thresholdCents: Math.round(num(e) * 100) })} />
          <s-number-field label="Wait for a reply" suffix="hours" min={1} value={String(draft.vip_checkout_recovery.replyWaitHours)} disabled={!draft.vip_checkout_recovery.enabled} onInput={(e) => set("vip_checkout_recovery", { replyWaitHours: num(e) })} />
        </s-grid>
      </FlowCard>

      <FlowCard title="Reorder" description="Checks in before a customer runs out of what they bought." enabled={draft.reorder.enabled} onToggle={(on) => set("reorder", { enabled: on })} stats={st("reorder")}>
        <s-box maxInlineSize="260px">
          <s-number-field label="Remind them" suffix="days before they run out" min={1} value={String(draft.reorder.daysBeforeRunOut)} disabled={!draft.reorder.enabled} onInput={(e) => set("reorder", { daysBeforeRunOut: num(e) })} />
        </s-box>
      </FlowCard>

      <FlowCard title="Failed payment" description="Lets the shopper know when a payment didn't go through, with a secure link to fix it." enabled={draft.failed_payment.enabled} onToggle={(on) => set("failed_payment", { enabled: on })} stats={st("failed_payment")} />

      <FlowCard title="Browse abandonment" description="Follows up when an opted-in shopper looks at a product but doesn't add it to their cart." enabled={false} soon />
      <FlowCard title="Voice calls" description="Rung on the phone, in the same voice as its texts." enabled={false} soon />
    </ScreenFrame>
  );
}
