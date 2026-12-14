// Shared data shapes. These match the backend contract exactly; do not change them here.

export type Cents = number; export type ISO = string;
export type FlowType = "checkout_recovery" | "vip_checkout_recovery" | "reorder" | "failed_payment" | "browse_abandonment";

export interface Shop {
  name: string; domain: string; timezone: string; currency: "USD";
  status: "onboarding" | "active" | "paused" | "disconnected";
  billingStatus: "ok" | "past_due"; setupComplete: boolean; pilotApprovalRemaining: number;
  monthlyTargetCents: Cents | null;
}
export interface HomeData {
  addedThisMonthCents: Cents; pacing: "ahead" | "on_pace" | "behind" | null;
  tiles: { checkoutsWon: { count: number; cents: Cents }; reorders: { count: number; cents: Cents };
           paymentsSaved: { count: number; cents: Cents }; feesThisMonthCents: Cents; freeAllowanceLeftCents: Cents };
  daily: { date: string; cents: Cents; targetPaceCents: Cents | null }[];
  pendingApprovals: number; needsPerson: number;
  recentConversations: ConversationSummary[]; yesterday: { cents: Cents; orders: number };
}
export interface ConversationSummary {
  id: string; customerName: string; phoneLast4: string;
  status: "active" | "needs_person" | "human" | "closed" | "opted_out";
  flow: FlowType | null; lastMessage: string; lastMessageAt: ISO; handoffReason?: string;
}
export interface Message {
  id: string; direction: "in" | "out"; body: string; at: ISO;
  author: "shopper" | "ai" | { staff: string };
  state?: "pending_approval" | "queued" | "sent" | "delivered" | "failed" | "blocked";
  ledToOrder?: { name: string; totalCents: Cents };
}
export interface CustomerProfile {
  id: string; name: string; phoneLast4: string; email?: string;
  consent: { status: "opted_in" | "opted_out" | "unknown"; source?: string; at?: ISO };
  orders: number; totalSpentCents: Cents; rungRevenueCents: Cents;
  products: { title: string; count: number }[]; preferences: string[]; goal?: string;
  upcoming: { flow: FlowType; at: ISO; purpose: string }[];
}
export interface PendingMessage {
  id: string; conversationId: string; customerName: string; flow: FlowType;
  draft: string; reason: "pilot_approval" | "ask_me_first_offer"; dueAt: ISO;
}
export interface Offer {
  id: string; name: string; type: "discount" | "free_shipping" | "upsell" | "cross_sell";
  percentOff?: number; amountOffCents?: Cents; freeShipping: boolean; minSubtotalCents?: Cents;
  appliesTo: { productIds: string[] } | "all"; expiryHours: number;
  mode: "auto" | "ask_me_first" | "off"; status: "approved" | "pending" | "rejected";
  proposedBy: "merchant" | "ai"; aiReason?: string; vipOnly: boolean; maxUsesPerDay?: number;
  uses: number; revenueCents: Cents;
}
export interface WonOrder {
  id: string; name: string; adminUrl: string; customerName: string; totalCents: Cents; feeCents: Cents;
  creditCents: Cents; at: ISO; flow: FlowType; via: { kind: "link" } | { kind: "code"; code: string };
  messageId: string; conversationId: string;
}
export interface FlowSettings {
  checkout_recovery: { enabled: boolean; firstTouchDelayMin: number; replyWaitHours: number; followUpEnabled: boolean };
  vip_checkout_recovery: { enabled: boolean; thresholdCents: Cents; replyWaitHours: number };
  reorder: { enabled: boolean; daysBeforeRunOut: number };
  failed_payment: { enabled: boolean };
  stats: Record<FlowType, { sent: number; orders: number; revenueCents: Cents }>;
}
export interface BrandVoice {
  preset: "warm" | "playful" | "clinical"; senderName: string; founderName: string;
  useFirstNames: boolean; emoji: "none" | "sometimes"; length: "short" | "medium";
  alwaysWords: string[]; neverWords: string[]; storeFacts: string; sourcesScanned: number; lastScanAt: ISO | null;
}
export interface Billing {
  card: { brand: string; last4: string } | null; freeAllowanceLeftCents: Cents; feesThisMonthCents: Cents;
  nextChargeAt: ISO | null;
  charges: { id: string; at: ISO; orders: number; amountCents: Cents; status: "paid" | "failed" | "pending"; receiptUrl?: string }[];
  ledger: { orderName: string; totalCents: Cents; feeCents: Cents; creditCents: Cents; at: ISO }[];
}
export interface Settings {
  sendWindowStart: string; sendWindowEnd: string; maxPerWeek: number; alertEmail: string;
  staff: string[]; paused: boolean;
}
export interface SetupState {
  importProgress: { orders: number; checkouts: number; customers: number; done: boolean };
  consentAtCheckout: boolean | null; optedInCustomers: number;
  suggestedOffers: Offer[]; voice: BrandVoice; settings: Settings;
}
