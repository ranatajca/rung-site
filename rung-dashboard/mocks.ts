// Mock data for every screen. Fictional store and people only.
import type {
  Billing, BrandVoice, ConversationSummary, CustomerProfile, FlowSettings, HomeData, Message, Offer,
  PendingMessage, Settings, SetupState, Shop, WonOrder,
} from "./types";

/** Fixed "now" so the preview looks the same every day. */
export const MOCK_NOW = new Date("2026-12-14T17:30:00Z");
const ago = (minutes: number) => new Date(MOCK_NOW.getTime() - minutes * 60000).toISOString();
const ahead = (minutes: number) => new Date(MOCK_NOW.getTime() + minutes * 60000).toISOString();
const daysAgo = (d: number) => ago(d * 1440);

export const mockShop: Shop = {
  name: "Kettle & Oat",
  domain: "kettle-and-oat.myshopify.com",
  timezone: "America/Chicago",
  currency: "USD",
  status: "active",
  billingStatus: "ok",
  setupComplete: true,
  pilotApprovalRemaining: 6,
  monthlyTargetCents: 1200000,
};

export const mockConversations: ConversationSummary[] = [
  { id: "c1", customerName: "Priya Shah", phoneLast4: "4471", status: "active", flow: "checkout_recovery", lastMessage: "Perfect, ordering now", lastMessageAt: ago(12) },
  { id: "c2", customerName: "Dana Kim", phoneLast4: "0932", status: "needs_person", flow: "reorder", lastMessage: "Is this okay to take while pregnant?", lastMessageAt: ago(34), handoffReason: "Health question" },
  { id: "c3", customerName: "Marcus Lee", phoneLast4: "2210", status: "human", flow: "vip_checkout_recovery", lastMessage: "Thanks Jess, that helps.", lastMessageAt: ago(71) },
  { id: "c4", customerName: "Sofia Alvarez", phoneLast4: "7788", status: "active", flow: "failed_payment", lastMessage: "Here's a secure link to update your card.", lastMessageAt: ago(140) },
  { id: "c5", customerName: "Ben Carter", phoneLast4: "5150", status: "closed", flow: "reorder", lastMessage: "Got it, thanks!", lastMessageAt: ago(400) },
  { id: "c6", customerName: "Hannah Brooks", phoneLast4: "3304", status: "opted_out", flow: "checkout_recovery", lastMessage: "stop texting me", lastMessageAt: daysAgo(2) },
  { id: "c7", customerName: "Omar Haddad", phoneLast4: "6619", status: "needs_person", flow: null, lastMessage: "My order arrived damaged, I want a refund.", lastMessageAt: ago(55), handoffReason: "Refund request" },
  { id: "c8", customerName: "Grace Liu", phoneLast4: "8842", status: "closed", flow: "checkout_recovery", lastMessage: "Done, thank you!", lastMessageAt: daysAgo(3) },
];

const days = 30;
export const mockHome: HomeData = {
  addedThisMonthCents: 742350,
  pacing: "on_pace",
  tiles: {
    checkoutsWon: { count: 41, cents: 388400 },
    reorders: { count: 37, cents: 271950 },
    paymentsSaved: { count: 9, cents: 82000 },
    feesThisMonthCents: 247450,
    freeAllowanceLeftCents: 2550,
  },
  daily: Array.from({ length: days }, (_, i) => {
    const d = new Date(MOCK_NOW.getTime() - (days - 1 - i) * 86400000);
    const wobble = [0.6, 1.1, 0.8, 1.4, 0.9, 1.2, 0.7][i % 7];
    return { date: d.toISOString().slice(0, 10), cents: Math.round((12000 + i * 650) * wobble), targetPaceCents: 40000 };
  }),
  pendingApprovals: 4,
  needsPerson: 2,
  recentConversations: mockConversations.slice(0, 5),
  yesterday: { cents: 41250, orders: 6 },
};

