import type { CSSProperties } from "react";
import type { HomeData } from "../types";
import { money, moneyWhole } from "../format";
import { FONT, RUNG, block, eyebrow, splitCents } from "./brand";

export interface HomeHeroProps {
  data: HomeData | null;
  loading?: boolean;
  /** Monthly target in cents, or null when none is set. */
  targetCents: number | null;
}

const PACING: Record<NonNullable<HomeData["pacing"]>, { label: string; bg: string; fg: string }> = {
  ahead: { label: "Ahead of target", bg: RUNG.lime, fg: RUNG.ink },
  on_pace: { label: "On pace", bg: "rgba(255,255,255,.14)", fg: "#fff" },
  behind: { label: "Behind target", bg: RUNG.amber, fg: RUNG.ink },
};

/** The dark headline card on Home: money added this month, progress to target, last 14 days. */
export function HomeHero({ data, loading, targetCents }: HomeHeroProps) {
  const shell: CSSProperties = {
    position: "relative",
    overflow: "hidden",
    borderRadius: 18,
    padding: "28px 28px 24px",
    color: "#fff",
    fontFamily: FONT.sans,
    background: `radial-gradient(120% 140% at 100% 0%, rgba(31,94,255,.55) 0%, rgba(31,94,255,0) 55%),
      radial-gradient(80% 120% at 0% 100%, rgba(198,244,50,.12) 0%, rgba(198,244,50,0) 60%), ${RUNG.ink}`,
    boxShadow: "0 24px 60px -30px rgba(31,94,255,.6)",
  };

  if (loading || !data) {
    return (
      <div style={shell} aria-label="Loading">
        <div style={block("140px", 12, true)} />
        <div style={{ ...block("260px", 52, true), marginTop: 16 }} />
        <div style={{ ...block("100%", 8, true), marginTop: 22 }} />
        <div style={{ ...block("200px", 12, true), marginTop: 14 }} />
      </div>
    );
  }

  const [whole, cents] = splitCents(money(data.addedThisMonthCents));
  const pct = targetCents ? Math.min(100, (data.addedThisMonthCents / targetCents) * 100) : 0;
  const pace = data.pacing && targetCents ? PACING[data.pacing] : null;
  const last = data.daily.slice(-14);
  const peak = Math.max(1, ...last.map((d) => d.cents));

  return (
    <div style={shell}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 24, flexWrap: "wrap" }}>
        <div style={{ minWidth: 0 }}>
          <div style={{ ...eyebrow, color: "rgba(255,255,255,.62)", display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ width: 7, height: 7, borderRadius: 99, background: RUNG.lime, boxShadow: `0 0 0 4px rgba(198,244,50,.18)` }} />
            Added by Rung this month
          </div>
          <div style={{ marginTop: 10, display: "flex", alignItems: "baseline", gap: 2, fontVariantNumeric: "tabular-nums" }}>
            <span style={{ fontSize: 56, lineHeight: 1, fontWeight: 600, letterSpacing: "-0.035em" }}>{whole}</span>
            <span style={{ fontSize: 26, lineHeight: 1, fontWeight: 500, color: "rgba(255,255,255,.55)" }}>{cents}</span>
          </div>
          <div style={{ marginTop: 12, fontSize: 14, color: "rgba(255,255,255,.72)" }}>
            {data.yesterday.orders > 0
              ? <>Yesterday <b style={{ color: "#fff", fontWeight: 600 }}>{money(data.yesterday.cents)}</b> from {data.yesterday.orders} order{data.yesterday.orders === 1 ? "" : "s"}</>
              : "No Rung orders yesterday"}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 12 }}>
          {pace ? (
            <span style={{ fontSize: 12, fontWeight: 600, padding: "5px 11px", borderRadius: 99, background: pace.bg, color: pace.fg }}>{pace.label}</span>
          ) : null}
          <svg width="168" height="44" viewBox="0 0 168 44" role="img" aria-label="Last 14 days">
            {last.map((d, i) => {
              const h = Math.max(2, (d.cents / peak) * 40);
              const isLast = i === last.length - 1;
              return <rect key={d.date} x={i * 12} y={44 - h} width="8" height={h} rx="2" fill={isLast ? RUNG.lime : "rgba(255,255,255,.28)"} />;
            })}
          </svg>
          <span style={{ ...eyebrow, fontSize: 10, color: "rgba(255,255,255,.45)" }}>Last 14 days</span>
        </div>
      </div>

      {targetCents ? (
        <div style={{ marginTop: 22 }}>
          <div
            role="progressbar"
            aria-label="Progress to monthly target"
            aria-valuemin={0}
            aria-valuemax={targetCents}
            aria-valuenow={Math.min(data.addedThisMonthCents, targetCents)}
            style={{ height: 8, borderRadius: 99, background: "rgba(255,255,255,.12)", overflow: "hidden" }}
          >
            <div style={{ width: `${pct}%`, height: "100%", borderRadius: 99, background: `linear-gradient(90deg, ${RUNG.blue2}, ${RUNG.lime})` }} />
          </div>
          <div style={{ marginTop: 10, display: "flex", justifyContent: "space-between", fontSize: 13, color: "rgba(255,255,255,.62)" }}>
            <span>{Math.round(pct)}% of your monthly target</span>
            <span style={{ fontVariantNumeric: "tabular-nums" }}>{moneyWhole(data.addedThisMonthCents)} / {moneyWhole(targetCents)}</span>
          </div>
        </div>
      ) : null}
    </div>
  );
}
