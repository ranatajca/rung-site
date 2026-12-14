import type { Message } from "../types";
import { money, timeOnly, dateTime } from "../format";
import { DELIVERY_LABEL } from "./StatusBadge";
import { FONT, RUNG } from "./brand";

export interface ThreadProps {
  messages: Message[];
  timezone: string;
  highlightMessageId?: string;
}

function authorLabel(m: Message): string {
  if (m.author === "shopper") return "";
  if (m.author === "ai") return "AI";
  return m.author.staff;
}

/** iMessage-style thread: shopper on the left, Rung (AI or staff) on the right. */
export function Thread({ messages, timezone, highlightMessageId }: ThreadProps) {
  let lastDay = "";
  return (
    <s-stack gap="small">
      {messages.map((m) => {
        const mine = m.direction === "out";
        const day = dateTime(m.at, timezone).split(",")[0];
        const showDay = day !== lastDay;
        lastDay = day;
        const failed = m.state === "failed" || m.state === "blocked";
        return (
          <div key={m.id} id={`msg-${m.id}`}>
            {showDay ? (
              <s-box paddingBlock="small">
                <s-stack alignItems="center"><s-text color="subdued">{day}</s-text></s-stack>
              </s-box>
            ) : null}
            <div style={{ display: "flex", justifyContent: mine ? "flex-end" : "flex-start" }}>
              <div style={{ maxWidth: "75%" }}>
                <div
                  style={{
                    padding: "10px 14px",
                    fontFamily: FONT.sans,
                    fontSize: 14,
                    lineHeight: "20px",
                    whiteSpace: "pre-wrap",
                    borderRadius: mine ? "18px 18px 6px 18px" : "18px 18px 18px 6px",
                    background: mine ? (failed ? "#fdecea" : RUNG.blue) : "#f1f3f7",
                    color: mine ? (failed ? RUNG.err : "#fff") : RUNG.ink,
                    boxShadow: mine && !failed ? "0 8px 20px -12px rgba(31,94,255,.7)" : "none",
                    outline: highlightMessageId === m.id ? `3px solid ${RUNG.lime}` : "none",
                    outlineOffset: 2,
                  }}
                >
                  {m.body}
                </div>
                <s-box paddingInline="small" paddingBlockStart="small-300">
                  <s-stack direction="inline" gap="small-200" justifyContent={mine ? "end" : "start"} alignItems="center">
                    {mine ? <s-text color="subdued">{authorLabel(m)} ·</s-text> : null}
                    <s-text color="subdued">{timeOnly(m.at, timezone)}</s-text>
                    {mine && m.state ? (
                      <s-text tone={failed ? "critical" : "auto"} color={failed ? "base" : "subdued"}>· {DELIVERY_LABEL[m.state]}</s-text>
                    ) : null}
                    {m.ledToOrder ? (
                      <s-badge tone="success">{`→ Order ${m.ledToOrder.name} · ${money(m.ledToOrder.totalCents)}`}</s-badge>
                    ) : null}
                  </s-stack>
                </s-box>
              </div>
            </div>
          </div>
        );
      })}
    </s-stack>
  );
}