export const mockPendingMessages: PendingMessage[] = [
  { id: "pm1", conversationId: "c9", customerName: "Ella Novak", flow: "checkout_recovery", draft: "Hi Ella, it's Sam from Kettle & Oat. Your oat bundle is still in your cart. Any questions before you check out?", reason: "pilot_approval", dueAt: ahead(18) },
  { id: "pm2", conversationId: "c10", customerName: "Jordan Reyes", flow: "vip_checkout_recovery", draft: "Jordan, it's Maya. I started Kettle & Oat. I saw the family pack in your cart. Happy to answer anything.", reason: "pilot_approval", dueAt: ahead(42) },
  { id: "pm3", conversationId: "c11", customerName: "Ava Patel", flow: "reorder", draft: "Hi Ava, your oats usually last about a month. Want your usual? There's 10% off reorders this week.", reason: "ask_me_first_offer", dueAt: ahead(95) },
  { id: "pm4", conversationId: "c12", customerName: "Leo Martin", flow: "failed_payment", draft: "Hi Leo, the payment for your last order didn't go through. Here's a secure link to update it.", reason: "pilot_approval", dueAt: ahead(130) },
];

export const mockOffers: Offer[] = [
  { id: "o1", name: "Free shipping over $50", type: "free_shipping", freeShipping: true, minSubtotalCents: 5000, appliesTo: "all", expiryHours: 48, mode: "auto", status: "approved", proposedBy: "merchant", vipOnly: false, uses: 58, revenueCents: 412300 },
  { id: "o2", name: "10% off a reorder", type: "discount", percentOff: 10, freeShipping: false, appliesTo: "all", expiryHours: 72, mode: "ask_me_first", status: "approved", proposedBy: "merchant", vipOnly: false, maxUsesPerDay: 40, uses: 31, revenueCents: 198400 },
  { id: "o3", name: "15% off the 3-month supply", type: "upsell", percentOff: 15, freeShipping: false, appliesTo: { productIds: ["p3"] }, expiryHours: 48, mode: "auto", status: "approved", proposedBy: "ai", aiReason: "Shoppers who reorder twice often move up to the bigger bag.", vipOnly: false, uses: 12, revenueCents: 143900 },
  { id: "o4", name: "Add a mug for $8", type: "cross_sell", amountOffCents: 400, freeShipping: false, appliesTo: { productIds: ["p5"] }, expiryHours: 24, mode: "off", status: "approved", proposedBy: "merchant", vipOnly: false, uses: 0, revenueCents: 0 },
  { id: "o5", name: "$10 off VIP carts", type: "discount", amountOffCents: 1000, freeShipping: false, minSubtotalCents: 15000, appliesTo: "all", expiryHours: 24, mode: "ask_me_first", status: "pending", proposedBy: "ai", aiReason: "Three VIP carts over $150 stalled this week after asking about price.", vipOnly: true, maxUsesPerDay: 5, uses: 0, revenueCents: 0 },
  { id: "o6", name: "Free sample with first order", type: "cross_sell", freeShipping: false, appliesTo: { productIds: ["p4"] }, expiryHours: 48, mode: "off", status: "pending", proposedBy: "ai", aiReason: "First-time shoppers ask which flavour to try before buying.", vipOnly: false, uses: 0, revenueCents: 0 },
];

export const mockProducts = [
  { id: "p1", title: "Original oat bundle" },
  { id: "p2", title: "Cinnamon oat bundle" },
  { id: "p3", title: "3-month supply" },
  { id: "p4", title: "Flavour sampler" },
  { id: "p5", title: "Kettle & Oat mug" },
];

