import type { HomeData, PendingMessage } from "./types";
import { count, flowLabel, money, moneyWhole, relative } from "./format";
import { ScreenFrame, type ScreenBaseProps } from "./components/ScreenFrame";
import { StatTile } from "./components/StatTile";
import { RevenueChart } from "./components/RevenueChart";
import { ConversationStatusBadge } from "./components/StatusBadge";
import { EmptyState } from "./components/EmptyState";
import { SkeletonLine, SkeletonRows, SkeletonTiles } from "./components/Skeleton";
import { usePending } from "./components/usePending";

export interface HomeScreenProps extends ScreenBaseProps {
  data: HomeData | null;
  /** The first few pending approvals, shown inline (the screen shows up to 3). */
  pendingPreview: PendingMessage[];
  loading?: boolean;
  onApprove: (id: string) => void | Promise<void>;
  /** "Edit" opens the message in Approvals. */
  onOpenConversation?: (conversationId: string) => void;
  now?: Date;
}

const PACING: Record<NonNullable<HomeData["pacing"]>, { label: string; tone: "success" | "info" | "warning" }> = {
  ahead: { label: "Ahead of target", tone: "success" },
  on_pace: { label: "On pace", tone: "info" },
  behind: { label: "Behind target", tone: "warning" },
};

export function HomeScreen(props: HomeScreenProps) {
  const { shop, data, loading, pendingPreview, onApprove, onNavigate, onOpenConversation, now } = props;
  const { run, isPending } = usePending();
  const tz = shop.timezone;
  const target = shop.monthlyTargetCents;

  return (
    <ScreenFrame base={props} heading="Home">
      {/* Hero */}
      <s-section>
        {loading || !data ? (
          <s-stack gap="small"><SkeletonLine width="30%" /><SkeletonLine width="45%" height="36px" /><SkeletonLine width="100%" height="8px" /></s-stack>
        ) : (
          <s-stack gap="small">
            <s-stack direction="inline" justifyContent="space-between" alignItems="center">
              <s-text color="subdued">Added this month</s-text>
              {data.pacing && target ? <s-badge tone={PACING[data.pacing].tone}>{PACING[data.pacing].label}</s-badge> : null}
            </s-stack>
            <s-heading fontSize="large-300">{money(data.addedThisMonthCents)}</s-heading>
            {target ? (
              <s-stack gap="small-200">
                <s-progress
                  value={Math.min(data.addedThisMonthCents, target)}
                  max={target}
                  accessibilityLabel="Progress to monthly target"
                  tone={data.pacing === "behind" ? "warning" : "success"}
                />
                <s-text color="subdued">{`${moneyWhole(data.addedThisMonthCents)} of ${moneyWhole(target)} target`}</s-text>
              </s-stack>
            ) : null}
            <s-text color="subdued">{`Yesterday: ${money(data.yesterday.cents)} from ${data.yesterday.orders} order${data.yesterday.orders === 1 ? "" : "s"}`}</s-text>
          </s-stack>
        )}
      </s-section>

      {/* Tiles */}
      {loading || !data ? (
        <SkeletonTiles count={5} />
      ) : (
        <s-grid gridTemplateColumns="repeat(auto-fit, minmax(170px, 1fr))" gap="base">
          <StatTile label="Checkouts won back" value={money(data.tiles.checkoutsWon.cents)} detail={`${count(data.tiles.checkoutsWon.count)} orders`} />
          <StatTile label="Reorders" value={money(data.tiles.reorders.cents)} detail={`${count(data.tiles.reorders.count)} orders`} />
          <StatTile label="Payments saved" value={money(data.tiles.paymentsSaved.cents)} detail={`${count(data.tiles.paymentsSaved.count)} orders`} />
          <StatTile label="Fees this month" value={money(data.tiles.feesThisMonthCents)} detail="One third of Rung orders" />
          <StatTile label="Free allowance left" value={money(data.tiles.freeAllowanceLeftCents)} />
        </s-grid>
      )}

      {/* Chart */}
      <s-section heading="Daily revenue from Rung" subheading={target ? "Last 30 days. Dashed line: pace to your target." : "Last 30 days"}>
        {loading || !data ? <SkeletonLine height="180px" /> : data.daily.every((d) => d.cents === 0) ? (
          <s-paragraph color="subdued">No Rung orders in the last 30 days yet.</s-paragraph>
        ) : (
          <RevenueChart daily={target ? data.daily : data.daily.map((d) => ({ ...d, targetPaceCents: null }))} />
        )}
      </s-section>

      <s-grid gridTemplateColumns="repeat(auto-fit, minmax(320px, 1fr))" gap="base">
        {/* Needs you */}
        <s-section heading="Needs you">
          {loading || !data ? <SkeletonRows rows={3} /> : data.pendingApprovals === 0 && data.needsPerson === 0 ? (
            <s-paragraph color="subdued">Nothing waiting on you.</s-paragraph>
          ) : (
            <s-stack gap="base">
              {data.needsPerson > 0 ? (
                <s-stack direction="inline" justifyContent="space-between" alignItems="center">
                  <s-text>{`${data.needsPerson} conversation${data.needsPerson === 1 ? " needs" : "s need"} a person`}</s-text>
                  <s-button variant="tertiary" onClick={() => onNavigate?.("/conversations?filter=needs_person")}>Open</s-button>
                </s-stack>
              ) : null}
              {data.pendingApprovals > 0 ? (
                <s-stack gap="small">
                  <s-stack direction="inline" justifyContent="space-between" alignItems="center">
                    <s-text>{`${data.pendingApprovals} message${data.pendingApprovals === 1 ? "" : "s"} waiting for approval`}</s-text>
                    <s-button variant="tertiary" onClick={() => onNavigate?.("/approvals")}>See all</s-button>
                  </s-stack>
                  {pendingPreview.slice(0, 3).map((p) => (
                    <s-box key={p.id} padding="small" border="base" borderRadius="base">
                      <s-stack gap="small-200">
                        <s-text type="strong">{`${p.customerName} · ${flowLabel(p.flow)}`}</s-text>
                        <s-paragraph lineClamp={2}>{p.draft}</s-paragraph>
                        <s-button-group>
                          <s-button slot="primary-action" variant="primary" loading={isPending(`a:${p.id}`)} disabled={isPending(`a:${p.id}`)} onClick={() => run(`a:${p.id}`, () => onApprove(p.id))}>Approve</s-button>
                          <s-button slot="secondary-actions" onClick={() => onNavigate?.(`/approvals#${p.id}`)} disabled={isPending(`a:${p.id}`)}>Edit</s-button>
                        </s-button-group>
                      </s-stack>
                    </s-box>
                  ))}
                </s-stack>
              ) : null}
            </s-stack>
          )}
        </s-section>

        {/* Live conversations */}
        <s-section heading="Live conversations">
          {loading || !data ? <SkeletonRows rows={5} /> : data.recentConversations.length === 0 ? (
            <EmptyState heading="No conversations yet">Rung's first texts will show up here as they go out.</EmptyState>
          ) : (
            <s-stack gap="small">
              {data.recentConversations.slice(0, 5).map((c) => (
                <s-clickable key={c.id} padding="small" borderRadius="base" onClick={() => onOpenConversation?.(c.id)} accessibilityLabel={`Open conversation with ${c.customerName}`}>
                  <s-stack direction="inline" justifyContent="space-between" alignItems="center" gap="small">
                    <s-stack gap="small-300">
                      <s-text type="strong">{c.customerName}</s-text>
                      <s-text color="subdued">{c.lastMessage.length > 60 ? c.lastMessage.slice(0, 57) + "…" : c.lastMessage}</s-text>
                    </s-stack>
                    <s-stack alignItems="end" gap="small-300">
                      <ConversationStatusBadge status={c.status} />
                      <s-text color="subdued">{relative(c.lastMessageAt, tz, now)}</s-text>
                    </s-stack>
                  </s-stack>
                </s-clickable>
              ))}
            </s-stack>
          )}
        </s-section>
      </s-grid>
    </ScreenFrame>
  );
}
