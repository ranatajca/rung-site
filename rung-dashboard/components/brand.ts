import type { CSSProperties } from "react";

/**
 * Rung brand tokens, taken from rung.wearlab.io (assets/site.css).
 * Polaris draws the controls; these colours and type are used only for Rung's own
 * pieces (hero, metric tiles, chart, message bubbles) so the app feels like the website.
 * Font stacks fall back to the system font when Geist isn't bundled.
 */
export const RUNG = {
  ink: "#0b0e14",
  ink2: "#3b4250",
  muted: "#6b7280",
  blue: "#1f5eff",
  blue2: "#4f86ff",
  lime: "#c6f432",
  soft: "#eef3ff",
  line: "#e6e8ee",
  line2: "#eef0f4",
  paper: "#ffffff",
  bg: "#fbfbfc",
  ok: "#0e8a54",
  amber: "#ffb46b",
  err: "#c2261d",
} as const;

export const FONT = {
  sans: '"Geist", ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif',
  mono: '"Geist Mono", ui-monospace, "SF Mono", Menlo, Consolas, monospace',
  serif: '"Instrument Serif", "Times New Roman", Georgia, serif',
} as const;

/** Small uppercase mono label, as used for eyebrows on the website. */
export const eyebrow: CSSProperties = {
  fontFamily: FONT.mono,
  fontSize: 11,
  lineHeight: "16px",
  letterSpacing: "0.08em",
  textTransform: "uppercase",
  color: RUNG.muted,
};

/** White card with the website's hairline border and soft blue shadow. */
export const card: CSSProperties = {
  background: RUNG.paper,
  border: `1px solid ${RUNG.line}`,
  borderRadius: 14,
  boxShadow: "0 1px 0 rgba(11,14,20,.04), 0 18px 50px -30px rgba(31,94,255,.35)",
  fontFamily: FONT.sans,
  color: RUNG.ink,
};

/** Splits a formatted amount like "$8,412.50" into "$8,412" and ".50" so cents can be set smaller. */
export function splitCents(formatted: string): [string, string] {
  const m = formatted.match(/^(.*?)(\.\d{2})$/);
  return m ? [m[1], m[2]] : [formatted, ""];
}

/** A grey placeholder block for Rung's own cards (dark variant for the hero). */
export function block(width: string, height: number, dark = false): CSSProperties {
  return {
    width,
    height,
    borderRadius: 8,
    background: dark ? "rgba(255,255,255,.08)" : RUNG.line2,
  };
}