export const mockThreads: Record<string, Message[]> = {
  c1: [
    { id: "m1", direction: "out", author: "ai", body: "Hi Priya, it's Sam from Kettle & Oat. Your cinnamon bundle is still in your cart. Any questions before you check out?", at: ago(40), state: "delivered" },
    { id: "m2", direction: "in", author: "shopper", body: "How long does shipping take?", at: ago(30) },
    { id: "m3", direction: "out", author: "ai", body: "Orders ship in 1 to 2 business days. Here's your cart, saved just as you left it: k-oat.co/r/7Hq2", at: ago(29), state: "delivered", ledToOrder: { name: "#1182", totalCents: 5800 } },
    { id: "m4", direction: "in", author: "shopper", body: "Perfect, ordering now", at: ago(12) },
  ],
  c2: [
    { id: "m5", direction: "out", author: "ai", body: "Hi Dana, your oats usually last about a month. Want your usual?", at: ago(80), state: "delivered" },
    { id: "m6", direction: "in", author: "shopper", body: "Is this okay to take while pregnant?", at: ago(34) },
    { id: "m7", direction: "out", author: "ai", body: "Good question. I'm passing this to our team so a person can help you.", at: ago(33), state: "sent" },
  ],
  c3: [
    { id: "m8", direction: "out", author: "ai", body: "Marcus, it's Maya. I started Kettle & Oat. I saw the family pack in your cart. Happy to answer anything.", at: ago(200), state: "delivered" },
    { id: "m9", direction: "in", author: "shopper", body: "Can I split it into two deliveries?", at: ago(120) },
    { id: "m10", direction: "out", author: { staff: "Jess" }, body: "Hi Marcus, Jess here. Yes, I can set that up for you. Reply with the second address.", at: ago(90), state: "delivered" },
    { id: "m11", direction: "in", author: "shopper", body: "Thanks Jess, that helps.", at: ago(71) },
  ],
  c4: [
    { id: "m12", direction: "out", author: "ai", body: "Hi Sofia, the payment for your last order didn't go through. Here's a secure link to update your card.", at: ago(140), state: "failed" },
  ],
  c6: [
    { id: "m13", direction: "out", author: "ai", body: "Hi Hannah, your sampler is still waiting in your cart.", at: daysAgo(2), state: "delivered" },
    { id: "m14", direction: "in", author: "shopper", body: "stop texting me", at: daysAgo(2) },
    { id: "m15", direction: "out", author: "ai", body: "You're unsubscribed from Kettle & Oat texts. You won't get any more messages.", at: daysAgo(2), state: "delivered" },
  ],
  c7: [
    { id: "m16", direction: "in", author: "shopper", body: "My order arrived damaged, I want a refund.", at: ago(55) },
    { id: "m17", direction: "out", author: "ai", body: "I'm sorry about that. I'm passing this to our team now so a person can sort it out.", at: ago(54), state: "delivered" },
  ],
};

