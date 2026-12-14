import type { ReactNode } from "react";
import type { Shop } from "../types";
import { BannerStack } from "./BannerStack";
import { usePending } from "./usePending";

/** Props every screen accepts for the global banners. */
export interface ScreenBaseProps {
  shop: Shop;
  /** Resume from the paused banner calls onPause(false). */
  onPause?: (paused: boolean) => void | Promise<void>;
  onUpdateCard?: () => void | Promise<void>;
  /** Used by banner and cross-screen links, e.g. "/approvals" or "/conversations/c1#msg-m3". */
  onNavigate?: (path: string) => void;
}

/** Page shell: Polaris page plus the global banner stack. */
export function ScreenFrame({
  base, heading, children, primaryAction, secondaryActions, aside, inlineSize,
}: {
  base: ScreenBaseProps;
  heading: string;
  children: ReactNode;
  primaryAction?: ReactNode;
  secondaryActions?: ReactNode;
  aside?: ReactNode;
  inlineSize?: "base" | "small" | "large";
}) {
  const { run, isPending } = usePending();
  return (
    <s-page heading={heading} inlineSize={inlineSize ?? "base"}>
      {primaryAction}
      {secondaryActions}
      <s-stack gap="base">
        <BannerStack
          shop={base.shop}
          resuming={isPending("resume")}
          onResume={() => run("resume", () => base.onPause?.(false))}
          onUpdateCard={() => base.onUpdateCard?.()}
          onReviewApprovals={() => base.onNavigate?.("/approvals")}
        />
        {children}
      </s-stack>
      {aside}
    </s-page>
  );
}
