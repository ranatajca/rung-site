import { useMemo, useState } from "react";
import type { ConversationSummary, CustomerProfile, Message } from "./types";
import { fieldValue, flowLabel, relative } from "./format";
import { ScreenFrame, type ScreenBaseProps } from "./components/ScreenFrame";
import { Tabs } from "./components/Tabs";
import { Thread } from "./components/Thread";
import { ProfilePanel } from "./components/ProfilePanel";
import { ConversationStatusBadge } from "./components/StatusBadge";
import { EmptyState } from "./components/EmptyState";
import { SkeletonRows } from "./components/Skeleton";
import { usePending } from "./components/usePending";

type Filter = "all" | "needs_person" | "active" | "closed";

export interface ConversationsScreenProps extends ScreenBaseProps {
  conversations: ConversationSummary[];
  selectedId: string | null;
  /** Messages for the selected conversation. */
  messages: Message[];
  /** Profile for the selected conversation's customer. */
  profile: CustomerProfile | null;
  /** Staff names from Settings; the reply box sends as one of them. */
  staff: string[];
  loading?: boolean;
  threadLoading?: boolean;
  initialFilter?: Filter;
  /** Scroll to and outline this message (used from Orders won). */
  highlightMessageId?: string;
  now?: Date;
  onSelect: (conversationId: string) => void;
  onTakeOver: (conversationId: string) => void | Promise<void>;
  onHandBack: (conversationId: string) => void | Promise<void>;
  onSendReply: (conversationId: string, text: string) => void | Promise<void>;
}

const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "All" }, { id: "needs_person", label: "Needs a person" }, { id: "active", label: "Active" }, { id: "closed", label: "Closed" },
];

function matches(c: ConversationSummary, f: Filter) {
  if (f === "all") return true;
  if (f === "needs_person") return c.status === "needs_person";
  if (f === "active") return c.status === "active" || c.status === "human";
  return c.status === "closed" || c.status === "opted_out";
}

