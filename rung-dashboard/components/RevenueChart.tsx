import { useId } from "react";
import type { HomeData } from "../types";
import { moneyWhole } from "../format";
import { FONT, RUNG } from "./brand";

export interface RevenueChartProps {
  daily: HomeData["daily"];
  height?: number;
}

/** Daily added revenue as blue bars (today in lime), with a dashed target-pace line when a target is set. Plain SVG. */
export function RevenueChart({ daily, height = 200 }: RevenueChartProps) {
  const gid = useId().replace(/:/g, "");
  const w = 720;
  const padL = 48, padB = 24, padT = 10;
  const innerH = height - padB - padT;
  const hasTarget = daily.some((d) => d.targetPaceCents != null);
  const max = Math.max(1, ...daily.map((d) => Math.max(d.cents, d.targetPaceCents ?? 0))) * 1.1;
  const bw = (w - padL) / Math.max(1, daily.length);
  const y = (c: number) => padT + innerH - (c / max) * innerH;
  const ticks = [0, max / 2, max].map((t) => Math.round(t / 100) * 100);
  const total = daily.reduce((s, d) => s + d.cents, 0);
  const targetPath = hasTarget
    ? daily.map((d, i) => `${i ? "L" : "M"}${padL + i * bw + bw / 2},${y(d.targetPaceCents ?? 0)}`).join(" ")
    : "";
  const label = { fontFamily: FONT.mono, fontSize: 10, fill: RUNG.muted, letterSpacing: "0.04em" } as const;
  return (
    <svg
      viewBox={`0 0 ${w} ${height}`}
      width="100%"
      role="img"
      aria-label={`Daily revenue added by Rung over the last ${daily.length} days, ${moneyWhole(total)} in total`}
      style={{ display: "block" }}
    >
      <defs>
        <linearGradient id={`bar${gid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={RUNG.blue} />
          <stop offset="100%" stopColor={RUNG.blue2} stopOpacity={0.55} />
        </linearGradient>
      </defs>
      {ticks.map((t, i) => (
        <g key={i}>
          <line x1={padL} x2={w} y1={y(t)} y2={y(t)} stroke={i === 0 ? RUNG.line : RUNG.line2} strokeWidth={1} />
          <text x={padL - 8} y={y(t) + 3.5} textAnchor="end" {...label}>{moneyWhole(t)}</text>
        </g>
      ))}
      {daily.map((d, i) => {
        const isLast = i === daily.length - 1;
        return (
          <rect key={d.date} x={padL + i * bw + bw * 0.2} y={y(d.cents)} width={bw * 0.6} height={Math.max(0, padT + innerH - y(d.cents))} rx={3}
            fill={isLast ? RUNG.lime : `url(#bar${gid})`} stroke={isLast ? "#a9d61c" : "none"}>
            <title>{`${d.date}: ${moneyWhole(d.cents)}`}</title>
          </rect>
        );
      })}
      {hasTarget ? <path d={targetPath} fill="none" stroke={RUNG.ink} strokeOpacity={0.55} strokeWidth={1.5} strokeDasharray="4 5" strokeLinecap="round" /> : null}
      {[0, Math.floor(daily.length / 2), daily.length - 1].map((i) =>
        daily[i] ? (
          <text key={i} x={i === daily.length - 1 ? w - 2 : padL + i * bw + bw / 2} y={height - 6} textAnchor={i === daily.length - 1 ? "end" : i === 0 ? "start" : "middle"} {...label}>
            {new Date(daily[i].date + "T12:00:00Z").toLocaleDateString("en-US", { month: "short", day: "numeric" }).toUpperCase()}
          </text>
        ) : null,
      )}
    </svg>
  );
}

/** Small legend for the chart. */
export function RevenueLegend({ showTarget }: { showTarget: boolean }) {
  const item = { display: "inline-flex", alignItems: "center", gap: 6, fontSize: 12, color: RUNG.muted, fontFamily: FONT.sans } as const;
  return (
    <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
      <span style={item}><span style={{ width: 10, height: 10, borderRadius: 3, background: RUNG.blue }} />Revenue from Rung</span>
      <span style={item}><span style={{ width: 10, height: 10, borderRadius: 3, background: RUNG.lime, border: "1px solid #a9d61c" }} />Today</span>
      {showTarget ? <span style={item}><span style={{ width: 16, borderTop: `2px dashed ${RUNG.ink}`, opacity: 0.55 }} />Pace to target</span> : null}
    </div>
  );
}
