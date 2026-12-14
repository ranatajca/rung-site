export interface AppNavProps {
  pendingApprovals: number;
  needsPerson: number;
}

const withCount = (label: string, n: number) => (n > 0 ? `${label} (${n})` : label);

/** App Bridge navigation. Nav links take plain text, so counts sit in the label. */
export function AppNav({ pendingApprovals, needsPerson }: AppNavProps) {
  return (
    <s-app-nav>
      <a href="/" rel="home">Home</a>
      <a href="/approvals">{withCount("Approvals", pendingApprovals)}</a>
      <a href="/conversations">{withCount("Conversations", needsPerson)}</a>
      <a href="/orders">Orders won</a>
      <a href="/offers">Offers</a>
      <a href="/flows">Flows</a>
      <a href="/voice">Brand voice</a>
      <a href="/customers">Customers</a>
      <a href="/billing">Billing</a>
      <a href="/settings">Settings</a>
    </s-app-nav>
  );
}
