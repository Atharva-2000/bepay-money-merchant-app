# bepay Merchant App

A responsive React merchant dashboard for managing crypto payment links and transaction history.

## Setup & Run

```bash
npm install
npm run dev      # development at http://localhost:5173
npm run build    # production build
npm run preview  # preview production build
```

## Tech Stack

- **React 19 + Vite** — fast HMR, fast builds
- **TypeScript** — type safety throughout
- **Tailwind CSS v4** — utility-first, zero runtime
- **React Router v7** — declarative routing
- **React Hook Form + Zod** — performant forms with schema validation
- **date-fns** — lightweight date utilities
- **qrcode.react** — QR code generation

## Architecture

```
src/
├── api/
│   ├── client.ts       # All API functions (mock but shaped as real API contract)
│   └── mockData.ts     # Seed: 12 transactions, 7 payment links
├── types/index.ts      # Shared TypeScript interfaces
├── components/
│   ├── ui/             # Reusable: Button, Input, Select, Badge, Card, Modal, Pagination...
│   ├── layout/         # Layout, Sidebar nav, Settings
│   ├── dashboard/      # Dashboard page
│   ├── payments/       # PaymentHistory, TransactionDetail
│   └── payment-links/  # PaymentLinks list, CreatePaymentLink, PaymentLinkDetail
└── App.tsx             # Router
```

## API Contract (Mocked)

| Function | Maps to |
|---|---|
| `getDashboardSummary()` | `GET /api/dashboard/summary` |
| `getTransactions(params)` | `GET /api/transactions?status=&search=&page=&limit=` |
| `getTransactionById(id)` | `GET /api/transactions/:id` |
| `getPaymentLinks(params)` | `GET /api/payment-links?...` |
| `createPaymentLink(payload)` | `POST /api/payment-links` |
| `getPaymentLinkById(id)` | `GET /api/payment-links/:id` |
| `exportTransactionsCSV(params)` | CSV export helper |

## Features

### Dashboard
- Summary cards: Total Received, Successful, Pending, Failed/Expired
- Monthly revenue bar chart
- Recent transactions table with drill-in
- Refresh action + Create Link shortcut

### Payment History
- Searchable by transaction ID, title, customer ref, external ref
- Status filter (Pending / Confirmed / Failed / Expired)
- Quick-filter chip panel
- Pagination (10/page)
- CSV export of filtered results
- Transaction detail: all fields, copy buttons, tx hash external link

### Create Payment Link
- Form: title, amount, token, network, description, expiry, external reference
- Zod validation with per-field errors
- Live amount preview
- Success screen: URL copy, QR code toggle, navigation to detail

### Payment Link Detail
- Active / paid / expired status banners
- QR code display
- Copy URL + open in new tab
- Associated transaction section (clickable)

## Mock API & Data Persistence

The requirements explicitly list **"a clear in-memory API module"** as a valid mock strategy — that is exactly what `src/api/client.ts` implements.

All API functions are fully abstracted behind async function signatures that mirror the suggested REST contract. Pages never touch raw data directly — they only call these functions. Swapping the mock for a real backend (axios/fetch) requires editing **only `client.ts`**, zero changes to any component.

**Why in-memory over MSW/JSON Server:**
- Zero additional tooling or setup steps for the reviewer
- `npm install && npm run dev` is all that's needed — no separate server process
- The abstraction boundary is identical regardless of transport layer

**Known behaviour:** Data created during a session (e.g. a new payment link) resets on page refresh. This is intentional and expected for an in-memory mock. The seed data in `mockData.ts` always provides a realistic starting state.

**For production:** Replace each function in `client.ts` with a real HTTP call. The function signatures, parameter shapes, and return types stay exactly the same.

## Assumptions & Trade-offs

**Skipped (not in requirements):**
- Authentication shell
- Real-time websocket updates (manual refresh instead)
- Loyalty program / marketing banners (Figma-only, not in spec)

**Simplified:**
- Sandbox mode is a visual indicator only
- Withdraw button redirects to Create Payment Link

**Monetary handling:** Amounts stored as strings; `parseFloat` used only for display aggregation to avoid JS floating-point issues.

## What's Next for Production

1. MSW for proper HTTP mock interception + test isolation
2. React Query for caching, background refetch, optimistic updates
3. JWT authentication with protected routes
4. Component + integration tests (Vitest + Testing Library)
5. Date-range filter on Payment History
6. Toast notification system
7. Deployed preview (Vercel/Netlify)