export const mockCustomers: CustomerProfile[] = [
  { id: "c1", name: "Priya Shah", phoneLast4: "4471", email: "priya@example.com", consent: { status: "opted_in", source: "Checkout checkbox", at: daysAgo(64) }, orders: 4, totalSpentCents: 23600, rungRevenueCents: 11400, products: [{ title: "Cinnamon oat bundle", count: 3 }, { title: "Kettle & Oat mug", count: 1 }], preferences: ["Prefers cinnamon", "Texts in the evening"], goal: "High-fibre breakfast", upcoming: [{ flow: "reorder", at: ahead(60 * 24 * 21), purpose: "Reorder reminder before she runs out" }] },
  { id: "c2", name: "Dana Kim", phoneLast4: "0932", consent: { status: "opted_in", source: "Checkout checkbox", at: daysAgo(120) }, orders: 6, totalSpentCents: 41200, rungRevenueCents: 15800, products: [{ title: "Original oat bundle", count: 6 }], preferences: ["Asks about ingredients"], upcoming: [] },
  { id: "c3", name: "Marcus Lee", phoneLast4: "2210", email: "marcus@example.com", consent: { status: "opted_in", source: "Footer signup form", at: daysAgo(30) }, orders: 1, totalSpentCents: 16400, rungRevenueCents: 16400, products: [{ title: "3-month supply", count: 1 }], preferences: ["Two delivery addresses"], upcoming: [] },
  { id: "c4", name: "Sofia Alvarez", phoneLast4: "7788", consent: { status: "opted_in", source: "Checkout checkbox", at: daysAgo(200) }, orders: 9, totalSpentCents: 52200, rungRevenueCents: 8200, products: [{ title: "Original oat bundle", count: 9 }], preferences: [], upcoming: [{ flow: "failed_payment", at: ahead(60 * 20), purpose: "Second reminder to update card" }] },
  { id: "c5", name: "Ben Carter", phoneLast4: "5150", consent: { status: "unknown" }, orders: 2, totalSpentCents: 11600, rungRevenueCents: 0, products: [{ title: "Flavour sampler", count: 2 }], preferences: [], upcoming: [] },
  { id: "c6", name: "Hannah Brooks", phoneLast4: "3304", consent: { status: "opted_out", source: "Replied STOP", at: daysAgo(2) }, orders: 0, totalSpentCents: 0, rungRevenueCents: 0, products: [], preferences: [], upcoming: [] },
  { id: "c7", name: "Omar Haddad", phoneLast4: "6619", consent: { status: "opted_in", source: "Checkout checkbox", at: daysAgo(15) }, orders: 1, totalSpentCents: 5800, rungRevenueCents: 0, products: [{ title: "Original oat bundle", count: 1 }], preferences: [], upcoming: [] },
  { id: "c8", name: "Grace Liu", phoneLast4: "8842", consent: { status: "opted_in", source: "Checkout checkbox", at: daysAgo(10) }, orders: 2, totalSpentCents: 10400, rungRevenueCents: 5200, products: [{ title: "Cinnamon oat bundle", count: 2 }], preferences: ["Likes free shipping"], upcoming: [] },
];
/** Last message per customer, for the Customers table. */
export const mockCustomerLastMessage: Record<string, string> = Object.fromEntries(mockConversations.map((c) => [c.id, c.lastMessageAt]));

export const mockWonOrders: WonOrder[] = [
  { id: "w1", name: "#1182", adminUrl: "https://admin.shopify.com/store/kettle-and-oat/orders/1182", customerName: "Priya Shah", totalCents: 5800, feeCents: 1933, creditCents: 0, at: ago(10), flow: "checkout_recovery", via: { kind: "link" }, messageId: "m3", conversationId: "c1" },
  { id: "w2", name: "#1181", adminUrl: "https://admin.shopify.com/store/kettle-and-oat/orders/1181", customerName: "Marcus Lee", totalCents: 16400, feeCents: 5467, creditCents: 0, at: ago(60), flow: "vip_checkout_recovery", via: { kind: "link" }, messageId: "m10", conversationId: "c3" },
  { id: "w3", name: "#1177", adminUrl: "https://admin.shopify.com/store/kettle-and-oat/orders/1177", customerName: "Grace Liu", totalCents: 5200, feeCents: 1733, creditCents: 0, at: daysAgo(3), flow: "checkout_recovery", via: { kind: "code", code: "SAVE-AB12" }, messageId: "m20", conversationId: "c8" },
  { id: "w4", name: "#1169", adminUrl: "https://admin.shopify.com/store/kettle-and-oat/orders/1169", customerName: "Dana Kim", totalCents: 5220, feeCents: 1740, creditCents: 1740, at: daysAgo(6), flow: "reorder", via: { kind: "code", code: "RESTOCK10" }, messageId: "m5", conversationId: "c2" },
  { id: "w5", name: "#1160", adminUrl: "https://admin.shopify.com/store/kettle-and-oat/orders/1160", customerName: "Sofia Alvarez", totalCents: 8200, feeCents: 2733, creditCents: 0, at: daysAgo(9), flow: "failed_payment", via: { kind: "link" }, messageId: "m12", conversationId: "c4" },
];

