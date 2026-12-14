import type { Shop } from "../types";

export interface BannerStackProps {
  shop: Shop;
  onResume?: () => void;
  onUpdateCard?: () => void;
  onReviewApprovals?: () => void;
  resuming?: boolean;
}

/** Global banners. Render at the top of every screen; each shows only when its condition applies. */
export function BannerStack({ shop, onResume, onUpdateCard, onReviewApprovals, resuming }: BannerStackProps) {
  const left = shop.pilotApprovalRemaining;
  return (
    <>
      {shop.status === "paused" ? (
        <s-banner tone="warning" heading="Rung is paused. No messages are being sent.">
          <s-button slot="secondary-actions" onClick={() => onResume?.()} loading={resuming} disabled={resuming}>
            Resume
          </s-button>
        </s-banner>
      ) : null}
      {shop.billingStatus === "past_due" ? (
        <s-banner tone="critical" heading="Your last charge failed, so messaging is paused.">
          <s-button slot="secondary-actions" onClick={() => onUpdateCard?.()}>Update card</s-button>
        </s-banner>
      ) : null}
      {left > 0 ? (
        <s-banner tone="info" heading={`You're approving Rung's first messages. ${left} left before it sends on its own.`}>
          <s-button slot="secondary-actions" onClick={() => onReviewApprovals?.()}>Review now</s-button>
        </s-banner>
      ) : null}
    </>
  );
}
