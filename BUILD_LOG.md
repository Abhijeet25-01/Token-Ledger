# Build Log

## Day 1 — 2026-12-16
- **Shipped:**
  - Initialized `TokenLedger` repository (`Abhijeet25-01/Token-Ledger`) with all 13 required Markdown docs.
  - Scaffolded Next.js (App Router) + TypeScript + Tailwind CSS, installed `zod` and `vitest`, and verified green GitHub Actions CI (`lint`, `next typegen`, `tsc --noEmit`, `vitest`).
  - Collected and verified live API token pricing, caching rates, and batch discounts across 6 providers (`OpenAI`, `Anthropic`, `Google Gemini`, `DeepSeek`, `Mistral`, and `Groq`) in `PRICING_SOURCES.md`.
  - Mapped models across all 6 task types into Tier 1/2/3 quality buckets backed by public leaderboards (`LiveBench 2.0`, `Arena Leaderboard`, `SWE-bench-Live`) in `MODEL_TIERS.md`.
- **In Progress / Next (Day 2):**
  - Line up 3 real customer conversations (`CUSTOMER_CONVERSATIONS.md`).
  - Build the typed pricing catalog and deterministic cost & savings recommendation engine (`src/lib/`), plus 8+ automated unit tests.

  ## Day 2 — 2026-12-16
- **Shipped:**
  - Built the typed pricing and quality-tier catalog (`pricing.ts`) covering all 6 providers and 17 models traced to `PRICING_SOURCES.md` and `MODEL_TIERS.md`.
  - Built the deterministic cost and savings engine (`cost-engine.ts`) with `zod` input validation, baseline monthly spend calculations, quality-tier task routing (`frontier`, `balanced`, `cheapest`), prompt caching estimates, batch/off-peak savings, and non-stacking discount rules (such as Groq's batch vs. caching constraint).
  - Added 9 automated Vitest unit tests (`cost-engine.test.ts`) verifying baseline math, zero-request edge cases, prompt caching, Groq non-stacking behavior, provider lock-in filters, portfolio ranking, and schema validation.
- **What Broke & Changed:**
  - One initial classification routing test expected `openai/gpt-oss-20b` ($0.075 input / $0.30 output) to win on cheapest cost, but on a 500-output-token workload `ministral-3-3b` ($0.10 input / $0.10 output) is cheaper overall; updated the test assertion to match exact output-weighted math.
- **In Progress / Next (Day 3):**
  - Build the CSV/JSON usage log parser (`csv-parser.ts`), sample workload presets, and the interactive Next.js calculator + results UI.

  ## Day 3 — 2026-12-17
- **Shipped:**
  - Built the CSV/JSON usage log parser (`csv-parser.ts`) with row-level `zod` validation and clear error reporting.
  - Added sample workload presets and a sample CSV snippet (`samples.ts`).
  - Built the interactive TokenLedger calculator and ranked recommendations UI in `src/app/page.tsx` with quality guardrails, provider scope filters, workload editing, and CSV/JSON import.
- **What Broke & Changed:**
  - `tsc` flagged a wrong import location for `QualityPreference` (`./lib/pricing` instead of `./lib/cost-engine`); moved the import to `./lib/pricing` and verified clean type-checking and linting.
- **In Progress / Next:**
  - Conduct and document real user conversations (`CUSTOMER_CONVERSATIONS.md`) and finish remaining project documentation (`ARCHITECTURE.md`, `UNIT_ECONOMICS.md`, `README.md`).

  ## Day 4 — 2026-12-17
- **Shipped:**
  - Wrote `ARCHITECTURE.md` documenting system structure, client-side data flow, and modeling edge cases (non-stacking discounts, amortized cache writes, output-weighted routing).
  - Wrote `UNIT_ECONOMICS.md` outlining proposed pricing tiers, illustrative variable COGS, gross margins, and risks to validate.
  - Updated `README.md` with feature summary, local setup steps, verification commands, and full project/documentation index.
- **In Progress / Next:**
  - Complete 3 real user discovery notes in `CUSTOMER_CONVERSATIONS.md` and run final CI verification (`vitest`, `tsc`, `lint`).