export const mockFlows: FlowSettings = {
  checkout_recovery: { enabled: true, firstTouchDelayMin: 30, replyWaitHours: 24, followUpEnabled: true },
  vip_checkout_recovery: { enabled: true, thresholdCents: 15000, replyWaitHours: 12 },
  reorder: { enabled: true, daysBeforeRunOut: 5 },
  failed_payment: { enabled: true },
  stats: {
    checkout_recovery: { sent: 412, orders: 41, revenueCents: 388400 },
    vip_checkout_recovery: { sent: 38, orders: 7, revenueCents: 121800 },
    reorder: { sent: 286, orders: 37, revenueCents: 271950 },
    failed_payment: { sent: 24, orders: 9, revenueCents: 82000 },
    browse_abandonment: { sent: 0, orders: 0, revenueCents: 0 },
  },
};

export const mockVoice: BrandVoice = {
  preset: "warm",
  senderName: "Sam from Kettle & Oat",
  founderName: "Maya",
  useFirstNames: true,
  emoji: "none",
  length: "short",
  alwaysWords: ["oats", "slow mornings"],
  neverWords: ["cheap", "hurry"],
  storeFacts: "Orders ship in 1 to 2 business days.\nFree returns within 30 days.\nEvery bundle is gluten-free.",
  sourcesScanned: 48,
  lastScanAt: daysAgo(4),
};
export const mockSources = [
  "/", "/pages/about", "/pages/shipping", "/policies/refund-policy", "/products/original-oat-bundle",
  "/products/cinnamon-oat-bundle", "/products/3-month-supply", "/pages/faq",
];

export const mockBilling: Billing = {
  card: { brand: "Visa", last4: "4242" },
  freeAllowanceLeftCents: 2550,
  feesThisMonthCents: 247450,
  nextChargeAt: ahead(60 * 24 * 3),
  charges: [
    { id: "ch3", at: daysAgo(7), orders: 22, amountCents: 61200, status: "paid", receiptUrl: "#receipt-ch3" },
    { id: "ch2", at: daysAgo(14), orders: 19, amountCents: 52800, status: "failed" },
    { id: "ch2b", at: daysAgo(13), orders: 19, amountCents: 52800, status: "paid", receiptUrl: "#receipt-ch2b" },
    { id: "ch1", at: daysAgo(21), orders: 15, amountCents: 40100, status: "paid", receiptUrl: "#receipt-ch1" },
    { id: "ch4", at: ahead(60 * 24 * 3), orders: 11, amountCents: 31400, status: "pending" },
  ],
  ledger: mockWonOrders.map((o) => ({ orderName: o.name, totalCents: o.totalCents, feeCents: o.feeCents, creditCents: o.creditCents, at: o.at })),
};

export const mockSettings: Settings = {
  sendWindowStart: "09:00",
  sendWindowEnd: "20:00",
  maxPerWeek: 3,
  alertEmail: "team@kettle-and-oat.example",
  staff: ["Jess", "Tom"],
  paused: false,
};

export const mockSetup: SetupState = {
  importProgress: { orders: 1240, checkouts: 312, customers: 1890, done: false },
  consentAtCheckout: true,
  optedInCustomers: 1104,
  suggestedOffers: [
    { id: "s1", name: "Free shipping", type: "free_shipping", freeShipping: true, minSubtotalCents: 5000, appliesTo: "all", expiryHours: 48, mode: "auto", status: "pending", proposedBy: "ai", vipOnly: false, uses: 0, revenueCents: 0 },
    { id: "s2", name: "10% welcome", type: "discount", percentOff: 10, freeShipping: false, appliesTo: "all", expiryHours: 48, mode: "ask_me_first", status: "pending", proposedBy: "ai", vipOnly: false, uses: 0, revenueCents: 0 },
    { id: "s3", name: "15% off a bigger supply", type: "upsell", percentOff: 15, freeShipping: false, appliesTo: { productIds: ["p3"] }, expiryHours: 48, mode: "off", status: "pending", proposedBy: "ai", vipOnly: false, uses: 0, revenueCents: 0 },
  ],
  voice: mockVoice,
  settings: mockSettings,
};
