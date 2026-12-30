# Kilele Microfinance — MFI Ops & Regulatory Guardrail Studio

![React](https://img.shields.io/badge/React-19-0B4F4A?style=flat-square&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-7-0B4F4A?style=flat-square&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-0F766E?style=flat-square&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-0F766E?style=flat-square&logo=tailwindcss&logoColor=white)
![Recharts](https://img.shields.io/badge/Recharts-Interactive_Charts-D97706?style=flat-square)

An interactive single-page operational and prudential compliance simulator for **Kilele Microfinance** — a mid-sized Kenyan deposit-taking microfinance institution (*kilele* means "summit" or "peak" in Swahili).

Adjust lending disbursements, pricing yield, M-Pesa digital loan share, single-borrower exposure limits, and PAR stress shocks in real time to evaluate balance sheet impact, monthly operating surplus, and compliance against CBK Microfinance / SASRA prudential thresholds.

---

## Table of Contents

- [Features](#features)
- [Brand & Color Theme](#brand--color-theme)
- [Baseline Assumptions](#baseline-assumptions)
- [Operational Levers & Prudential Guardrails](#operational-levers--prudential-guardrails)
- [Financial & Regulatory Math](#financial--regulatory-math)
- [Default Scenario Snapshot](#default-scenario-snapshot)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Scripts](#scripts)
- [License & Disclaimer](#license--disclaimer)

---

## Features

- **Real-Time Scenario Simulation** — Five interactive operational sliders immediately recalculate loan book totals, risk-weighted assets (RWA), provisions, prudential ratios, and monthly operating P&L.
- **Configurable Prudential Guardrails** — Adjust CBK Microfinance / SASRA statutory floors and ceilings directly inside the sidebar to stress-test institutional policy changes.
- **High-Visibility Compliance Banner** — Instant green/red compliance status banner that enumerates every active regulatory breach (exact variance, cash shortfall, or exposure limit) and includes a one-click **Apply Suggested Fix** solver to restore compliance.
- **Executive KPI Overview** — Four tabular-numeral KPI cards tracking **Liquidity Ratio (%)**, **Capital Adequacy Ratio (%)**, **Projected PAR > 30 Days (%)**, and **Monthly Net Surplus (KES M)** with explicit icon + text status indicators.
- **Interactive Data Visualizations**
  - **Regulatory Buffer Chart** — Horizontal grouped bar chart comparing projected ratios against statutory floors and ceilings, paired with a compact ratio ledger.
  - **Monthly Income Waterfall** — Floating waterfall bridge from monthly interest income through cost of funds, OpEx, and credit loss provisions to net operating surplus or deficit.
- **Responsive Branded Shell** — Sticky Canopy Teal top navigation menu bar with mobile drawer support (`Overview`, `Prudential Ratios`, `Income Waterfall`, `Baseline`), custom geometric summit-shield SVG logo mark, and matching institutional footer.

---

## Brand & Color Theme

The interface uses a cohesive **Canopy Teal & Rift Gold** palette defined as semantic Tailwind v4 theme tokens in `src/index.css`:

| Token | Hex | Role |
| :--- | :--- | :--- |
| `--color-mfi-deep` | `#0A2E2B` | Institutional footer & mobile menu surface |
| `--color-mfi-canopy` | `#0B4F4A` | Top header bar & primary slider thumbs |
| `--color-mfi-primary` | `#0F766E` | Brand accents & focus states |
| `--color-mfi-gold` | `#D97706` | Header border accent & cash outflow bars |
| `--color-mfi-canvas` | `#F3F6F5` | Main botanical-neutral workspace canvas |
| `--color-mfi-border` | `#D5E0DD` | Hairline structural card & sidebar borders |
| `--color-mfi-ink` | `#0F2624` | Primary high-contrast typography |

Typography pairs **Plus Jakarta Sans** (headings/brand), **DM Sans** (UI prose), and **IBM Plex Mono** with `tabular-nums` for vertically aligned financial figures.

---

## Baseline Assumptions

All balance sheet defaults are expressed in **KES Millions**:

| Parameter | Default Value |
| :--- | ---: |
| Core Capital (Tier 1) | KES 180.0M |
| Total Customer Deposits | KES 650.0M |
| Cash & Liquid Assets (T-Bills + Bank Balances) | KES 165.0M |
| Existing Performing Loan Book | KES 620.0M |
| Cost of Funds (Deposit & Wholesale Rate) | 8.5% p.a. |
| Monthly Operating Expense (OpEx) | KES 14.5M |
| Baseline Expected Default Rate (PD) | 4.5% |
| Loss Given Default (LGD) | 50.0% |
| Cash Drawdown on New Disbursements | 65.0% |
| RWA Weight — Loan Book / Liquid Assets | 100% / 20% |

---

## Operational Levers & Prudential Guardrails

### Interactive Operational Levers

| Lever | Range | Step | Default |
| :--- | :--- | :--- | ---: |
| New Monthly Loan Disbursements | KES 20M – 150M | KES 5M | KES 65M |
| Average Effective Lending Yield | 14.0% – 28.0% p.a. | 0.5% | 20.5% p.a. |
| Mobile / Digital Loan Share (M-Pesa) | 10% – 90% | 5% | 55% |
| Single-Borrower Max Exposure Limit | KES 1.0M – 15.0M | KES 0.5M | KES 4.5M |
| PAR > 30 Days Stress Shock | 0.0% – +10.0% | 0.5% | +1.5% |

### Configurable Prudential Thresholds

| Guardrail | Type | Default |
| :--- | :--- | ---: |
| Statutory Liquidity Ratio | Minimum Floor | 20.0% |
| Core Capital to RWA (CAR) | Minimum Floor | 10.0% |
| Portfolio at Risk (PAR > 30 Days) | Maximum Ceiling | 8.0% |
| Single-Borrower Concentration (% of Core Capital) | Maximum Ceiling | 5.0% |

---

## Financial & Regulatory Math

Every calculation runs deterministically in `src/lib/mfiModel.ts`:

```text
Total Projected Loan Book          = Existing Loan Book + New Disbursements
Digital PAR Surcharge              = 0.015 × max(0, Digital Share − 0.60)
Adjusted PAR (> 30 Days)           = Baseline PD (4.5%) + Stress Shock + Digital PAR Surcharge
Expected Credit Loss (ECL) Prov.   = Total Projected Loan Book × Adjusted PAR × 0.50 (LGD)

Remaining Liquid Assets            = Initial Liquid Assets − (New Disbursements × 0.65)
Statutory Liquidity Ratio (%)      = (Remaining Liquid Assets / Total Deposits) × 100

Adjusted Core Capital              = Core Capital − Expected Credit Loss Provision
Risk-Weighted Assets (RWA)         = (Total Projected Loan Book × 1.0) + (Remaining Liquid Assets × 0.20)
Capital Adequacy Ratio (CAR %)     = (Adjusted Core Capital / RWA) × 100
Single-Borrower Concentration (%)  = (Single-Borrower Max Exposure / Core Capital) × 100

Monthly Interest Income            = (Total Projected Loan Book × Lending Yield) / 12
Monthly Cost of Funds              = (Total Deposits × Cost of Funds Rate) / 12
Monthly ECL Provision Charge       = Expected Credit Loss Provision / 12
Monthly Net Operating Surplus      = Monthly Interest Income − Monthly Cost of Funds − Monthly OpEx − Monthly ECL Provision Charge
```

---

## Default Scenario Snapshot

Out of the box, the simulator demonstrates an active **Liquidity Breach**, allowing users to immediately inspect how compliance alerts and the **Apply Suggested Fix** solver work:

| Metric | Projected | Threshold | Status |
| :--- | ---: | ---: | :--- |
| Total Projected Loan Book | KES 685.0M | — | — |
| Remaining Liquid Assets | KES 122.75M | ≥ KES 130.0M | — |
| Statutory Liquidity Ratio | **18.9%** | ≥ 20.0% | **Breach** (−1.1 pp) |
| Capital Adequacy Ratio (CAR) | **22.5%** | ≥ 10.0% | Pass (+12.5 pp) |
| Adjusted PAR (> 30 Days) | **6.00%** | ≤ 8.0% | Pass (2.00 pp left) |
| Single-Borrower Concentration | **2.50%** | ≤ 5.0% | Pass (2.50 pp left) |
| Monthly Net Operating Surplus | **−KES 9.11M** | — | Deficit |

> Reducing new monthly disbursements from **KES 65M** to **KES 50M** (or clicking **Apply Suggested Fix**) restores the Statutory Liquidity Ratio to **20.4%**, clearing all prudential breaches.

---

## Tech Stack

- **Frontend:** [React 19](https://react.dev/), [TypeScript](https://www.typescriptlang.org/), [Tailwind CSS v4](https://tailwindcss.com/)
- **Charts & Icons:** [Recharts](https://recharts.org/), [Lucide React](https://lucide.dev/)
- **Build & Dev Server:** [Vite 8](https://vite.dev/), [Express 4](https://expressjs.com/), [tsx](https://github.com/privatenumber/tsx), [esbuild](https://esbuild.github.io/)

---

## Project Structure

```text
.
├── public/
│   └── favicon.ico
├── src/
│   ├── components/
│   │   ├── ComplianceBanner.tsx       # Green/red regulatory status banner & suggested fix action
│   │   ├── IncomeWaterfallChart.tsx   # Monthly P&L floating waterfall chart & bridge ledger
│   │   ├── KileleLogo.tsx             # Custom geometric summit-shield SVG brand mark
│   │   ├── MfiKpiRow.tsx              # 4 headline KPI summary cards with pass/breach labels
│   │   ├── MfiSidebarControls.tsx     # 5 operational levers, guardrail inputs & baseline ledger
│   │   └── RegulatoryBufferChart.tsx  # Horizontal ratio vs. statutory limit bar chart
│   ├── lib/
│   │   └── mfiModel.ts                # Deterministic balance sheet, P&L & guardrail math engine
│   ├── App.tsx                        # Branded header menu bar, layout shell & footer
│   ├── index.css                      # Tailwind v4 theme tokens & precision range slider styles
│   └── main.tsx                       # React entry point
├── .env.example                       # Environment variable template
├── index.html                         # Document metadata & Google Fonts setup
├── package.json                       # Dependencies and scripts
├── server.ts                          # Express server (Vite middleware in dev, dist in prod)
├── tsconfig.json                      # TypeScript compiler configuration
└── vite.config.ts                     # Vite build configuration
```

---

## Getting Started

### Prerequisites

- **Node.js** 18+ (20+ recommended)
- **npm** (or Bun)

### Installation

```bash
# 1. Clone the repository
git clone <your-repo-url>
cd <project-folder>

# 2. Install dependencies
npm install

# 3. Copy environment variables template (optional)
cp .env.example .env

# 4. Start the development server
npm run dev
```

The application will be available at `http://localhost:3000`.

### Production Build

```bash
npm run build
npm run start
```

---

## Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts the Express + Vite development server on port `3000` |
| `npm run build` | Builds the client bundle (`dist/`) and bundles `server.ts` to `server.js` |
| `npm run start` | Runs the production server (`node server.js`) |
| `npm run lint` | Runs TypeScript type-checking (`tsc --noEmit`) |
| `npm run clean` | Removes generated `dist/` and `server.js` build artifacts |

---

## License & Disclaimer

Built for interactive financial modeling, scenario testing, and internal planning demonstrations. Prudential thresholds are modeled on Central Bank of Kenya (CBK) Microfinance and SASRA guidelines for educational and simulation purposes and do not constitute formal regulatory reporting or financial advice.
