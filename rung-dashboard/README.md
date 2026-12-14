# Rung merchant dashboard (UI)

Screens for Rung's embedded Shopify admin app, built with Polaris web components, React 19 and TypeScript.
Every screen is a pure component: it takes typed data and callbacks, fetches nothing, and keeps only small UI state (selected tab, open modal, unsaved form edits).

- `types.ts`: the backend contract types, unchanged apart from `export`.
- `mocks.ts`: fictional store (Kettle & Oat) and people for every screen.
- `format.ts`: money (cents → `$1,234.50`), dates in `shop.timezone`, labels.
- `components/`: shared pieces (banner stack, stat tile, chart, thread, profile panel, offer editor, empty state, skeletons).
- `preview.html`: every screen with the mocks in one file. Open it in a browser (it loads Polaris from cdn.shopify.com).

```bash
npm install
npm run typecheck
npm run build:preview   # rebuilds preview.html from preview/main.tsx
```

## Wiring it up

- Load App Bridge and Polaris in the app's HTML (`app-bridge.js` with your `shopify-api-key` meta tag, then `polaris.js`).
- Render `<AppNav pendingApprovals needsPerson />` once at the app root.
- Render `<SetupScreen>` instead of `<HomeScreen>` while `shop.setupComplete === false`.
- Every callback may return a Promise. Buttons show a loading state and stay disabled until it settles.
- Each screen shows the global banners itself (paused, payment failed, pilot approvals) from `shop`.

## Props every screen takes (`ScreenBaseProps`)

| Prop | Type | Notes |
| --- | --- | --- |
| `shop` | `Shop` | Drives the banners, time zone and target. |
| `onPause?` | `(paused: boolean) => void \| Promise<void>` | Banner **Resume** calls `onPause(false)`. |
| `onUpdateCard?` | `() => void \| Promise<void>` | Banner **Update card**. |
| `onNavigate?` | `(path: string) => void` | Cross-screen links, e.g. `/approvals`, `/conversations?filter=needs_person`. |

## Screen props

| Screen | Data props | Callbacks |
| --- | --- | --- |
| `SetupScreen` | `state: SetupState \| null`, `loading?`, `checkoutSettingsUrl?` | `onFinishSetup(state)` |
| `HomeScreen` | `data: HomeData \| null`, `pendingPreview: PendingMessage[]` (first 3 shown), `loading?`, `now?` | `onApprove(id)`, `onOpenConversation?(id)` |
| `ApprovalsScreen` | `messages: PendingMessage[]`, `offers: Offer[]` (AI-proposed, pending), `products`, `loading?`, `initialTab?` | `onApprove(id)`, `onEditApprove(id, text)`, `onSkip(id)`, `onApproveOffer(id)`, `onRejectOffer(id)`, `onSaveOffer(offer)` |
| `ConversationsScreen` | `conversations`, `selectedId`, `messages` (selected thread), `profile` (selected customer), `staff: string[]`, `loading?`, `threadLoading?`, `initialFilter?`, `highlightMessageId?`, `now?` | `onSelect(id)`, `onTakeOver(id)`, `onHandBack(id)`, `onSendReply(id, text)` |
| `OrdersWonScreen` | `orders: WonOrder[]`, `loading?`, `range?` (`"7d" \| "30d" \| "month" \| "all"`), `now?` | `onOpenMessage(conversationId, messageId)`, `onRangeChange?(range)` |
| `OffersScreen` | `offers: Offer[]`, `products: { id, title }[]`, `loading?` | `onSaveOffer(offer)` (new offers have `id: ""`) |
| `FlowsScreen` | `flows: FlowSettings \| null`, `loading?` | `onSaveFlows(settings)` |
| `BrandVoiceScreen` | `voice: BrandVoice \| null`, `sources: string[]` (page paths), `loading?` | `onSaveVoice(voice)`, `onPreviewVoice(voice, scenario) => Promise<Message[]>`, `onRescan()` |
| `CustomersScreen` | `customers: CustomerProfile[]`, `lastMessageAt: Record<customerId, ISO>`, `loading?`, `now?` | none (row opens the profile panel) |
| `BillingScreen` | `billing: Billing \| null`, `loading?` | `onUpdateCard()`, `onOpenOrder?(orderName)` |
| `SettingsScreen` | `settings: Settings \| null`, `loading?`, `messagingPolicyUrl?` | `onSaveSettings(settings)`, `onPause(paused)` (after a confirm modal) |

`BrandVoiceScreen` calls `onPreviewVoice` 500 ms after the last change and ignores stale results.
`OfferEditor` has a mocked product picker (`products` prop); swap in Shopify's resource picker when wiring.

## Notes for the backend

- `ConversationsScreen` has no data shape for the customer behind a conversation beyond `profile`; pass the selected customer's `CustomerProfile`.
- `CustomersScreen` needs each customer's last message time, which `CustomerProfile` doesn't carry, so it takes `lastMessageAt` separately.
- Status badges map `ConversationSummary.status`: `needs_person` → "Needs a person", `human` → "Team replying", `opted_out` → "Opted out".
- Copy avoids compliance certifications, invented stats and uplift claims.
