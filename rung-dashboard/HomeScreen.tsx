import type { HomeData, PendingMessage } from "./types";
import { count, flowLabel, money, relative } from "./format";
import { ScreenFrame, type ScreenBaseProps } from "./components/ScreenFrame";
import { StatGrid, StatTile, StatTileSkeletons } from "./components/StatTile";
import { HomeHero } from "./components/HomeHero";
import { RevenueChart, RevenueLegend } from "./components/RevenueChart";
import { FONT, RUNG, card, eyebrow } from "./components/brand";
import { ConversationStatusBadge } from "./components/StatusBadge";
import { EmptyState } from "./components/EmptyState";
import { SkeletonLine, SkeletonRows } from "./components/Skeleton";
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


export function HomeScreen(props: HomeScreenProps) {
  const { shop, data, loading, pendingPreview, onApprove, onNavigate, onOpenConversation, now } = props;
  const { run, isPending } = usePending();
  const tz = shop.timezone;
  const target = shop.monthlyTargetCents;

  return (
    <ScreenFrame base={props} heading="Home">
      <HomeHero data={data} loading={loading} targetCents={target} />

      {loading || !data ? (
        <StatTileSkeletons count={5} />
      ) : (
        <StatGrid>
          <StatTile accent="blue" label="Checkouts won back" value={money(data.tiles.checkoutsWon.cents)} detail={`${count(data.tiles.checkoutsWon.count)} orders`} />
          <StatTile accent="blue" label="Reorders" value={money(data.tiles.reorders.cents)} detail={`${count(data.tiles.reorders.count)} orders`} />
          <StatTile accent="blue" label="Payments saved" value={money(data.tiles.paymentsSaved.cents)} detail={`${count(data.tiles.paymentsSaved.count)} orders`} />
          <StatTile accent="ink" label="Fees this month" value={money(data.tiles.feesThisMonthCents)} detail="One third of Rung orders" />
          <StatTile accent="lime" label="Free allowance left" value={money(data.tiles.freeAllowanceLeftCents)} />
        </StatGrid>
      )}

      <div style={{ ...card, padding: "20px 20px 16px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 16, flexWrap: "wrap", marginBottom: 14 }}>
          <div>
            <div style={eyebrow}>Last 30 days</div>
            <div style={{ fontFamily: FONT.sans, fontSize: 18, fontWeight: 600, letterSpacing: "-0.01em", marginTop: 4, color: RUNG.ink }}>Daily revenue from Rung</div>
          </div>
          {data && !loading ? <RevenueLegend showTarget={!!target} /> : null}
        </div>
        {loading || !data ? <SkeletonLine height="200px" /> : data.daily.every((d) => d.cents === 0) ? (
          <s-paragraph color="subdued">No Rung orders in the last 30 days yet.</s-paragraph>
        ) : (
          <RevenueChart daily={target ? data.daily : data.daily.map((d) => ({ ...d, targetPaceCents: null }))} />
        )}
      </div>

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
