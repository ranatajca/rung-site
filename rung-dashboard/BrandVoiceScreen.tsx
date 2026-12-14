import { useEffect, useRef, useState } from "react";
import type { BrandVoice, Message } from "./types";
import { dateOnly, fieldValue } from "./format";
import { ScreenFrame, type ScreenBaseProps } from "./components/ScreenFrame";
import { VoiceBasics, VoiceStyle } from "./components/VoiceFields";
import { Thread } from "./components/Thread";
import { SkeletonRows } from "./components/Skeleton";
import { usePending } from "./components/usePending";

export type VoiceScenario = "cart_recovery" | "reorder" | "question";

export interface BrandVoiceScreenProps extends ScreenBaseProps {
  voice: BrandVoice | null;
  /** Page paths Rung learned from. */
  sources: string[];
  loading?: boolean;
  onSaveVoice: (voice: BrandVoice) => void | Promise<void>;
  onPreviewVoice: (voice: BrandVoice, scenario: VoiceScenario) => Promise<Message[]>;
  onRescan: () => void | Promise<void>;
}

const words = (s: string) => s.split(",").map((w) => w.trim()).filter(Boolean);

export function BrandVoiceScreen(props: BrandVoiceScreenProps) {
  const { shop, voice, sources, loading, onSaveVoice, onPreviewVoice, onRescan } = props;
  const [draft, setDraft] = useState<BrandVoice | null>(voice);
  const [scenario, setScenario] = useState<VoiceScenario>("cart_recovery");
  const [preview, setPreview] = useState<Message[] | null>(null);
  const [previewing, setPreviewing] = useState(false);
  const { run, isPending } = usePending();
  const seq = useRef(0);
  useEffect(() => setDraft(voice), [voice]);

  // Regenerate the sample conversation when the voice or scenario changes (debounced).
  useEffect(() => {
    if (!draft) return;
    const id = ++seq.current;
    setPreviewing(true);
    const t = setTimeout(async () => {
      try {
        const msgs = await onPreviewVoice(draft, scenario);
        if (id === seq.current) setPreview(msgs);
      } finally {
        if (id === seq.current) setPreviewing(false);
      }
    }, 500);
    return () => clearTimeout(t);
  }, [draft, scenario, onPreviewVoice]);

  if (loading || !draft) {
    return <ScreenFrame base={props} heading="Brand voice"><s-section><SkeletonRows rows={6} /></s-section></ScreenFrame>;
  }
  const set = (patch: Partial<BrandVoice>) => setDraft((d) => (d ? { ...d, ...patch } : d));
  const dirty = JSON.stringify(draft) !== JSON.stringify(voice);

  return (
    <ScreenFrame
      base={props}
      heading="Brand voice"
      primaryAction={<s-button slot="primary-action" variant="primary" loading={isPending("save")} disabled={!dirty || isPending("save")} onClick={() => run("save", () => onSaveVoice(draft))}>Save</s-button>}
      secondaryActions={dirty ? <s-button slot="secondary-actions" disabled={isPending("save")} onClick={() => setDraft(voice)}>Discard</s-button> : undefined}
    >
      <s-grid gridTemplateColumns="repeat(auto-fit, minmax(360px, 1fr))" gap="base" alignItems="start">
        <s-stack gap="base">
          <s-section heading="How Rung sounds">
            <s-stack gap="base">
              <VoiceBasics voice={draft} onChange={set} />
              <VoiceStyle voice={draft} onChange={set} />
            </s-stack>
          </s-section>
          <s-section heading="Words">
            <s-stack gap="base">
              <s-text-field label="Always use" details="Separate with commas" value={draft.alwaysWords.join(", ")} onInput={(e) => set({ alwaysWords: words(fieldValue(e)) })} />
              <s-text-field label="Never use" details="Separate with commas" value={draft.neverWords.join(", ")} onInput={(e) => set({ neverWords: words(fieldValue(e)) })} />
            </s-stack>
          </s-section>
          <s-section heading="Store facts Rung may quote">
            <s-text-area label="Store facts" labelAccessibilityVisibility="exclusive" rows={5} details="Shipping times, return policy, guarantees. Rung only quotes what's written here and on your store's pages." value={draft.storeFacts} onInput={(e) => set({ storeFacts: fieldValue(e) })} />
          </s-section>
          <s-section heading="Sources">
            <s-stack gap="small">
              <s-stack direction="inline" justifyContent="space-between" alignItems="center">
                <s-text>{`${draft.sourcesScanned} pages scanned${draft.lastScanAt ? ` · last scan ${dateOnly(draft.lastScanAt, shop.timezone)}` : ""}`}</s-text>
                <s-button loading={isPending("rescan")} disabled={isPending("rescan")} onClick={() => run("rescan", onRescan)}>Rescan</s-button>
              </s-stack>
              {sources.length ? (
                <s-unordered-list>
                  {sources.map((p) => <s-list-item key={p}>{p}</s-list-item>)}
                </s-unordered-list>
              ) : <s-text color="subdued">No pages scanned yet. Rescan to learn from your store.</s-text>}
            </s-stack>
          </s-section>
        </s-stack>

        <s-section heading="Preview">
          <s-stack gap="base">
            <s-select label="Scenario" value={scenario} onChange={(e) => setScenario(fieldValue(e) as VoiceScenario)}>
              <s-option value="cart_recovery">Cart recovery</s-option>
              <s-option value="reorder">Reorder</s-option>
              <s-option value="question">Product question</s-option>
            </s-select>
            {previewing && !preview ? <SkeletonRows rows={3} /> : preview && preview.length ? (
              <s-stack gap="small">
                {previewing ? <s-stack direction="inline" gap="small" alignItems="center"><s-spinner size="base" accessibilityLabel="Updating preview" /><s-text color="subdued">Updating…</s-text></s-stack> : null}
                <Thread messages={preview} timezone={shop.timezone} />
              </s-stack>
            ) : <s-text color="subdued">The sample conversation shows here.</s-text>}
            <s-text color="subdued">Example only. Nothing is sent.</s-text>
          </s-stack>
        </s-section>
      </s-grid>
    </ScreenFrame>
  );
}
