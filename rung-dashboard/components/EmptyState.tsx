import type { ReactNode } from "react";

/** Rung's ladder mark, the only brand touch inside admin. Colours come from the Rung website. */
export function RungIllustration({ size = 96 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 96 96" aria-hidden="true">
      <circle cx="48" cy="48" r="44" fill="#eef3ff" />
      <rect x="33" y="22" width="6" height="52" rx="3" fill="#1f5eff" />
      <rect x="57" y="22" width="6" height="52" rx="3" fill="#1f5eff" />
      <rect x="36" y="30" width="24" height="5" rx="2.5" fill="#1f5eff" opacity="0.35" />
      <rect x="36" y="44" width="24" height="5" rx="2.5" fill="#1f5eff" opacity="0.6" />
      <rect x="36" y="58" width="24" height="5" rx="2.5" fill="#c6f432" />
    </svg>
  );
}

export interface EmptyStateProps {
  heading: string;
  children?: ReactNode;
  action?: ReactNode;
}

export function EmptyState({ heading, children, action }: EmptyStateProps) {
  return (
    <s-box padding="large-200">
      <s-stack gap="base" alignItems="center">
        <RungIllustration />
        <s-heading>{heading}</s-heading>
        {children ? (
          <s-box maxInlineSize="420px">
            <s-paragraph color="subdued">{children}</s-paragraph>
          </s-box>
        ) : null}
        {action}
      </s-stack>
    </s-box>
  );
}
