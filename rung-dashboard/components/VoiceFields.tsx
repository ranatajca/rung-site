import type { BrandVoice } from "../types";
import { fieldChecked, fieldValue } from "../format";

export const PRESETS: { id: BrandVoice["preset"]; label: string; sample: string }[] = [
  { id: "warm", label: "Warm", sample: "Hi {name}, it's {sender}. Your cart is still here whenever you're ready. Any questions I can help with?" },
  { id: "playful", label: "Playful", sample: "Hey {name}! {sender} here. Your cart's feeling a little lonely. Want me to save it for you?" },
  { id: "clinical", label: "Clinical", sample: "Hello {name}, this is {sender}. Your checkout is saved. Reply with any questions about the product." },
];

export function sampleFor(v: Pick<BrandVoice, "preset" | "senderName" | "useFirstNames">) {
  const p = PRESETS.find((x) => x.id === v.preset) ?? PRESETS[0];
  return p.sample.replace("{name}", v.useFirstNames ? "Priya" : "there").replace("{sender}", v.senderName || "your store");
}

/** Preset, sender and founder names. Used in Setup step 1 and on the Brand voice screen. */
export function VoiceBasics({ voice, onChange, disabled }: { voice: BrandVoice; onChange: (patch: Partial<BrandVoice>) => void; disabled?: boolean }) {
  return (
    <s-stack gap="base">
      <s-choice-list label="Voice" values={[voice.preset]} disabled={disabled} onChange={(e) => {
        const v = ((e.currentTarget as unknown as { values?: string[] }).values ?? [])[0] as BrandVoice["preset"] | undefined;
        if (v) onChange({ preset: v });
      }}>
        {PRESETS.map((p) => <s-choice key={p.id} value={p.id}>{p.label}</s-choice>)}
      </s-choice-list>
      <s-grid gridTemplateColumns="repeat(auto-fit, minmax(220px, 1fr))" gap="base">
        <s-text-field label="Sender name" details={'Shown in the first text, e.g. "Sam from Kettle & Oat"'} value={voice.senderName} disabled={disabled} onInput={(e) => onChange({ senderName: fieldValue(e) })} />
        <s-text-field label="Founder's first name" details="Signs VIP messages" value={voice.founderName} disabled={disabled} onInput={(e) => onChange({ founderName: fieldValue(e) })} />
      </s-grid>
    </s-stack>
  );
}

/** Style toggles shown on the Brand voice screen. */
export function VoiceStyle({ voice, onChange, disabled }: { voice: BrandVoice; onChange: (patch: Partial<BrandVoice>) => void; disabled?: boolean }) {
  return (
    <s-grid gridTemplateColumns="repeat(auto-fit, minmax(200px, 1fr))" gap="base" alignItems="end">
      <s-switch label="Use first names" checked={voice.useFirstNames} disabled={disabled} onChange={(e) => onChange({ useFirstNames: fieldChecked(e) })} />
      <s-select label="Emojis" value={voice.emoji} disabled={disabled} onChange={(e) => onChange({ emoji: fieldValue(e) as BrandVoice["emoji"] })}>
        <s-option value="none">None</s-option>
        <s-option value="sometimes">Sometimes</s-option>
      </s-select>
      <s-select label="Message length" value={voice.length} disabled={disabled} onChange={(e) => onChange({ length: fieldValue(e) as BrandVoice["length"] })}>
        <s-option value="short">Short</s-option>
        <s-option value="medium">Medium</s-option>
      </s-select>
    </s-grid>
  );
}
