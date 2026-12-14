import { useState } from "react";
import type { Offer, SetupState } from "./types";
import { count, fieldValue, offerTerms } from "./format";
import { ScreenFrame, type ScreenBaseProps } from "./components/ScreenFrame";
import { VoiceBasics, sampleFor } from "./components/VoiceFields";
import { RungIllustration } from "./components/EmptyState";
import { SkeletonRows } from "./components/Skeleton";

export interface SetupScreenProps extends ScreenBaseProps {
  state: SetupState | null;
  loading?: boolean;
  /** Link to Shopify's checkout settings, where SMS consent is switched on. */
  checkoutSettingsUrl?: string;
  onFinishSetup: (state: SetupState) => void | Promise<void>;
}

const STEPS = ["Brand voice", "Offers", "Hours and limits", "Consent check", "Go live"] as const;
const HOURS = Array.from({ length: 24 }, (_, h) => ({ v: `${String(h).padStart(2, "0")}:00`, label: new Date(Date.UTC(2026, 0, 1, h)).toLocaleTimeString("en-US", { hour: "numeric", timeZone: "UTC" }) }));
const hourLabel = (v: string) => HOURS.find((h) => h.v === v)?.label ?? v;

export function SetupScreen(props: SetupScreenProps) {
  const { state, loading, onFinishSetup, checkoutSettingsUrl = "shopify://admin/settings/checkout" } = props;
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState<SetupState | null>(state);
  const [finishing, setFinishing] = useState(false);
  if (state && !draft) setDraft(state);

  if (loading || !draft) {
    return <ScreenFrame base={props} heading="Set up Rung" inlineSize="small"><s-section><SkeletonRows rows={4} /></s-section></ScreenFrame>;
  }
  const s = draft;
  const imp = s.importProgress;
  const setOffer = (id: string, mode: Offer["mode"]) => setDraft({ ...s, suggestedOffers: s.suggestedOffers.map((o) => (o.id === id ? { ...o, mode } : o)) });
  const windowInvalid = s.settings.sendWindowStart >= s.settings.sendWindowEnd;
  const canNext = step === 0 ? s.voice.senderName.trim().length > 0 : step === 2 ? !windowInvalid : true;
  const onCount = s.suggestedOffers.filter((o) => o.mode !== "off").length;

  return (
    <ScreenFrame base={props} heading="Set up Rung" inlineSize="small">
      {/* Import progress */}
      <s-section>
        <s-stack gap="small-200">
          <s-stack direction="inline" gap="small" alignItems="center">
            {imp.done ? <s-icon type="check-circle" tone="success" /> : <s-spinner size="base" accessibilityLabel="Importing" />}
            <s-text>{imp.done
              ? `Imported your last 60 days: ${count(imp.orders)} orders, ${count(imp.checkouts)} checkouts, ${count(imp.customers)} customers.`
              : `Importing your last 60 days: ${count(imp.orders)} orders, ${count(imp.checkouts)} checkouts so far.`}</s-text>
          </s-stack>
          {!imp.done ? <s-text color="subdued">You can keep going while this finishes.</s-text> : null}
        </s-stack>
      </s-section>

      {/* Progress */}
      <s-stack gap="small-200">
        <s-text color="subdued">{`Step ${step + 1} of ${STEPS.length}: ${STEPS[step]}`}</s-text>
        <s-progress value={step + 1} max={STEPS.length} accessibilityLabel="Setup progress" />
      </s-stack>

      {step === 0 ? (
        <s-section heading="How should Rung sound?">
          <s-stack gap="base">
            <VoiceBasics voice={s.voice} onChange={(patch) => setDraft({ ...s, voice: { ...s.voice, ...patch } })} />
            <s-stack gap="small-200">
              <s-text color="subdued">Sample first message</s-text>
              <s-box padding="small-100 base" borderRadius="large-100" background="strong" maxInlineSize="420px">
                <s-paragraph>{sampleFor(s.voice)}</s-paragraph>
              </s-box>
            </s-stack>
          </s-stack>
        </s-section>
      ) : null}

      {step === 1 ? (
        <s-section heading="Pick your starter offers">
          <s-stack gap="base">
            <s-paragraph color="subdued">Rung only uses offers you turn on. "Ask me first" means you approve each message that uses it.</s-paragraph>
            {s.suggestedOffers.map((o) => (
              <s-box key={o.id} padding="base" border="base" borderRadius="base">
                <s-stack direction="inline" justifyContent="space-between" alignItems="center" gap="base">
                  <s-stack gap="small-300">
                    <s-text type="strong">{o.name}</s-text>
                    <s-text color="subdued">{offerTerms(o)}</s-text>
                  </s-stack>
                  <s-select label={`Mode for ${o.name}`} labelAccessibilityVisibility="exclusive" value={o.mode} onChange={(e) => setOffer(o.id, fieldValue(e) as Offer["mode"])}>
                    <s-option value="auto">On</s-option>
                    <s-option value="ask_me_first">Ask me first</s-option>
                    <s-option value="off">Off</s-option>
                  </s-select>
                </s-stack>
              </s-box>
            ))}
          </s-stack>
        </s-section>
      ) : null}

      {step === 2 ? (
        <s-section heading="When can Rung text?">
          <s-stack gap="base">
            <s-grid gridTemplateColumns="1fr 1fr" gap="base">
              <s-select label="From" value={s.settings.sendWindowStart} error={windowInvalid ? "Start must be before end" : undefined} onChange={(e) => setDraft({ ...s, settings: { ...s.settings, sendWindowStart: fieldValue(e) } })}>
                {HOURS.map((h) => <s-option key={h.v} value={h.v}>{h.label}</s-option>)}
              </s-select>
              <s-select label="Until" value={s.settings.sendWindowEnd} onChange={(e) => setDraft({ ...s, settings: { ...s.settings, sendWindowEnd: fieldValue(e) } })}>
                {HOURS.map((h) => <s-option key={h.v} value={h.v}>{h.label}</s-option>)}
              </s-select>
            </s-grid>
            <s-text color="subdued">In each shopper's own time zone. Stricter state rules always apply on top.</s-text>
            <s-number-field label="Most texts per shopper per week" min={1} max={14} value={String(s.settings.maxPerWeek)} onInput={(e) => setDraft({ ...s, settings: { ...s.settings, maxPerWeek: Math.max(1, Number(fieldValue(e)) || 1) } })} />
          </s-stack>
        </s-section>
      ) : null}

      {step === 3 ? (
        <s-section heading="Texting consent">
          {s.consentAtCheckout === null ? <SkeletonRows rows={2} /> : s.consentAtCheckout ? (
            <s-stack gap="small">
              <s-stack direction="inline" gap="small" alignItems="center"><s-icon type="check-circle" tone="success" /><s-text type="strong">Your checkout collects SMS marketing consent.</s-text></s-stack>
              <s-text>{`${count(s.optedInCustomers)} customers have opted in. Rung only texts them.`}</s-text>
            </s-stack>
          ) : (
            <s-banner tone="warning" heading="Your checkout doesn't ask for SMS consent yet">
              Rung can only text shoppers who opted in. Turn on the SMS marketing checkbox in Shopify's checkout settings.
              <s-button slot="secondary-actions" href={checkoutSettingsUrl} target="_top">Open checkout settings</s-button>
            </s-banner>
          )}
        </s-section>
      ) : null}

      {step === 4 ? (
        <s-section>
          <s-stack gap="base" alignItems="center">
            <RungIllustration size={80} />
            <s-heading>Ready to go live</s-heading>
            <s-box inlineSize="100%">
              <s-unordered-list>
                <s-list-item>{`Voice: ${s.voice.preset[0].toUpperCase()}${s.voice.preset.slice(1)}, sent as "${s.voice.senderName}"`}</s-list-item>
                <s-list-item>{`${onCount} offer${onCount === 1 ? "" : "s"} on`}</s-list-item>
                <s-list-item>{`Texts between ${hourLabel(s.settings.sendWindowStart)} and ${hourLabel(s.settings.sendWindowEnd)}, at most ${s.settings.maxPerWeek} a week per shopper`}</s-list-item>
                <s-list-item>{s.consentAtCheckout ? `${count(s.optedInCustomers)} opted-in customers` : "SMS consent at checkout is off"}</s-list-item>
              </s-unordered-list>
            </s-box>
            <s-paragraph color="subdued">Rung's first 20 messages wait for your approval before they send. You'll find them under Approvals.</s-paragraph>
          </s-stack>
        </s-section>
      ) : null}

      <s-stack direction="inline" justifyContent="space-between">
        <s-button disabled={step === 0 || finishing} onClick={() => setStep((x) => Math.max(0, x - 1))}>Back</s-button>
        {step < STEPS.length - 1 ? (
          <s-button variant="primary" disabled={!canNext} onClick={() => setStep((x) => x + 1)}>Continue</s-button>
        ) : (
          <s-button variant="primary" loading={finishing} disabled={finishing} onClick={async () => { setFinishing(true); try { await onFinishSetup(s); } finally { setFinishing(false); } }}>Start Rung</s-button>
        )}
      </s-stack>
    </ScreenFrame>
  );
}
