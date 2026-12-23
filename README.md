# Mango-Market-Advanced

Full-stack **Indian Mango Marketplace, All-India Mandi Rate Dashboard, Crop Care & AI Studio** built with **Next.js 15 (App Router)**, **React 19**, **TypeScript**, and **Tailwind CSS**.

---

## Key Features

### 1. Marketplace & Express Ordering
- Quick-commerce home page (`/`) with location/PIN selector, instant search, **Shop by Variety** photo rail (12 photorealistic varieties), and filterable product cards (`Organic`, `GI Tagged`, `Export A+`, `Under ₹200/kg`).
- Full catalogue (`/marketplace`), lot detail pages (`/listings/[id]`), side-by-side price comparison (`/compare`), verified grower directory (`/sellers`, `/sellers/[id]`), wishlist (`/wishlist`), cart (`/cart`), and wholesale bulk quotes (`/wholesale`).
- Multi-role dashboards for **Buyer** (`/dashboard/buyer`), **Farmer** (`/dashboard/farmer`), **Seller** (`/dashboard/seller`), and **Admin** (`/dashboard/admin`).

### 2. Separate Home Mandi Rate Dashboard & All-India Prices
- Dedicated standalone **Mango Mandi Rate Dashboard** right on the home page (`/`), plus full board at `/market-prices`.
- **11 Kolar District (Karnataka) mandis listed first** with exact names & taluks:
  `Srinivaspur APMC Main Market`, `Kolar APMC Main Yard`, `Mulbagal APMC Sub-Yard`, `Malur APMC Market Yard`, `Bangarapet APMC Market Yard`, `KGF (Kolar Gold Fields) Sub-Market`, `Hogalagere Mango Hub`, `Rayalpad Sub-Yard`, `Ronur Sub-Market`, `Gownipalli Market Yard`, and `Vemgal Sub-Market`.
- Coverage across **31 Indian states & UTs** (76 rate entries) with region tabs, interactive state cards, status pills (`Peak Season`, `Open`, `Moderate`, `Low Arrivals`, `Off-Season`), rising/falling trends, daily arrival tonnage, and demand levels.
- **Export / Import status** across all India (`Export Hub`, `Export & Import`, `Import Hub`, `Domestic`) with APEDA packhouse tags, export destinations, and import sources.
- **CSV Export & CSV Import** with column validation, plus a `₹/kg` ↔ `₹/quintal` unit switch, Min/Modal/Max Recharts comparison chart, price alerts watchlist, and humidity/fungal outbreak risk checker.

> **Data provenance note:** Mandi prices, arrival volumes, and export/import routes are clearly labeled illustrative sample records formatted after AGMARKNET, e-NAM, and APEDA schemas — not live government telemetry.

### 3. Complete Mango Varieties Guide (`/varieties`)
- Structured reference transcribed from the included PDF (`/assets/aistudio/man013_84a90519.pdf`), with direct PDF download/view button:
  - **17 Indian Commercial varieties** (aliases, states, purpose, keeping quality, key notes)
  - **6 Hybrid varieties** (`Malika`, `Amrapali`, `Ratna`, `Sindhu`, `Arka Aruna`, `Arka Neelkiran`) with cross parentage, releasing institutes (IARI, Konkan Krishi Vidyapith, IIHR Bangalore), and metrics
  - **4 Exotic regions** (`Pakistan`, `Brazil`, `USA`, `West Indies` — 12 cultivars)
- **12 photorealistic variety photos** (`Alphonso`, `Bangalora/Totapuri`, `Banganapalli`, `Dashehari`, `Kesar`, `Langra`, `Himsagar`, `Neelum`, `Samarbehisht Chausa`, `Amrapali`, `Malika`, `Suvernarekha`) plus custom botanical SVG illustrations for all remaining commercial, hybrid, and exotic cards.
- Search, category tabs, state filter, keeping-quality filter, and regional-language voice summary.