export function ConversationsScreen(props: ConversationsScreenProps) {
  const { shop, conversations, selectedId, messages, profile, staff, loading, threadLoading, highlightMessageId, now, onSelect, onTakeOver, onHandBack, onSendReply } = props;
  const [filter, setFilter] = useState<Filter>(props.initialFilter ?? "all");
  const [query, setQuery] = useState("");
  const [reply, setReply] = useState("");
  const [sender, setSender] = useState(staff[0] ?? "");
  const { run, isPending } = usePending();
  const tz = shop.timezone;

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return conversations
      .filter((c) => matches(c, filter))
      .filter((c) => !q || c.customerName.toLowerCase().includes(q) || c.phoneLast4.includes(q.replace(/\D/g, "")) && q.replace(/\D/g, "").length > 0);
  }, [conversations, filter, query]);
  const selected = conversations.find((c) => c.id === selectedId) ?? null;
  const needsCount = conversations.filter((c) => c.status === "needs_person").length;
  const human = selected?.status === "human";

  return (
    <ScreenFrame base={props} heading="Conversations" inlineSize="large">
      <s-grid gridTemplateColumns="minmax(240px, 300px) minmax(0, 1fr) minmax(240px, 300px)" gap="base" alignItems="start">
        {/* List */}
        <s-section padding="none">
          <s-box padding="small">
            <s-stack gap="small">
              <s-search-field label="Search" labelAccessibilityVisibility="exclusive" placeholder="Name or last 4 digits" value={query} onInput={(e) => setQuery(fieldValue(e))} />
              <s-stack direction="inline" gap="small-300">
                {FILTERS.map((f) => (
                  <s-clickable-chip key={f.id} color={filter === f.id ? "strong" : "base"} onClick={() => setFilter(f.id)} accessibilityLabel={f.label}>
                    {f.id === "needs_person" && needsCount ? `${f.label} (${needsCount})` : f.label}
                  </s-clickable-chip>
                ))}
              </s-stack>
            </s-stack>
          </s-box>
          <s-divider />
          {loading ? <s-box padding="small"><SkeletonRows rows={6} /></s-box> : list.length === 0 ? (
            <EmptyState heading={conversations.length ? "No matches" : "No conversations yet"}>
              {conversations.length ? "Try another filter or search." : "Conversations start when Rung sends its first text."}
            </EmptyState>
          ) : (
            <s-stack gap="none">
              {list.map((c) => (
                <s-clickable key={c.id} padding="small" background={c.id === selectedId ? "subdued" : "transparent"} onClick={() => onSelect(c.id)} accessibilityLabel={`Open ${c.customerName}`}>
                  <s-stack gap="small-300">
                    <s-stack direction="inline" justifyContent="space-between" alignItems="center">
                      <s-text type="strong">{c.customerName}</s-text>
                      <s-text color="subdued">{relative(c.lastMessageAt, tz, now)}</s-text>
                    </s-stack>
                    <s-text color="subdued">{`•••• ${c.phoneLast4} · ${flowLabel(c.flow)}`}</s-text>
                    <s-text>{c.lastMessage.length > 52 ? c.lastMessage.slice(0, 49) + "…" : c.lastMessage}</s-text>
                    <ConversationStatusBadge status={c.status} />
                  </s-stack>
                </s-clickable>
              ))}
            </s-stack>
          )}
        </s-section>

        {/* Thread */}
        <s-section heading={selected ? selected.customerName : "Conversation"}>
          {!selected ? (
            <EmptyState heading="Pick a conversation">Choose one on the left to read the thread.</EmptyState>
          ) : (
            <s-stack gap="base">
              {selected.status === "needs_person" ? (
                <s-stack gap="small">
                  <s-banner tone="critical" heading={`A person is needed: ${selected.handoffReason ?? "Rung handed this over"}`}>
                    Rung has stopped replying in this conversation until someone on your team takes over.
                  </s-banner>
                  <s-stack direction="inline" justifyContent="end">
                    <s-button variant="primary" loading={isPending("take")} disabled={isPending("take")} onClick={() => run("take", () => onTakeOver(selected.id))}>Take over</s-button>
                  </s-stack>
                </s-stack>
              ) : null}
              {selected.status === "opted_out" ? (
                <s-banner tone="warning" heading="This shopper opted out">Rung won't send them any more messages.</s-banner>
              ) : null}
              {threadLoading ? <SkeletonRows rows={4} /> : messages.length === 0 ? (
                <s-paragraph color="subdued">No messages in this conversation yet.</s-paragraph>
              ) : (
                <Thread messages={messages} timezone={tz} highlightMessageId={highlightMessageId} />
              )}
              {human ? (
                <s-stack gap="small">
                  <s-divider />
                  <s-stack direction="inline" justifyContent="space-between" alignItems="center">
                    <s-text color="subdued">{`Sending as ${sender || "your team"}. The AI is paused here.`}</s-text>
                    {staff.length > 1 ? (
                      <s-select label="Send as" labelAccessibilityVisibility="exclusive" value={sender} onChange={(e) => setSender(fieldValue(e))}>
                        {staff.map((s) => <s-option key={s} value={s}>{s}</s-option>)}
                      </s-select>
                    ) : null}
                  </s-stack>
                  <s-text-area label="Reply" labelAccessibilityVisibility="exclusive" rows={2} placeholder="Write a reply" value={reply} disabled={isPending("send")} onInput={(e) => setReply(fieldValue(e))} />
                  <s-stack direction="inline" gap="small" justifyContent="end">
                    <s-button loading={isPending("back")} disabled={isPending("back") || isPending("send")} onClick={() => run("back", () => onHandBack(selected.id))}>Hand back to AI</s-button>
                    <s-button variant="primary" loading={isPending("send")} disabled={!reply.trim() || isPending("send")} onClick={() => run("send", async () => { await onSendReply(selected.id, reply.trim()); setReply(""); })}>Send</s-button>
                  </s-stack>
                </s-stack>
              ) : selected.status === "active" ? (
                <s-stack direction="inline" justifyContent="end">
                  <s-button loading={isPending("take")} disabled={isPending("take")} onClick={() => run("take", () => onTakeOver(selected.id))}>Take over</s-button>
                </s-stack>
              ) : null}
            </s-stack>
          )}
        </s-section>

        {/* Profile */}
        <ProfilePanel profile={selected ? profile : null} timezone={tz} loading={Boolean(selected) && threadLoading} />
      </s-grid>
    </ScreenFrame>
  );
}
