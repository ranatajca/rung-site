import { useState } from "react";
import type { Offer } from "./types";
import { OFFER_MODE_LABEL, OFFER_TYPE_LABEL, count, money, offerTerms } from "./format";
import { ScreenFrame, type ScreenBaseProps } from "./components/ScreenFrame";
import { EmptyState } from "./components/EmptyState";
import { OfferEditor, type ProductOption } from "./components/OfferEditor";

export interface OffersScreenProps extends ScreenBaseProps {
  offers: Offer[];
  /** Product picker options (mocked until the Shopify resource picker is wired in). */
  products: ProductOption[];
  loading?: boolean;
  onSaveOffer: (offer: Offer) => void | Promise<void>;
}

const MODE_TONE: Record<Offer["mode"], "success" | "caution" | "neutral"> = { auto: "success", ask_me_first: "caution", off: "neutral" };

export function OffersScreen(props: OffersScreenProps) {
  const { offers, products, loading, onSaveOffer } = props;
  const [editing, setEditing] = useState<Offer | null>(null);
  const live = offers.filter((o) => o.status !== "rejected");

  return (
    <ScreenFrame
      base={props}
      heading="Offers"
      primaryAction={<s-button slot="primary-action" variant="primary" commandFor="offer-editor" command="--show" onClick={() => setEditing(null)}>New offer</s-button>}
    >
      <s-paragraph color="subdued">Rung only uses offers you approve. It never invents a discount.</s-paragraph>
      <s-section padding="none">
        <s-table loading={loading}>
          <s-table-header-row>
            <s-table-header listSlot="primary">Offer</s-table-header>
            <s-table-header>Type</s-table-header>
            <s-table-header>Terms</s-table-header>
            <s-table-header listSlot="secondary">Mode</s-table-header>
            <s-table-header>Proposed by</s-table-header>
            <s-table-header format="numeric">Uses</s-table-header>
            <s-table-header format="currency">Revenue</s-table-header>
            <s-table-header></s-table-header>
          </s-table-header-row>
          <s-table-body>
            {live.map((o) => (
              <s-table-row key={o.id}>
                <s-table-cell>
                  <s-stack gap="small-300">
                    <s-text type="strong">{o.name}</s-text>
                    {o.status === "pending" ? <s-badge tone="info">Waiting for your approval</s-badge> : null}
                    {o.vipOnly ? <s-badge>VIP only</s-badge> : null}
                  </s-stack>
                </s-table-cell>
                <s-table-cell>{OFFER_TYPE_LABEL[o.type]}</s-table-cell>
                <s-table-cell>{offerTerms(o)}</s-table-cell>
                <s-table-cell><s-badge tone={MODE_TONE[o.mode]}>{OFFER_MODE_LABEL[o.mode]}</s-badge></s-table-cell>
                <s-table-cell>{o.proposedBy === "ai" ? "Rung (AI)" : "You"}</s-table-cell>
                <s-table-cell>{count(o.uses)}</s-table-cell>
                <s-table-cell>{money(o.revenueCents)}</s-table-cell>
                <s-table-cell><s-button variant="tertiary" commandFor="offer-editor" command="--show" onClick={() => setEditing(o)}>Edit</s-button></s-table-cell>
              </s-table-row>
            ))}
          </s-table-body>
        </s-table>
        {!loading && live.length === 0 ? (
          <EmptyState heading="No offers yet" action={<s-button variant="primary" commandFor="offer-editor" command="--show" onClick={() => setEditing(null)}>Create your first offer</s-button>}>
            Rung can still recover sales without offers. Add one if you want it to have something extra to give.
          </EmptyState>
        ) : null}
      </s-section>
      <OfferEditor id="offer-editor" offer={editing} products={products} onSave={onSaveOffer} onClose={() => setEditing(null)} />
    </ScreenFrame>
  );
}
