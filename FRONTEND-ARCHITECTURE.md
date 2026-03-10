# 🎨 LegalMind India — Frontend Architecture

> Classic YC startup frontend. Not a generic vibe-coded AI app. Opinionated, fast, India-native.

---

## Design System: "Bharatiya Legal"

### Philosophy

Think **Stripe Dashboard** meets **Razorpay's product design** — clean, data-dense, professional, with Indian sensibility. Not a Tailwind template with a sidebar. Every pixel serves the user's workflow.

### Color Palette

```
Primary:     #1B4D3E (Deep Legal Green — trust, authority, growth)
Secondary:   #F7941D (Saffron Accent — urgency, Indian identity, CTA)
Background:  #FAFAF8 (Warm White — easy on eyes for long reading sessions)
Surface:     #FFFFFF
Text:        #1A1A1A (near-black, high contrast)
Muted:       #6B7280
Border:      #E5E7EB

Risk Colors:
  Critical:  #DC2626 (Red)
  High:      #EA580C (Orange)
  Medium:    #CA8A04 (Amber)
  Low:       #16A34A (Green)
  
Status Colors:
  Compliant:     #16A34A
  Non-Compliant: #DC2626
  Partial:       #CA8A04
  Needs Review:  #3B82F6

Dark Mode: Full support (lawyers often work late)
```

### Typography

```
Headings: Inter (clean, professional, excellent Hindi support in variable font)
Body:     Inter
Code/Legal: JetBrains Mono (for section numbers, clauses)
Hindi:    Noto Sans Devanagari (fallback for proper Hindi rendering)
```

---

## Page Architecture

```
Route Structure (Next.js App Router):

/                               Landing page (marketing)
/pricing                        Pricing page with INR pricing
/login                          Auth (email + Google + Microsoft)
/signup                         Onboarding flow

/dashboard                      Main dashboard (post-login)
/dashboard/contracts            Contract list (table + grid view)
/dashboard/contracts/new        Upload new contract
/dashboard/contracts/[id]       Single contract deep-dive
/dashboard/contracts/[id]/risks Contract risk analysis
/dashboard/contracts/[id]/compliance  Compliance report
/dashboard/contracts/[id]/redline     Redline suggestions
/dashboard/contracts/[id]/compare     Compare with template/other contract

/dashboard/compliance           Compliance hub (org-wide)
/dashboard/compliance/dpdpa     DPDPA compliance dashboard
/dashboard/compliance/gst       GST compliance across contracts

/dashboard/query                AI Q&A interface (chat with your contracts)

/dashboard/templates            Template library (Indian templates)

/dashboard/audit                Audit trail viewer

/dashboard/settings             Org settings
/dashboard/settings/team        Team management
/dashboard/settings/billing     Billing (Razorpay integration)
/dashboard/settings/api         API key management
/dashboard/settings/webhooks    Webhook configuration
/dashboard/settings/dpdpa       DPDPA consent & data management

/api/v1/...                     API routes (FastAPI proxy)
```

---

## Key Screens Design

### 1. Dashboard (Home)

```
┌─────────────────────────────────────────────────────────────────┐
│ 🏛️ LegalMind              Acme Corp ▾    🔔 3    👤 Bhrigu ▾    │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  Good morning, Bhrigu                          🇮🇳 EN | हिं     │
│                                                                 │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────────────┐  │
│  │ 47       │ │ 12       │ │ 3        │ │ ₹2.4 Cr          │  │
│  │ Active   │ │ Needs    │ │ Critical │ │ At-Risk Contract  │  │
│  │ Contracts│ │ Review   │ │ Risks    │ │ Value             │  │
│  │ ↑12% MoM │ │ ⚠️ 5 new  │ │ 🔴 urgent│ │ ↓8% vs last mo   │  │
│  └──────────┘ └──────────┘ └──────────┘ └──────────────────┘  │
│                                                                 │
│  ┌─ Compliance Overview ──────────────────────────────────┐    │
│  │                                                         │    │
│  │  DPDPA 2023  ████████████░░░ 78%    Companies Act ██████│    │
│  │  GST         █████████████░░ 85%    IT Act 2000   ██████│    │
│  │  Labour Codes████████░░░░░░░ 52%    FEMA          ██████│    │
│  │                                                         │    │
│  │  [View Full Compliance Report →]                        │    │
│  └─────────────────────────────────────────────────────────┘    │
│                                                                 │
│  ┌─ Recent Contracts ──────────────────────────────────────┐   │
│  │                                                          │   │
│  │  📄 Vendor Agreement — TCS Ltd        ⚠️ HIGH   2 hrs ago│   │
│  │     3 issues found · DPDPA non-compliant · ₹45L value   │   │
│  │                                                          │   │
│  │  📄 Employment Contract — Rahul Kumar  ✅ LOW    1 day ago│   │
│  │     All clauses compliant · Labour Code aligned          │   │
│  │                                                          │   │
│  │  📄 NDA — Infosys BPM Ltd             ⚠️ MED   2 days ago│  │
│  │     1 issue · Missing IP assignment · ₹0 value          │   │
│  │                                                          │   │
│  │  [View All Contracts →]                                  │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                 │
│  ┌─ Upcoming Expirations ──────────────────────────────────┐   │
│  │  🔔 MSA with Wipro — expires in 14 days                 │   │
│  │  🔔 Office Lease — expires in 30 days                    │   │
│  │  🔔 AWS Enterprise Agreement — expires in 45 days        │   │
│  └──────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
```