### 4. Payments, PDF Tax Invoices & SMS/WhatsApp Delivery
- **3-step Razorpay Checkout** (`/checkout`): order summary + promo (`MANGO10`) + optional GSTIN → payment method selection → server-verified payment. Automatically falls back cleanly to **Sandbox Preview** mode when valid `rzp_test_` / `rzp_live_` credentials are not configured.
- **Downloadable PDF 1.4 Invoices** generated server-side via `POST /api/orders/invoice-pdf` and served at `GET /api/orders/invoice-pdf/[token]`.
- **SMS & WhatsApp Bill Delivery** (`POST /api/notifications/send-bill`) triggered automatically at checkout and resendable from `/orders/[id]`, using **Twilio SMS** and **Meta WhatsApp Cloud API** when credentials are configured (otherwise shows honest setup status and one-tap share buttons).

### 5. Crop Care, Smart Hub, AI Studio & Multilingual Voice
- **Crop Care** (`/crop-care`): leaf disease scanner, organic & chemical treatment guide, and seasonal care calendar.
- **Smart Hub** (`/features`) & **Tools** (`/tools`): profit calculator, ripeness/storage guidance, weekly box plans, and bulk quotes.
- **AI Studio** (`/ai-studio`): image grading/assessment, disease diagnosis, listing description generator, transcription, and translation/explanation backed by `@google/genai` (server-side routes under `/api/ai/*`).
- **23-language support** (including Kannada, Hindi, Telugu, Tamil, Marathi, Bengali, and more) with regional-language audio playback via `/api/ai/tts`.
- **PWA-ready mobile view** (`/mobile`, `manifest.ts`).

---

## Project Structure

```text
.
├── .env.example                    # Environment variable template (no secrets)
├── package.json                    # Root npm workspace scripts
├── README.md
└── mango-market/
    └── apps/
        └── web/
            ├── app/                # Next.js 15 App Router pages & API routes
            │   ├── page.tsx                # Home + standalone Mandi Rate Dashboard
            │   ├── market-prices/page.tsx  # Full All-India & Kolar mandi board + CSV I/O
            │   ├── varieties/page.tsx      # Indian, Hybrid & Exotic Varieties Guide
            │   ├── marketplace/page.tsx    # Full mango catalogue
            │   ├── checkout/page.tsx       # 3-step Razorpay checkout + auto-bill trigger
            │   ├── orders/[id]/page.tsx    # Order tracking, PDF bill & SMS/WhatsApp status
            │   ├── crop-care/page.tsx      # Disease scanner & spray calendar
            │   ├── ai-studio/page.tsx      # AI grading, diagnosis & voice tools
            │   ├── features/page.tsx       # 6-feature Smart Hub
            │   ├── tools/page.tsx          # Profit calculator & box plans
            │   ├── wholesale/page.tsx      # B2B bulk quotes & sample boxes
            │   ├── exports/page.tsx        # Export documentation hub
            │   ├── logistics/page.tsx      # Cold storage & transport
            │   ├── dashboard/              # Buyer, Farmer, Seller & Admin workspaces
            │   └── api/
            │       ├── ai/                 # Gemini grading, diagnosis, voice, TTS, translate
            │       ├── payments/razorpay/  # create-order, verify, status, refund, webhook
            │       ├── orders/invoice-pdf/ # PDF 1.4 invoice generation & download
            │       └── notifications/send-bill/ # Twilio SMS & Meta WhatsApp Cloud API
            ├── components/
            │   ├── layout/         # Navbar & layout chrome
            │   ├── market/         # HomeMandiDashboard & FarmerMandiTrends
            │   ├── varieties/      # MangoVarietyArt botanical SVG illustrations
            │   ├── marketplace/    # ProductCard & commerce components
            │   ├── crop-care/      # SeasonalCareCalendar
            │   ├── tools/          # ProfitCalculator
            │   └── ui/             # Badge, LanguageSelector, ReadInLanguageBar, etc.
            ├── lib/
            │   ├── mandi-data.ts       # Kolar-first All-India mandi dataset & helpers
            │   ├── varieties-data.ts   # PDF-sourced Indian, Hybrid & Exotic varieties
            │   ├── demo-data.ts        # Listings, sellers, states, varieties dropdown
            │   ├── types.ts            # Shared TypeScript interfaces
            │   ├── store.tsx           # Client store & persistence
            │   ├── server/             # Razorpay & PDF invoice server helpers
            │   └── i18n/               # Multilingual dictionaries
            └── public/
                ├── images/             # Photorealistic variety & orchard images
                └── assets/aistudio/    # Reference PDF (man013_84a90519.pdf)
```

