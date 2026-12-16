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