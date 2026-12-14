import { useEffect, useRef, useState } from "react";
import type { Offer } from "../types";
import { fieldChecked, fieldValue } from "../format";

export interface ProductOption { id: string; title: string }

export interface OfferEditorProps {
  /** Modal element id; open it with <s-button commandFor={id} command="--show"> or `open`. */
  id: string;
  offer: Offer | null;
  products: ProductOption[];
  open?: boolean;
  onClose?: () => void;
  onSave: (offer: Offer) => void | Promise<void>;
}

type ModalEl = HTMLElementTagNameMap["s-modal"];

const blank: Offer = {
  id: "", name: "", type: "discount", percentOff: 10, freeShipping: false, appliesTo: "all", expiryHours: 48,
  mode: "ask_me_first", status: "approved", proposedBy: "merchant", vipOnly: false, uses: 0, revenueCents: 0,
};

/** Create/edit an offer. Value kind: percent off, amount off or free shipping. */
export function OfferEditor({ id, offer, products, open, onClose, onSave }: OfferEditorProps) {
  const ref = useRef<ModalEl>(null);
  const [draft, setDraft] = useState<Offer>(offer ?? blank);
  const [saving, setSaving] = useState(false);
  const kind: "percent" | "amount" | "shipping" = draft.freeShipping && !draft.percentOff && !draft.amountOffCents ? "shipping" : draft.amountOffCents ? "amount" : "percent";

  useEffect(() => { setDraft(offer ?? blank); }, [offer]);
  useEffect(() => {
    if (open) ref.current?.showOverlay?.();
    else ref.current?.hideOverlay?.();
  }, [open]);

  const set = (patch: Partial<Offer>) => setDraft((d) => ({ ...d, ...patch }));
  const setKind = (k: string) => {
    if (k === "shipping") set({ freeShipping: true, percentOff: undefined, amountOffCents: undefined, type: "free_shipping" });
    if (k === "percent") set({ freeShipping: false, amountOffCents: undefined, percentOff: draft.percentOff ?? 10, type: draft.type === "free_shipping" ? "discount" : draft.type });
    if (k === "amount") set({ freeShipping: false, percentOff: undefined, amountOffCents: draft.amountOffCents ?? 500, type: draft.type === "free_shipping" ? "discount" : draft.type });
  };
  const selectedIds = draft.appliesTo === "all" ? [] : draft.appliesTo.productIds;
  const invalid = !draft.name.trim() || (kind === "percent" && !(draft.percentOff && draft.percentOff > 0 && draft.percentOff <= 100)) || (kind === "amount" && !(draft.amountOffCents && draft.amountOffCents > 0));

  const save = async () => {
    setSaving(true);
    try { await onSave(draft); ref.current?.hideOverlay?.(); } finally { setSaving(false); }
  };

  return (
    <s-modal id={id} ref={ref} heading={offer?.id ? "Edit offer" : "New offer"} onHide={() => onClose?.()}>
      <s-stack gap="base">
        <s-text-field label="Name" value={draft.name} onInput={(e) => set({ name: fieldValue(e) })} placeholder="Free shipping over $50" />
        <s-grid gridTemplateColumns="1fr 1fr" gap="base">
          <s-select label="Type" value={draft.type} onChange={(e) => set({ type: fieldValue(e) as Offer["type"] })}>
            <s-option value="discount">Discount</s-option>
            <s-option value="free_shipping">Free shipping</s-option>
            <s-option value="upsell">Upsell</s-option>
            <s-option value="cross_sell">Cross-sell</s-option>
          </s-select>
          <s-select label="Value" value={kind} onChange={(e) => setKind(fieldValue(e))}>
            <s-option value="percent">% off</s-option>
            <s-option value="amount">$ off</s-option>
            <s-option value="shipping">Free shipping</s-option>
          </s-select>
        </s-grid>
        {kind === "percent" ? (
          <s-number-field label="Percent off" suffix="%" min={1} max={100} value={String(draft.percentOff ?? "")} onInput={(e) => set({ percentOff: Number(fieldValue(e)) || undefined })} />
        ) : null}
        {kind === "amount" ? (
          <s-money-field currencyCode="USD" label="Amount off" value={draft.amountOffCents ? String(draft.amountOffCents / 100) : ""} onInput={(e) => set({ amountOffCents: Math.round(Number(fieldValue(e)) * 100) || undefined })} />
        ) : null}
        <s-grid gridTemplateColumns="1fr 1fr" gap="base">
          <s-money-field currencyCode="USD" label="Minimum subtotal" details="Leave empty for no minimum" value={draft.minSubtotalCents ? String(draft.minSubtotalCents / 100) : ""} onInput={(e) => set({ minSubtotalCents: Math.round(Number(fieldValue(e)) * 100) || undefined })} />
          <s-number-field label="Expires after" suffix="hours" min={1} value={String(draft.expiryHours)} onInput={(e) => set({ expiryHours: Number(fieldValue(e)) || 1 })} />
        </s-grid>
        <s-choice-list
          label="Applies to"
          multiple
          values={draft.appliesTo === "all" ? ["all"] : selectedIds}
          onChange={(e) => {
            const values = ((e.currentTarget as unknown as { values?: string[] }).values) ?? [];
            if (values.includes("all") && draft.appliesTo !== "all") set({ appliesTo: "all" });
            else set({ appliesTo: values.filter((v) => v !== "all").length ? { productIds: values.filter((v) => v !== "all") } : "all" });
          }}
        >
          <s-choice value="all">All products</s-choice>
          {products.map((p) => <s-choice key={p.id} value={p.id}>{p.title}</s-choice>)}
        </s-choice-list>
        <s-grid gridTemplateColumns="1fr 1fr" gap="base">
          <s-select label="Mode" value={draft.mode} onChange={(e) => set({ mode: fieldValue(e) as Offer["mode"] })}>
            <s-option value="auto">On</s-option>
            <s-option value="ask_me_first">Ask me first</s-option>
            <s-option value="off">Off</s-option>
          </s-select>
          <s-number-field label="Max uses per day" details="Leave empty for no limit" min={1} value={draft.maxUsesPerDay ? String(draft.maxUsesPerDay) : ""} onInput={(e) => set({ maxUsesPerDay: Number(fieldValue(e)) || undefined })} />
        </s-grid>
        <s-checkbox label="VIP carts only" checked={draft.vipOnly} onChange={(e) => set({ vipOnly: fieldChecked(e) })} />
      </s-stack>
      <s-button slot="primary-action" variant="primary" loading={saving} disabled={saving || invalid} onClick={save}>Save offer</s-button>
      <s-button slot="secondary-actions" commandFor={id} command="--hide" disabled={saving}>Cancel</s-button>
    </s-modal>
  );
}