---

## Tech Stack

- **Framework:** Next.js `^15.1.4` (App Router), React `^19.0.0`, TypeScript `^5.7.3`
- **Styling:** Tailwind CSS `^3.4.19`, `clsx`, `tailwind-merge`
- **Icons & Charts:** `lucide-react`, `recharts`
- **AI SDK:** `@google/genai` (server-side API routes only)
- **Payments:** Razorpay (optional live/test keys with automatic Sandbox Preview fallback)
- **Messaging:** Twilio SMS & Meta WhatsApp Cloud API (optional keys with honest setup UI)

---

## Getting Started

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables (optional integrations):**
   Copy `.env.example` to `.env.local` and fill in only the services you want to enable:
   - **AI Studio:** `GEMINI_API_KEY` (or `CUSTOM_GEMINI_API_KEY`)
   - **Razorpay Payments:** `RAZORPAY_KEY_ID` (`rzp_test_...` or `rzp_live_...`), `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`
   - **Twilio SMS:** `TWILIO_ACCOUNT_SID` (`AC` + 32 hex chars), `TWILIO_AUTH_TOKEN`, `TWILIO_SMS_FROM`
   - **Meta WhatsApp Cloud API:** `WHATSAPP_PHONE_NUMBER_ID` (numeric ID), `WHATSAPP_ACCESS_TOKEN`
   - **Public App URL (for PDF bill links):** `PUBLIC_APP_URL`

   > **Security note:** Never commit secrets or `.env.local` files. All API keys are read strictly on the server inside `/api/*` routes.

3. **Run the development server:**
   ```bash
   npm run dev
   ```
   Opens on `http://localhost:3000`.

4. **Type-check / Lint / Production Build:**
   ```bash
   npm run lint
   npm run build
   npm run start
   ```

---

## Key App Routes

| Route | Description |
| --- | --- |
| `/` | Home page with hero, variety rail, and **standalone Mango Mandi Rate Dashboard** |
| `/market-prices` | Full All-India (31 states/UTs) & **Kolar-first** mandi board, Export/Import status, CSV Import/Export & alerts |
| `/varieties` | Complete **Mango Varieties Guide** (17 Indian + 6 Hybrids + 4 Exotic regions + source PDF) |
| `/marketplace` | Browse & filter mango lots |
| `/checkout` | 3-step Razorpay checkout with automatic PDF bill & SMS/WhatsApp dispatch |
| `/orders/[id]` | Order status, downloadable PDF invoice & SMS/WhatsApp resend |
| `/crop-care` | Leaf disease scanner, organic/chemical sprays & seasonal calendar |
| `/ai-studio` | AI mango grading, disease diagnosis & regional-language voice assistant |
| `/features` | 6-feature Smart Hub overview |
| `/tools` | Profit calculator & weekly box plans |
| `/wholesale` | Bulk B2B quote requests & sample boxes |
| `/dashboard/farmer` | Farmer listing manager & quick mandi rate shortcuts |
| `/dashboard/buyer` | Buyer orders, watchlist & account overview |
| `/dashboard/seller` | Seller/wholesaler inventory & dispatch tools |
| `/dashboard/admin` | Platform moderation & audit overview |
| `/mobile` | Installable PWA mobile hub |

---

## Notes

- When **Razorpay**, **Twilio**, or **Meta WhatsApp** keys are missing or invalid placeholders, checkout and bill delivery degrade gracefully into **Sandbox Preview / Setup Needed** states rather than crashing or exposing credentials.
- Mandi prices and historical movements are demo sample records for farmer reference and UI demonstration.