### 2. Contract Analysis View (The Money Screen)

```
┌─────────────────────────────────────────────────────────────────┐
│ ← Back    Vendor Agreement — TCS Ltd                            │
│           Uploaded by Priya · 2 hours ago · Version 3           │
│                                                                 │
│  [📄 Document] [⚠️ Risks (7)] [✅ Compliance] [✏️ Redline]      │
│  [💬 Ask AI]  [📊 Compare]  [📋 Summary]   [🔄 Versions]        │
├─────────────┬───────────────────────────────────────────────────┤
│             │                                                   │
│  DOCUMENT   │  ANALYSIS PANEL                                  │
│  VIEWER     │                                                   │
│             │  Overall Risk: ████████░░ 7.2/10  🔴 HIGH        │
│  ┌─────────┐│                                                   │
│  │         ││  ┌─ Risk Summary ──────────────────────────────┐ │
│  │ Section ││  │                                              │ │
│  │ 3.2     ││  │  🔴 CRITICAL (1)                             │ │
│  │ Data    ││  │  Missing DPDPA compliance clause. Contract  │ │
│  │ Process ││  │  processes personal data but has no data     │ │
│  │ -ing    ││  │  protection terms per Section 8 of DPDPA    │ │
│  │ ████████││  │  2023. Penalty: Up to ₹250 Cr.              │ │
│  │ (high-  ││  │  [+ Add Suggested Clause]                    │ │
│  │ lighted)││  │                                              │ │
│  │         ││  │  🟠 HIGH (3)                                  │ │
│  │         ││  │  • Uncapped indemnification (Section 8.1)    │ │
│  │ Section ││  │  • No TDS clause for ₹45L contract value    │ │
│  │ 4.1     ││  │    (Section 194C of IT Act)                  │ │
│  │ Payment ││  │  • Arbitration seat not specified            │ │
│  │ Terms   ││  │    (Arbitration Act 1996 risk)               │ │
│  │         ││  │                                              │ │
│  │         ││  │  🟡 MEDIUM (2)                                │ │
│  │         ││  │  • Force majeure clause doesn't cover        │ │
│  │         ││  │    government orders (COVID learnings)        │ │
│  │         ││  │  • GST clause references old 12% slab        │ │
│  │         ││  │    (GST 2.0 changed to 18% in Sep 2025)      │ │
│  │         ││  │                                              │ │
│  │         ││  │  🟢 LOW (1)                                   │ │
│  │         ││  │  • Non-compete radius not specified           │ │
│  │         ││  │    (S.27 Indian Contract Act)                 │ │
│  │         ││  └──────────────────────────────────────────────┘ │
│  │         ││                                                   │
│  │         ││  ┌─ Extracted Parties ──────────────────────────┐ │
│  │         ││  │  Party A: TCS Ltd (CIN: L22210MH1995PLC...)  │ │
│  │         ││  │  Party B: Acme Corp (GSTIN: 27AABCA1234...)  │ │
│  │         ││  │  Value: ₹45,00,000 (Forty-Five Lakhs)        │ │
│  │         ││  │  Jurisdiction: Mumbai, Maharashtra            │ │
│  │         ││  │  Stamp Duty: ₹4,500 (Maharashtra, 0.1%)     │ │
│  │         ││  └──────────────────────────────────────────────┘ │
│  └─────────┘│                                                   │
│             │                                                   │
├─────────────┴───────────────────────────────────────────────────┤
│  💬 Ask AI about this contract...                      [Send →]│
│  "Is this contract compliant with DPDPA 2023?"                 │
│  "What stamp duty do we owe in Karnataka?"                     │
│  "Summarize payment obligations in Hindi"                      │
└─────────────────────────────────────────────────────────────────┘
```

### 3. AI Q&A Interface

