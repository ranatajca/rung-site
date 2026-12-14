/** A simple segmented control built from Polaris buttons (there is no tabs component). */
export function Tabs<T extends string>({ tabs, selected, onSelect }: {
  tabs: { id: T; label: string }[];
  selected: T;
  onSelect: (id: T) => void;
}) {
  return (
    <s-stack direction="inline" gap="small-200" accessibilityRole="navigation" accessibilityLabel="Tabs">
      {tabs.map((t) => (
        <s-button key={t.id} variant={t.id === selected ? "secondary" : "tertiary"} onClick={() => onSelect(t.id)} accessibilityLabel={t.id === selected ? `${t.label}, selected` : t.label}>
          {t.label}
        </s-button>
      ))}
    </s-stack>
  );
}
