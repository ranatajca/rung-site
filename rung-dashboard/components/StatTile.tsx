import type { ReactNode } from "react";
import { FONT, RUNG, block, card, eyebrow, splitCents } from "./brand";

export interface StatTileProps {
  label: string;
  value: string;
  detail?: string;
  loading?: boolean;
  /** Accent dot colour next to the label. */
  accent?: "blue" | "lime" | "ink" | "amber";
  /** Optional control under the value, e.g. an "Update" button. */
  action?: ReactNode;
}

const ACCENT = { blue: RUNG.blue, lime: RUNG.lime, ink: RUNG.ink, amber: RUNG.amber } as const;

/** A metric card in Rung's style: mono label, large tabular value, one line of detail. */
export function StatTile({ label, value, detail, loading, accent = "blue", action }: StatTileProps) {
  const [whole, cents] = splitCents(value);
  return (
    <div style={{ ...card, padding: "18px 18px 16px", minHeight: 108, display: "flex", flexDirection: "column", gap: 10 }}>
      <div style={{ ...eyebrow, display: "flex", alignItems: "center", gap: 7 }}>
        <span style={{ width: 6, height: 6, borderRadius: 99, background: ACCENT[accent], flex: "none" }} />
        {label}
      </div>
      {loading ? (
        <>
          <div style={block("65%", 26)} />
          <div style={block("40%", 10)} />
        </>
      ) : (
        <>
          <div style={{ fontFamily: FONT.sans, fontSize: 26, lineHeight: 1.05, fontWeight: 600, letterSpacing: "-0.025em", fontVariantNumeric: "tabular-nums" }}>
            {whole}
            {cents ? <span style={{ fontSize: 16, fontWeight: 500, color: RUNG.muted }}>{cents}</span> : null}
          </div>
          {detail ? <div style={{ fontSize: 13, color: RUNG.muted }}>{detail}</div> : null}
          {action ? <div style={{ marginTop: "auto" }}>{action}</div> : null}
        </>
      )}
    </div>
  );
}

/** Loading row of metric tiles. */
export function StatTileSkeletons({ count = 4 }: { count?: number }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: `repeat(auto-fit, minmax(170px, 1fr))`, gap: 12 }} aria-label="Loading">
      {Array.from({ length: count }, (_, i) => <StatTile key={i} label=" " value="" loading accent="ink" />)}
    </div>
  );
}

/** Grid wrapper so tiles line up the same way on every screen. */
export function StatGrid({ children, min = 170 }: { children: ReactNode; min?: number }) {
  return <div style={{ display: "grid", gridTemplateColumns: `repeat(auto-fit, minmax(${min}px, 1fr))`, gap: 12 }}>{children}</div>;
}
