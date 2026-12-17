# TokenLedger Architecture

## Overview
TokenLedger is a client-side Next.js (App Router) application that computes deterministic LLM API spend, models prompt caching and batch discounts, and recommends task-aware model routing across 6 providers (`OpenAI`, `Anthropic`, `Google Gemini`, `DeepSeek`, `Mistral`, and `Groq`).

All calculations execute purely in the browser with no backend database or API keys required, so teams can paste or upload usage logs without sending data to a third-party server.

---

## System Structure
```text
src/app/
├── page.tsx                        # Interactive UI (presets, policy controls, KPIs, editor, importer)
└── lib/
    ├── pricing.ts                  # Typed catalog of 17 models, rates, multipliers, and task quality tiers
    ├── cost-engine.ts              # Zod schemas, cost math, routing selector, and portfolio optimizer
    ├── csv-parser.ts               # Client-side CSV & JSON parser with row-level Zod validation
    ├── samples.ts                  # Built-in sample workload presets and CSV snippet
    └── __tests__/
        └── cost-engine.test.ts     # Vitest suite covering math, routing, non-stacking, and validation