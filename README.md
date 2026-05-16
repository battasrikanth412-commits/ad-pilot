# 🚀 AdPilot — AI-Powered Google Ads Optimizer

> Stop wasting money on Google Ads. AdPilot uses AI to find your wasted spend, optimize keywords, and boost ROI — in plain English.

[![Next.js](https://img.shields.io/badge/Next.js-16-black?style=flat-square&logo=next.js)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue?style=flat-square&logo=typescript)](https://www.typescriptlang.org)
[![Prisma](https://img.shields.io/badge/Prisma-ORM-2D3748?style=flat-square&logo=prisma)](https://www.prisma.io)
[![Clerk](https://img.shields.io/badge/Auth-Clerk-6C47FF?style=flat-square)](https://clerk.com)

---

## ✨ Features

| Feature | Description |
|---------|-------------|
| 🔗 **Google Ads Integration** | OAuth 2.0 flow → real-time campaign & keyword sync |
| 🧠 **AI Analysis Engine** | Claude/GPT-powered insights with rule-based fallback |
| 📊 **Campaign Health Scores** | 5-factor algorithm: ROAS, CTR, conversions, keywords, budget efficiency |
| ⚡ **One-Click Optimizations** | Pause keywords, adjust bids, add negatives — directly via Google Ads API |
| 💳 **Stripe Billing** | Checkout, subscription management, plan enforcement |
| 🔒 **Production Security** | IDOR prevention, rate limiting, CSRF protection, AES-256-GCM encryption, CSP headers |
| 📱 **Premium Dashboard** | Dark-themed glassmorphism UI with real-time charts |

## 🏗 Architecture

```
┌─────────────────────────────────────────────────┐
│                  Frontend (Next.js)              │
│  Landing Page ─ Dashboard ─ Campaigns ─ Settings │
├─────────────────────────────────────────────────┤
│                  API Layer                       │
│  /api/dashboard  /api/campaigns  /api/insights   │
│  /api/optimizations  /api/billing  /api/google   │
├─────────────────────────────────────────────────┤
│               Core Services                      │
│  Google Ads Client ─ AI Analyzer ─ Stripe ─ Auth │
├─────────────────────────────────────────────────┤
│             Data Layer (Prisma)                  │
│  User → GoogleAdsAccount → Campaign → Keyword    │
│  Optimization ─ InsightReport                    │
└─────────────────────────────────────────────────┘
```

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- npm or pnpm

### 1. Clone & Install
```bash
git clone https://github.com/your-username/adpilot.git
cd adpilot
npm install
```

### 2. Configure Environment
```bash
cp .env.example .env
# Edit .env with your API keys (see Configuration below)
```

### 3. Set Up Database
```bash
npx prisma db push
npx prisma db seed
```

### 4. Run Development Server
```bash
npm run dev
# Open http://localhost:3000
```

The app runs in **demo mode** without API keys — all features work with seed data.

## ⚙️ Configuration

| Variable | Required | Description |
|----------|----------|-------------|
| `DATABASE_URL` | ✅ | SQLite (dev) or PostgreSQL (prod) |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | For auth | Clerk publishable key |
| `CLERK_SECRET_KEY` | For auth | Clerk secret key |
| `GOOGLE_ADS_CLIENT_ID` | For Google Ads | OAuth client ID |
| `GOOGLE_ADS_CLIENT_SECRET` | For Google Ads | OAuth client secret |
| `GOOGLE_ADS_DEVELOPER_TOKEN` | For Google Ads | API developer token |
| `ANTHROPIC_API_KEY` or `OPENAI_API_KEY` | For AI | AI provider key |
| `STRIPE_SECRET_KEY` | For payments | Stripe secret key |
| `ENCRYPTION_KEY` | For token storage | 32-byte hex key |

## 📁 Project Structure

```
src/
├── app/                    # Next.js App Router
│   ├── api/                # API routes
│   │   ├── billing/        # Stripe checkout & portal
│   │   ├── campaigns/      # Campaign CRUD
│   │   ├── cron/           # Scheduled sync jobs
│   │   ├── dashboard/      # Dashboard stats
│   │   ├── google/         # OAuth flow & sync
│   │   ├── insights/       # AI analysis
│   │   ├── optimizations/  # Apply/revert actions
│   │   ├── user/           # Profile management
│   │   └── webhooks/       # Clerk & Stripe webhooks
│   ├── dashboard/          # Dashboard pages
│   └── page.tsx            # Landing page
├── components/             # React components
│   └── dashboard/          # Dashboard UI components
└── lib/                    # Core business logic
    ├── ai/                 # AI analysis engine
    ├── google-ads/         # Google Ads API client
    ├── stripe/             # Stripe payments
    ├── auth.ts             # Authentication helpers
    ├── db.ts               # Data Access Layer
    ├── api-security.ts     # Rate limiting, CSRF, headers
    ├── encryption.ts       # AES-256-GCM encryption
    ├── rate-limit.ts       # Rate limiter
    └── validations.ts      # Zod schemas
```

## 🔒 Security

- **Authentication**: Clerk with fail-closed production mode
- **Authorization**: IDOR prevention via ownership checks on every endpoint
- **Input Validation**: Zod schemas with `.strict()` on all mutations
- **Rate Limiting**: Per-IP limits on all API routes (stricter on mutations)
- **CSRF Protection**: Origin header validation on all state-changing requests
- **Encryption**: AES-256-GCM for OAuth refresh tokens
- **Headers**: HSTS, CSP, X-Frame-Options, X-Content-Type-Options
- **Data Privacy**: Prisma `select` clauses prevent over-exposure of internal IDs

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16 (App Router, Turbopack) |
| Language | TypeScript 5 |
| Styling | Tailwind CSS 4 |
| Database | Prisma + SQLite (dev) / PostgreSQL (prod) |
| Auth | Clerk |
| Payments | Stripe |
| AI | Claude (Anthropic) / GPT-4o-mini (OpenAI) |
| Ads API | google-ads-api (GAQL) |
| Charts | Recharts |
| Validation | Zod |
| State | SWR + Zustand |
| Icons | Lucide React |

## 📄 License

MIT © AdPilot
