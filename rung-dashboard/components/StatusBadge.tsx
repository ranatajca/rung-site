import type { ConversationSummary, CustomerProfile, Message } from "../types";

export function ConversationStatusBadge({ status }: { status: ConversationSummary["status"] }) {
  switch (status) {
    case "needs_person": return <s-badge tone="critical">Needs a person</s-badge>;
    case "human": return <s-badge tone="info">Team replying</s-badge>;
    case "active": return <s-badge tone="success">Active</s-badge>;
    case "opted_out": return <s-badge tone="warning">Opted out</s-badge>;
    default: return <s-badge>Closed</s-badge>;
  }
}

export function ConsentBadge({ status }: { status: CustomerProfile["consent"]["status"] }) {
  if (status === "opted_in") return <s-badge tone="success">Opted in</s-badge>;
  if (status === "opted_out") return <s-badge tone="critical">Opted out</s-badge>;
  return <s-badge>Unknown</s-badge>;
}

export const DELIVERY_LABEL: Record<NonNullable<Message["state"]>, string> = {
  pending_approval: "Waiting for approval",
  queued: "Queued",
  sent: "Sent",
  delivered: "Delivered",
  failed: "Failed",
  blocked: "Blocked",
};
