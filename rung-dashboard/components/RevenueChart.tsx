import type { HomeData } from "../types";
import { moneyWhole } from "../format";

export interface RevenueChartProps {
  daily: HomeData["daily"];
  height?: number;
}

/** Daily added revenue as quiet bars, with a dashed target-pace line when a target is set. Plain SVG. */
export function RevenueChart({ daily, height = 180 }: RevenueChartProps) {
  const w = 720;
  const padL = 44, padB = 22, padT = 8;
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
  return (
    <svg
      viewBox={`0 0 ${w} ${height}`}
      width="100%"
      role="img"
      aria-label={`Daily revenue added by Rung over the last ${daily.length} days, ${moneyWhole(total)} in total`}
      style={{ display: "block", fontFamily: "inherit" }}
    >
      {ticks.map((t) => (
        <g key={t}>
          <line x1={padL} x2={w} y1={y(t)} y2={y(t)} stroke="#e3e3e3" strokeWidth={1} />
          <text x={padL - 6} y={y(t) + 4} textAnchor="end" fontSize="11" fill="#616161">{moneyWhole(t)}</text>
        </g>
      ))}
      {daily.map((d, i) => (
        <rect key={d.date} x={padL + i * bw + bw * 0.18} y={y(d.cents)} width={bw * 0.64} height={Math.max(0, padT + innerH - y(d.cents))} rx={2} fill="#303030" opacity={0.78}>
          <title>{`${d.date}: ${moneyWhole(d.cents)}`}</title>
        </rect>
      ))}
      {hasTarget ? <path d={targetPath} fill="none" stroke="#616161" strokeWidth={1.5} strokeDasharray="5 5" /> : null}
      {[0, Math.floor(daily.length / 2), daily.length - 1].map((i) =>
        daily[i] ? (
          <text key={i} x={i === daily.length - 1 ? w - 2 : padL + i * bw + bw / 2} y={height - 6} textAnchor={i === daily.length - 1 ? "end" : i === 0 ? "start" : "middle"} fontSize="11" fill="#616161">
            {new Date(daily[i].date + "T12:00:00Z").toLocaleDateString("en-US", { month: "short", day: "numeric" })}
          </text>
        ) : null,
      )}
    </svg>
  );
}
