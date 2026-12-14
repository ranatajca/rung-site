import { useEffect, useRef, useState } from "react";
import type { Settings } from "./types";
import { fieldValue } from "./format";
import { ScreenFrame, type ScreenBaseProps } from "./components/ScreenFrame";
import { SkeletonRows } from "./components/Skeleton";
import { usePending } from "./components/usePending";

export interface SettingsScreenProps extends ScreenBaseProps {
  settings: Settings | null;
  loading?: boolean;
  /** Public Messaging Policy page. */
  messagingPolicyUrl?: string;
  onSaveSettings: (settings: Settings) => void | Promise<void>;
  onPause: (paused: boolean) => void | Promise<void>;
}

const HOURS = Array.from({ length: 24 }, (_, h) => {
  const v = `${String(h).padStart(2, "0")}:00`;
  const label = new Date(Date.UTC(2026, 0, 1, h)).toLocaleTimeString("en-US", { hour: "numeric", timeZone: "UTC" });
  return { v, label };
});

export function SettingsScreen(props: SettingsScreenProps) {
  const { shop, settings, loading, onSaveSettings, onPause, messagingPolicyUrl = "https://rung.wearlab.io/messaging" } = props;
  const [draft, setDraft] = useState<Settings | null>(settings);
  const [newStaff, setNewStaff] = useState("");
  const { run, isPending } = usePending();
  const modal = useRef<HTMLElementTagNameMap["s-modal"]>(null);
  useEffect(() => setDraft(settings), [settings]);

  if (loading || !draft || !settings) {
    return <ScreenFrame base={props} heading="Settings"><s-section><SkeletonRows rows={5} /></s-section></ScreenFrame>;
  }
  const set = (patch: Partial<Settings>) => setDraft((d) => (d ? { ...d, ...patch } : d));
  const dirty = JSON.stringify({ ...draft, paused: settings.paused }) !== JSON.stringify(settings);
  const windowInvalid = draft.sendWindowStart >= draft.sendWindowEnd;
  const willPause = !settings.paused;

  return (
    <ScreenFrame
      base={props}
      heading="Settings"
      primaryAction={<s-button slot="primary-action" variant="primary" loading={isPending("save")} disabled={!dirty || windowInvalid || isPending("save")} onClick={() => run("save", () => onSaveSettings({ ...draft, paused: settings.paused }))}>Save</s-button>}
      secondaryActions={dirty ? <s-button slot="secondary-actions" disabled={isPending("save")} onClick={() => setDraft(settings)}>Discard</s-button> : undefined}
    >
      <s-section heading="Rung status">
        <s-stack direction="inline" justifyContent="space-between" alignItems="center" gap="base">
          <s-stack gap="small-300">
            <s-text type="strong">{settings.paused ? "Paused" : "Sending"}</s-text>
            <s-text color="subdued">{settings.paused ? "No messages go out while Rung is paused." : "Rung sends inside your hours and limits."}</s-text>
          </s-stack>
          <s-switch label="Pause Rung" checked={settings.paused} disabled={isPending("pause")} onChange={(e) => {
            // Revert the visual toggle; the modal decides.
            (e.currentTarget as unknown as { checked: boolean }).checked = settings.paused;
            modal.current?.showOverlay();
          }} />
        </s-stack>
      </s-section>

      <s-section heading="When Rung can text">
        <s-stack gap="base">
          <s-grid gridTemplateColumns="repeat(auto-fit, minmax(160px, 1fr))" gap="base">
            <s-select label="Start" value={draft.sendWindowStart} onChange={(e) => set({ sendWindowStart: fieldValue(e) })} error={windowInvalid ? "Start must be before end" : undefined}>
              {HOURS.map((h) => <s-option key={h.v} value={h.v}>{h.label}</s-option>)}
            </s-select>
            <s-select label="End" value={draft.sendWindowEnd} onChange={(e) => set({ sendWindowEnd: fieldValue(e) })}>
              {HOURS.map((h) => <s-option key={h.v} value={h.v}>{h.label}</s-option>)}
            </s-select>
            <s-number-field label="Max texts per shopper per week" min={1} max={14} value={String(draft.maxPerWeek)} onInput={(e) => set({ maxPerWeek: Math.max(1, Number(fieldValue(e)) || 1) })} />
          </s-grid>
          <s-text color="subdued">{`Hours are in each shopper's own time zone. Your store's time zone is ${shop.timezone} (from Shopify).`}</s-text>
        </s-stack>
      </s-section>

      <s-section heading="Alerts">
        <s-stack gap="base">
          <s-email-field label="Email for &quot;a person is needed&quot; alerts" value={draft.alertEmail} onInput={(e) => set({ alertEmail: fieldValue(e) })} />
          <s-stack direction="inline" gap="small" alignItems="center"><s-text>Slack alerts</s-text><s-badge>Coming soon</s-badge></s-stack>
        </s-stack>
      </s-section>

      <s-section heading="Team">
        <s-stack gap="small">
          <s-text color="subdued">Names your team uses when taking over a conversation.</s-text>
          <s-stack direction="inline" gap="small-200">
            {draft.staff.length ? draft.staff.map((s) => (
              <s-clickable-chip key={s} removable accessibilityLabel={`Remove ${s}`} onRemove={() => set({ staff: draft.staff.filter((x) => x !== s) })}>{s}</s-clickable-chip>
            )) : <s-text color="subdued">No names yet.</s-text>}
          </s-stack>
          <s-stack direction="inline" gap="small" alignItems="end">
            <s-text-field label="Add a name" value={newStaff} onInput={(e) => setNewStaff(fieldValue(e))} />
            <s-button disabled={!newStaff.trim() || draft.staff.includes(newStaff.trim())} onClick={() => { set({ staff: [...draft.staff, newStaff.trim()] }); setNewStaff(""); }}>Add</s-button>
          </s-stack>
        </s-stack>
      </s-section>

      <s-section heading="How Rung keeps texting compliant">
        <s-unordered-list>
          <s-list-item>Texts only go out in legal hours in the shopper's own time zone, including stricter state rules.</s-list-item>
          <s-list-item>Daily and weekly caps limit how often any shopper hears from you.</s-list-item>
          <s-list-item>STOP works instantly, including plain replies like "stop texting me". The shopper gets one confirmation, then nothing more.</s-list-item>
        </s-unordered-list>
        <s-link href={messagingPolicyUrl} target="_blank">Read the Messaging Policy</s-link>
      </s-section>

      <s-section heading="Uninstalling">
        <s-paragraph color="subdued">To stop using Rung, uninstall it from Apps in your Shopify admin. Sending stops immediately, and there are no fees after that.</s-paragraph>
      </s-section>

      <s-modal id="pause-modal" ref={modal} heading={willPause ? "Pause Rung?" : "Resume Rung?"}>
        <s-paragraph>
          {willPause
            ? "No messages will be sent while Rung is paused, including replies to shoppers. Scheduled messages wait until you resume."
            : "Rung will start sending again inside your hours and limits."}
        </s-paragraph>
        <s-button slot="primary-action" variant="primary" tone={willPause ? "critical" : "auto"} loading={isPending("pause")} disabled={isPending("pause")} onClick={() => run("pause", async () => { await onPause(willPause); modal.current?.hideOverlay(); })}>
          {willPause ? "Pause Rung" : "Resume"}
        </s-button>
        <s-button slot="secondary-actions" commandFor="pause-modal" command="--hide" disabled={isPending("pause")}>Cancel</s-button>
      </s-modal>
    </ScreenFrame>
  );
}
