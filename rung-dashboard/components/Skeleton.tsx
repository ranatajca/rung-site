/** Loading placeholders built from Polaris boxes, so they match admin spacing. */
type Size = `${number}px` | `${number}%`;
export function SkeletonLine({ width = "100%", height = "12px" }: { width?: Size; height?: Size }) {
  return (
    <s-box background="strong" borderRadius="base" inlineSize={width} blockSize={height}>
      <span style={{ display: "block", opacity: 0 }}>.</span>
    </s-box>
  );
}

export function SkeletonRows({ rows = 4 }: { rows?: number }) {
  return (
    <s-stack gap="base" accessibilityLabel="Loading">
      {Array.from({ length: rows }, (_, i) => (
        <s-stack key={i} direction="inline" gap="base" alignItems="center">
          <SkeletonLine width="32px" height="32px" />
          <s-stack gap="small-200" inlineSize="100%">
            <SkeletonLine width={`${60 - (i % 3) * 12}%` as Size} />
            <SkeletonLine width={`${35 + (i % 2) * 15}%` as Size} height="10px" />
          </s-stack>
        </s-stack>
      ))}
    </s-stack>
  );
}

export function SkeletonTiles({ count = 4 }: { count?: number }) {
  return (
    <s-grid gridTemplateColumns={`repeat(${count}, 1fr)`} gap="base">
      {Array.from({ length: count }, (_, i) => (
        <s-section key={i}>
          <s-stack gap="small">
            <SkeletonLine width="50%" height="10px" />
            <SkeletonLine width="70%" height="22px" />
          </s-stack>
        </s-section>
      ))}
    </s-grid>
  );
}
