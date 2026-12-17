# Unit Economics & Pricing Model

Last updated: 2026-12-17

## Core Business Premise
TokenLedger helps engineering teams and AI startups cut LLM API spend—often by 40%–75% on unoptimized workloads—through task-aware model routing, prompt caching, and batch scheduling.

Because the core calculator runs **100% client-side** in Next.js, variable infrastructure cost per free user is near zero. Revenue can be tied to team workflows, live log ingestion, and ongoing savings monitoring rather than charging for basic math.

---

## Proposed Pricing Tiers

| Tier | Target User | Price | What's Included |
| :--- | :--- | :--- | :--- |
| **Free** | Individual devs & evaluators | **$0 / mo** | Client-side calculator, CSV/JSON upload, sample presets, 6-provider pricing catalog |
| **Pro / Team** | Startups ($1k–$25k/mo LLM spend) | **$49 / mo** | Saved workload profiles, shareable CFO/CTO savings reports, drift alerts when providers change rates |
| **Growth / Org** | Scaling teams ($25k+/mo LLM spend) | **$249 / mo** | Automated proxy/log sync (read-only), CI spend-regression checks, multi-team budget policies |

*Assumptions:*
- Pricing is intentionally a small fraction (~0.5%–2%) of the monthly API savings a typical team captures, making the payback period less than one week for active teams.

---

## Illustrative Cost & Margin Structure (Per Paying Customer)

Because static calculation runs in the user's browser, hosting and compute costs remain low:

| Cost Line Item | Pro ($49/mo) | Growth ($249/mo) | Notes |
| :--- | :--- | :--- | :--- |
| Static / CDN Hosting | ~$0.10 | ~$0.50 | Vercel/Cloudflare edge bandwidth |
| Database & Auth | ~$0.50 | ~$2.50 | Saved profiles, team roles, rate snapshots |
| Payment Processing (~3% + $0.30) | ~$1.77 | ~$7.77 | Standard Stripe card fees |
| Automated Log Sync / Alerts | ~$0.25 | ~$5.00 | Scheduled pricing checks & webhook alerts |
| **Total Variable COGS** | **~$2.62** | **~$15.77** | |
| **Gross Profit / Customer** | **~$46.38** | **~$233.23** | |
| **Gross Margin** | **~94.6%** | **~93.7%** | |

---

## Illustrative Break-Even & Customer Value
- **Fixed Monthly Baseline (early stage):** ~$50–$150/mo (domain, managed DB starter tier, monitoring, basic tooling).
- **Break-even:** Roughly **2–4 Pro customers** cover early-stage fixed infrastructure costs.
- **Payback for Customer (Example):** On the built-in `B2B SaaS Copilot` preset, routing + caching + batching reduces monthly API spend by several thousand dollars/month—meaning a **$49/mo** Pro plan delivers substantial ROI as soon as a single workload is optimized.

---

## Key Risks & Assumptions to Validate
1. **Willingness to pay:** Do teams prefer a $49/mo SaaS subscription, or a one-time audit fee? (To be tested during the 3+ customer conversations in `CUSTOMER_CONVERSATIONS.md`.)
2. **Retention:** Once a team optimizes its models once, churn risk rises unless ongoing rate-change alerts and regression checks provide recurring value.
3. **Pricing maintenance:** Keeping `PRICING_SOURCES.md` and `pricing.ts` accurate across 6 providers requires ongoing weekly verification or automated scrapers.