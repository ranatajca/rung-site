// Preview harness: renders every screen with the mocks so the owner can click through in a browser.
// Not part of the app. Callbacks are simulated with a short delay so pending states are visible.
import { useCallback, useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import type { BrandVoice, FlowSettings, Message, Offer, Settings, Shop } from "../types";
import {
  MOCK_NOW, mockBilling, mockConversations, mockCustomerLastMessage, mockCustomers, mockFlows, mockHome, mockOffers,
  mockPendingMessages, mockProducts, mockSettings, mockSetup, mockShop, mockSources, mockThreads, mockVoice, mockWonOrders,
} from "../mocks";
import { HomeScreen } from "../HomeScreen";
import { ApprovalsScreen } from "../ApprovalsScreen";
import { ConversationsScreen } from "../ConversationsScreen";
import { OrdersWonScreen } from "../OrdersWonScreen";
import { OffersScreen } from "../OffersScreen";
import { FlowsScreen } from "../FlowsScreen";
import { BrandVoiceScreen, type VoiceScenario } from "../BrandVoiceScreen";
import { CustomersScreen } from "../CustomersScreen";
import { BillingScreen } from "../BillingScreen";
import { SettingsScreen } from "../SettingsScreen";
import { SetupScreen } from "../SetupScreen";

type ScreenId = "setup" | "home" | "approvals" | "conversations" | "orders" | "offers" | "flows" | "voice" | "customers" | "billing" | "settings";
const NAV: { id: ScreenId; label: string }[] = [
  { id: "home", label: "Home" }, { id: "approvals", label: "Approvals" }, { id: "conversations", label: "Conversations" },
  { id: "orders", label: "Orders won" }, { id: "offers", label: "Offers" }, { id: "flows", label: "Flows" },
  { id: "voice", label: "Brand voice" }, { id: "customers", label: "Customers" }, { id: "billing", label: "Billing" },
  { id: "settings", label: "Settings" }, { id: "setup", label: "Setup (first run)" },
];

const wait = (ms = 700) => new Promise<void>((r) => setTimeout(r, ms));

function sampleConversation(v: BrandVoice, scenario: VoiceScenario): Message[] {
  const name = v.useFirstNames ? "Priya" : "there";
  const at = (m: number) => new Date(MOCK_NOW.getTime() - m * 60000).toISOString();
  const tone = v.preset === "playful" ? "!" : ".";
  const emoji = v.emoji === "sometimes" ? " 🙂" : "";
  const extra = v.length === "medium" ? " Every bundle is gluten-free, and returns are free within 30 days." : "";
  if (scenario === "reorder") return [
    { id: "p1", direction: "out", author: "ai", at: at(10), state: "delivered", body: `Hi ${name}, it's ${v.senderName}. Your oats usually last about a month. Want your usual${tone === "!" ? "?!" : "?"}${emoji}${extra}` },
    { id: "p2", direction: "in", author: "shopper", at: at(8), body: "Yes please" },
    { id: "p3", direction: "out", author: "ai", at: at(7), state: "delivered", body: `Here's your link, ready to go${tone}` },
  ];
  if (scenario === "question") return [
    { id: "p1", direction: "in", author: "shopper", at: at(10), body: "Is the cinnamon one sweet?" },
    { id: "p2", direction: "out", author: "ai", at: at(9), state: "delivered", body: `Lightly${tone} It has a little coconut sugar, nothing artificial.${emoji}${extra}` },
  ];
  return [
    { id: "p1", direction: "out", author: "ai", at: at(10), state: "delivered", body: `Hi ${name}, it's ${v.senderName}. Your cart is still saved. Any questions before you check out${tone === "!" ? "?!" : "?"}${emoji}${extra}` },
    { id: "p2", direction: "in", author: "shopper", at: at(8), body: "How long does shipping take?" },
    { id: "p3", direction: "out", author: "ai", at: at(7), state: "delivered", body: `Orders ship in 1 to 2 business days${tone} Here's your cart, just as you left it.` },
  ];
}

function App() {
  const [screen, setScreen] = useState<ScreenId>(() => (location.hash.slice(1) as ScreenId) || "home");
  const [loading, setLoading] = useState(false);
  const [empty, setEmpty] = useState(false);
  const [shop, setShop] = useState<Shop>(mockShop);
  const [pending, setPending] = useState(mockPendingMessages);
  const [offers, setOffers] = useState<Offer[]>(mockOffers);
  const [convs, setConvs] = useState(mockConversations);
  const [threads, setThreads] = useState(mockThreads);
  const [selectedConv, setSelectedConv] = useState<string | null>("c2");
  const [highlight, setHighlight] = useState<string | undefined>();
  const [flows, setFlows] = useState<FlowSettings>(mockFlows);
  const [voice, setVoice] = useState<BrandVoice>(mockVoice);
  const [settings, setSettings] = useState<Settings>(mockSettings);

  useEffect(() => {
    const onHash = () => setScreen((location.hash.slice(1) as ScreenId) || "home");
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);
  const go = useCallback((id: ScreenId) => { setScreen(id); location.hash = id; window.scrollTo(0, 0); }, []);
  const navigate = useCallback((path: string) => {
    const p = path.split(/[?#]/)[0].replace("/", "") || "home";
    const map: Record<string, ScreenId> = { "": "home", approvals: "approvals", conversations: "conversations", orders: "orders", offers: "offers", flows: "flows", voice: "voice", customers: "customers", billing: "billing", settings: "settings" };
    go(map[p] ?? "home");
  }, [go]);

  const base = {
    shop, onNavigate: navigate,
    onPause: async (paused: boolean) => { await wait(); setShop((s) => ({ ...s, status: paused ? "paused" : "active" })); setSettings((s) => ({ ...s, paused })); },
    onUpdateCard: async () => { await wait(); setShop((s) => ({ ...s, billingStatus: "ok" })); },
  };
  const approve = async (id: string) => { await wait(); setPending((p) => p.filter((x) => x.id !== id)); setShop((s) => ({ ...s, pilotApprovalRemaining: Math.max(0, s.pilotApprovalRemaining - 1) })); };
  const saveOffer = async (o: Offer) => { await wait(); setOffers((list) => (o.id ? list.map((x) => (x.id === o.id ? o : x)) : [...list, { ...o, id: `o${list.length + 1}` }])); };
  const pendingOffers = offers.filter((o) => o.status === "pending");
  const e = empty;

  const content = useMemo(() => {
    const shopForHome = { ...shop };
    switch (screen) {
      case "setup":
        return <SetupScreen {...base} shop={{ ...shop, setupComplete: false, status: "onboarding", pilotApprovalRemaining: 0 }} state={mockSetup} loading={loading} onFinishSetup={async () => { await wait(1000); go("home"); }} />;
      case "home":
        return <HomeScreen {...base} shop={shopForHome} now={MOCK_NOW} loading={loading}
          data={e ? { ...mockHome, addedThisMonthCents: 0, pacing: null, daily: mockHome.daily.map((d) => ({ ...d, cents: 0 })), pendingApprovals: 0, needsPerson: 0, recentConversations: [], yesterday: { cents: 0, orders: 0 } } : { ...mockHome, pendingApprovals: pending.length }}
          pendingPreview={e ? [] : pending} onApprove={approve} onOpenConversation={(id) => { setSelectedConv(id); go("conversations"); }} />;
      case "approvals":
        return <ApprovalsScreen {...base} loading={loading} messages={e ? [] : pending} offers={e ? [] : pendingOffers} products={mockProducts}
          onApprove={approve} onEditApprove={async (id) => approve(id)} onSkip={async (id) => { await wait(); setPending((p) => p.filter((x) => x.id !== id)); }}
          onApproveOffer={async (id) => { await wait(); setOffers((l) => l.map((o) => (o.id === id ? { ...o, status: "approved" } : o))); }}
          onRejectOffer={async (id) => { await wait(); setOffers((l) => l.map((o) => (o.id === id ? { ...o, status: "rejected" } : o))); }}
          onSaveOffer={saveOffer} />;
      case "conversations":
        return <ConversationsScreen {...base} now={MOCK_NOW} loading={loading} conversations={e ? [] : convs} selectedId={e ? null : selectedConv}
          messages={selectedConv ? threads[selectedConv] ?? [] : []} profile={mockCustomers.find((c) => c.id === selectedConv) ?? null}
          staff={settings.staff} highlightMessageId={highlight}
          onSelect={(id) => { setSelectedConv(id); setHighlight(undefined); }}
          onTakeOver={async (id) => { await wait(); setConvs((l) => l.map((c) => (c.id === id ? { ...c, status: "human" } : c))); }}
          onHandBack={async (id) => { await wait(); setConvs((l) => l.map((c) => (c.id === id ? { ...c, status: "active" } : c))); }}
          onSendReply={async (id, text) => { await wait(); setThreads((t) => ({ ...t, [id]: [...(t[id] ?? []), { id: `r${Date.now()}`, direction: "out", author: { staff: settings.staff[0] ?? "Team" }, body: text, at: MOCK_NOW.toISOString(), state: "sent" }] })); }} />;
      case "orders":
        return <OrdersWonScreen {...base} now={MOCK_NOW} loading={loading} orders={e ? [] : mockWonOrders} onOpenMessage={(cid, mid) => { setSelectedConv(cid); setHighlight(mid); go("conversations"); }} />;
      case "offers":
        return <OffersScreen {...base} loading={loading} offers={e ? [] : offers} products={mockProducts} onSaveOffer={saveOffer} />;
      case "flows":
        return <FlowsScreen {...base} loading={loading} flows={flows} onSaveFlows={async (f) => { await wait(); setFlows(f); }} />;
      case "voice":
        return <BrandVoiceScreen {...base} loading={loading} voice={voice} sources={e ? [] : mockSources}
          onSaveVoice={async (v) => { await wait(); setVoice(v); }} onPreviewVoice={async (v, s) => { await wait(400); return sampleConversation(v, s); }} onRescan={async () => { await wait(1500); }} />;
      case "customers":
        return <CustomersScreen {...base} now={MOCK_NOW} loading={loading} customers={e ? [] : mockCustomers} lastMessageAt={mockCustomerLastMessage} />;
      case "billing":
        return <BillingScreen {...base} loading={loading} billing={e ? { ...mockBilling, charges: [], ledger: [], card: null, feesThisMonthCents: 0, nextChargeAt: null } : mockBilling} onUpdateCard={base.onUpdateCard} onOpenOrder={() => go("orders")} />;
      case "settings":
        return <SettingsScreen {...base} loading={loading} settings={settings} onSaveSettings={async (s) => { await wait(); setSettings(s); }} onPause={base.onPause} />;
    }
  }, [screen, shop, loading, e, pending, offers, convs, threads, selectedConv, highlight, flows, voice, settings]);

  return (
    <div style={{ display: "grid", gridTemplateColumns: "220px 1fr", minHeight: "100vh" }}>
      <aside style={{ borderRight: "1px solid #e3e3e3", background: "#fff", padding: "16px 12px", position: "sticky", top: 0, height: "100vh", overflow: "auto" }}>
        <s-stack gap="base">
          <s-stack gap="small-300">
            <s-heading>Rung</s-heading>
            <s-text color="subdued">Dashboard preview · mock data</s-text>
          </s-stack>
          <s-stack gap="small-300">
            {NAV.map((n) => (
              <s-button key={n.id} variant={screen === n.id ? "secondary" : "tertiary"} inlineSize="fill" onClick={() => go(n.id)}>
                {n.id === "approvals" && pending.length ? `${n.label} (${pending.length})` : n.id === "conversations" ? `${n.label} (${convs.filter((c) => c.status === "needs_person").length})` : n.label}
              </s-button>
            ))}
          </s-stack>
          <s-divider />
          <s-stack gap="small">
            <s-text type="strong">Preview states</s-text>
            <s-checkbox label="Loading" checked={loading} onChange={(ev) => setLoading((ev.currentTarget as unknown as { checked: boolean }).checked)} />
            <s-checkbox label="Empty data" checked={empty} onChange={(ev) => setEmpty((ev.currentTarget as unknown as { checked: boolean }).checked)} />
            <s-checkbox label="Paused banner" checked={shop.status === "paused"} onChange={(ev) => setShop((s) => ({ ...s, status: (ev.currentTarget as unknown as { checked: boolean }).checked ? "paused" : "active" }))} />
            <s-checkbox label="Payment failed banner" checked={shop.billingStatus === "past_due"} onChange={(ev) => setShop((s) => ({ ...s, billingStatus: (ev.currentTarget as unknown as { checked: boolean }).checked ? "past_due" : "ok" }))} />
            <s-checkbox label="Pilot approvals banner" checked={shop.pilotApprovalRemaining > 0} onChange={(ev) => setShop((s) => ({ ...s, pilotApprovalRemaining: (ev.currentTarget as unknown as { checked: boolean }).checked ? 6 : 0 }))} />
            <s-checkbox label="Monthly target set" checked={shop.monthlyTargetCents != null} onChange={(ev) => setShop((s) => ({ ...s, monthlyTargetCents: (ev.currentTarget as unknown as { checked: boolean }).checked ? 1200000 : null }))} />
          </s-stack>
        </s-stack>
      </aside>
      <main style={{ minWidth: 0 }}>{content}</main>
    </div>
  );
}

createRoot(document.getElementById("root")!).render(<App />);
