import { SkeletonLine } from "./Skeleton";

export interface StatTileProps {
  label: string;
  value: string;
  detail?: string;
  loading?: boolean;
}

/** A small metric card: label, big value, one line of detail. */
export function StatTile({ label, value, detail, loading }: StatTileProps) {
  return (
    <s-section>
      <s-stack gap="small-200">
        <s-text color="subdued">{label}</s-text>
        {loading ? (
          <SkeletonLine width="60%" height="22px" />
        ) : (
          <s-heading fontSize="large-100">{value}</s-heading>
        )}
        {detail && !loading ? <s-text color="subdued">{detail}</s-text> : null}
      </s-stack>
    </s-section>
  );
}
