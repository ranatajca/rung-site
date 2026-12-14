import { useState } from "react";
import type { Offer, PendingMessage } from "./types";
import { dateTime, fieldValue, flowLabel, offerTerms } from "./format";
import { ScreenFrame, type ScreenBaseProps } from "./components/ScreenFrame";
import { Tabs } from "./components/Tabs";
import { EmptyState } from "./components/EmptyState";
import { SkeletonRows } from "./components/Skeleton";
import { OfferEditor, type ProductOption } from "./components/OfferEditor";
import { usePending } from "./components/usePending";

export interface ApprovalsScreenProps extends ScreenBaseProps {
  messages: PendingMessage[];
  /** Offers the AI proposed (status "pending"). */
  offers: Offer[];
  products: ProductOption[];
  loading?: boolean;
  initialTab?: "messages" | "offers";
  onApprove: (id: string) => void | Promise<void>;
  onEditApprove: (id: string, text: string) => void | Promise<void>;
  onSkip: (id: string) => void | Promise<void>;
  onApproveOffer: (id: string) => void | Promise<void>;
  onRejectOffer: (id: string) => void | Promise<void>;
  onSaveOffer: (offer: Offer) => void | Promise<void>;
}

const REASON: Record<PendingMessage["reason"], string> = {
  pilot_approval: "Pilot approval",
  ask_me_first_offer: "Uses an ask-me-first offer",
};

export function ApprovalsScreen(props: ApprovalsScreenProps) {
  const { shop, messages, offers, products, loading, onApprove, onEditApprove, onSkip, onApproveOffer, onRejectOffer, onSaveOffer } = props;
  const [tab, setTab] = useState<"messages" | "offers">(props.initialTab ?? "messages");
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [editing, setEditing] = useState<Offer | null>(null);
  const { run, isPending } = usePending();
  const tz = shop.timezone;

  return (
    <ScreenFrame base={props} heading="Approvals">
      <Tabs
        tabs={[{ id: "messages", label: `Messages${messages.length ? ` (${messages.length})` : ""}` }, { id: "offers", label: `Offers${offers.length ? ` (${offers.length})` : ""}` }]}
        selected={tab}
        onSelect={setTab}
      />

      {tab === "messages" ? (
        loading ? <s-section><SkeletonRows rows={3} /></s-section> : messages.length === 0 ? (
          <s-section><EmptyState heading="You're all caught up">New messages that need your OK will appear here.</EmptyState></s-section>
        ) : (
          messages.map((m) => {
            const text = drafts[m.id] ?? m.draft;
            const edited = text.trim() !== m.draft.trim();
            const busy = isPending(`m:${m.id}`);
            return (
              <s-section key={m.id} heading={m.customerName} id={m.id}>
                <s-stack gap="small">
                  <s-stack direction="inline" gap="small" alignItems="center">
                    <s-badge>{flowLabel(m.flow)}</s-badge>
                    <s-badge tone={m.reason === "pilot_approval" ? "info" : "caution"}>{REASON[m.reason]}</s-badge>
                    <s-text color="subdued">{`Sends ${dateTime(m.dueAt, tz)} if approved`}</s-text>
                  </s-stack>
                  <s-text-area label="Message" labelAccessibilityVisibility="exclusive" rows={3} value={text} disabled={busy} onInput={(e) => setDrafts((d) => ({ ...d, [m.id]: fieldValue(e) }))} />
                  <s-stack direction="inline" gap="small">
                    {edited ? (
                      <s-button variant="primary" loading={busy} disabled={busy || !text.trim()} onClick={() => run(`m:${m.id}`, () => onEditApprove(m.id, text.trim()))}>Save edit and approve</s-button>
                    ) : (
                      <s-button variant="primary" loading={busy} disabled={busy} onClick={() => run(`m:${m.id}`, () => onApprove(m.id))}>Approve & send</s-button>
                    )}
                    <s-button disabled={busy} onClick={() => run(`m:${m.id}`, () => onSkip(m.id))}>Skip</s-button>
                    {edited ? <s-button variant="tertiary" disabled={busy} onClick={() => setDrafts((d) => { const n = { ...d }; delete n[m.id]; return n; })}>Undo edit</s-button> : null}
                  </s-stack>
                </s-stack>
              </s-section>
            );
          })
        )
      ) : loading ? <s-section><SkeletonRows rows={3} /></s-section> : offers.length === 0 ? (
        <s-section><EmptyState heading="No offers to review">When Rung spots an offer worth trying, it will suggest it here first.</EmptyState></s-section>
      ) : (
        offers.map((o) => {
          const busy = isPending(`o:${o.id}`);
          return (
            <s-section key={o.id} heading={o.name}>
              <s-stack gap="small">
                <s-text>{offerTerms(o)}</s-text>
                {o.vipOnly ? <s-badge tone="info">VIP only</s-badge> : null}
                {o.aiReason ? <s-paragraph color="subdued">{`Why Rung suggests it: ${o.aiReason}`}</s-paragraph> : null}
                <s-stack direction="inline" gap="small">
                  <s-button variant="primary" loading={busy} disabled={busy} onClick={() => run(`o:${o.id}`, () => onApproveOffer(o.id))}>Approve</s-button>
                  <s-button disabled={busy} commandFor="approvals-offer-editor" command="--show" onClick={() => setEditing(o)}>Edit</s-button>
                  <s-button tone="critical" variant="tertiary" disabled={busy} onClick={() => run(`o:${o.id}`, () => onRejectOffer(o.id))}>Reject</s-button>
                </s-stack>
              </s-stack>
            </s-section>
          );
        })
      )}
      <OfferEditor id="approvals-offer-editor" offer={editing} products={products} onSave={onSaveOffer} onClose={() => setEditing(null)} />
    </ScreenFrame>
  );
}