```
┌─────────────────────────────────────────────────────────────────┐
│ 💬 Ask LegalMind                              🇮🇳 EN | हिं      │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─ Context: All 47 contracts ──────────────────────────────┐  │
│  │  [All Contracts ▾]  [Vendor Agreements only]  [This year] │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                 │
│  You: "Which of our contracts are not compliant with DPDPA?"   │
│                                                                 │
│  ┌─ LegalMind ─────────────────────────────────────────────┐   │
│  │                                                          │   │
│  │  I found **8 contracts** with DPDPA compliance issues:   │   │
│  │                                                          │   │
│  │  **Critical (3 contracts):**                              │   │
│  │  1. 📄 **TCS Vendor Agreement** — No data processing    │   │
│  │     terms. Section 8(1) of DPDPA requires explicit       │   │
│  │     processing instructions. [View →]                    │   │
│  │                                                          │   │
│  │  2. 📄 **AWS Enterprise Agreement** — Cross-border data  │   │
│  │     transfer without contractual safeguards per           │   │
│  │     Section 16(1). [View →]                              │   │
│  │                                                          │   │
│  │  3. 📄 **Razorpay Payment Agreement** — Processing       │   │
│  │     children's data without parental consent mechanism    │   │
│  │     per Section 9. [View →]                              │   │
│  │                                                          │   │
│  │  **Partial Compliance (5 contracts):**                    │   │
│  │  4-8. [Show more...]                                     │   │
│  │                                                          │   │
│  │  📊 Sources: DPDPA 2023 Sections 6, 8, 9, 11, 16       │   │
│  │  ⚠️ This is AI-generated analysis, not legal advice.     │   │
│  │                                                          │   │
│  │  [📋 Generate DPDPA Compliance Report for All]            │   │
│  │  [✏️ Draft Missing Clauses for All 8 Contracts]           │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                 │
│  ┌──────────────────────────────────────────────────── [Send]┐ │
│  │  Ask a follow-up question...                              │ │
│  └───────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
```

---

## Frontend Tech Stack

```
Framework:        Next.js 14 (App Router, React Server Components)
Language:         TypeScript 5.x (strict mode, no any)
Styling:          Tailwind CSS 3.x + CSS Modules for complex components
Components:       shadcn/ui (customized to our design system)
State:            Zustand (client state) + React Query/TanStack (server state)
Forms:            React Hook Form + Zod validation
Charts:           Recharts (compliance dashboards)
Document Viewer:  Custom PDF viewer (react-pdf + annotation layer)
Rich Text:        Tiptap (for contract editing/redlining)
Tables:           TanStack Table (for contract list, audit log)
Animation:        Framer Motion (subtle, purposeful animations)
i18n:             next-intl (Hindi + English + regional languages)
Auth:             NextAuth.js (Google, Microsoft, magic link)
Payments:         Razorpay Web SDK
Testing:          Vitest + React Testing Library + Playwright (E2E)
Bundling:         Turbopack (dev), webpack (prod)
Linting:          ESLint + Prettier + Husky pre-commit hooks
```

### Performance Targets

```
Core Web Vitals:
  LCP (Largest Contentful Paint):  < 1.5s
  FID (First Input Delay):        < 50ms
  CLS (Cumulative Layout Shift):  < 0.05
  INP (Interaction to Next Paint): < 150ms

Bundle Size:
  Initial JS:    < 120KB (gzipped)
  Per-route:     < 30KB (gzipped) via code splitting

API Response Times:
  Contract list:     < 200ms
  Contract detail:   < 300ms
  AI analysis:       < 3s (streaming for long responses)
  Search/query:      < 1s
```

---

## Mobile-First Approach

Indian lawyers, CAs, and CS professionals work extensively on phones. The entire dashboard must be usable on a 375px viewport.

```
Mobile Priorities:
├── Contract upload via camera (snap a photo → OCR → analyze)
├── Push notifications for flagged contracts, expiring contracts
├── Quick risk summary view (swipeable cards)
├── Voice input for Q&A queries (Hindi + English)
├── Offline-capable contract list (service worker cache)
├── Share analysis via WhatsApp (massive in Indian business context)
├── PWA with install prompt (no app store dependency)
└── Touch-optimized clause navigation (expandable sections)
```

---

## Landing Page (Marketing)

Classic YC startup landing page. Think Linear, Vercel, Stripe — but with Indian identity.

```
Structure:
├── Hero: "Contract Intelligence for Indian Businesses"
│   └── Subhead: "Upload a contract. Get instant risk analysis, compliance checks,
│       and redline suggestions — all grounded in Indian law."
│   └── CTA: "Analyze Your First Contract Free →"
│   └── Social proof: "Trusted by 200+ Indian startups and law firms"
│
├── Product Demo (15-second autoplay video)
│   └── Upload → Extract → Analyze → Comply
│
├── Features Grid (6 cards)
│   ├── 🔍 AI Clause Extraction (30+ Indian clause types)
│   ├── ⚖️ Compliance Engine (DPDPA, GST, Companies Act...)
│   ├── 📊 Risk Scoring (per-clause, per-contract)
│   ├── 💬 Ask AI (natural language Q&A, Hindi supported)
│   ├── ✏️ Smart Redlining (AI-suggested contract improvements)
│   └── 🏛️ Indian Template Library (100+ Indian contract formats)
│
├── Regulation Logos (DPDPA, GST, Companies Act, SEBI, IT Act)
│
├── Pricing (INR, monthly/annual toggle, GST inclusive)
│
├── Testimonials (Indian startup founders, lawyers, CA/CS)
│
├── FAQ (Indian-specific: "Is my data stored in India?", 
│        "Do you support Hindi contracts?", 
│        "How do you handle stamp duty?")
│
└── Footer with regulatory compliance badges
```
