# TokenLedger

**TokenLedger** is a client-side LLM API spend analyzer and cost-optimization calculator built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Zod**, and **Vitest**.

It models real token pricing, prompt caching multipliers, batch/off-peak discounts, and task-aware quality tiers across **6 providers** (`OpenAI`, `Anthropic`, `Google Gemini`, `DeepSeek`, `Mistral`, and `Groq`), helping engineering teams identify concrete cost savings without leaving the browser.

---

## Features
- **Deterministic Cost Engine (`src/app/lib/cost-engine.ts`):** Computes exact baseline vs. optimized monthly spend, accounting for output-weighted token costs, amortized cache writes, and provider-specific non-stacking rules (such as Groq's batch vs. caching constraint).
- **Quality-Tier Task Routing (`src/app/lib/pricing.ts`):** Maps 17 models across 6 task types (`chat`, `classification`, `summarisation`, `code`, `rag`, `agentic`) with user-selectable guardrails (`Frontier Only`, `Balanced`, `Cheapest That Works`) and optional provider lock-in filters.
- **CSV & JSON Log Ingestion (`src/app/lib/csv-parser.ts`):** Paste raw logs or upload `.csv` / `.json` files directly in the browser with row-level `zod` validation and clear error reporting.
- **Sample Presets (`src/app/lib/samples.ts`):** One-click workloads (`B2B SaaS Copilot`, `Coding & Agentic Workflow`) and a sample CSV snippet for instant exploration.
- **Zero Backend / Private by Default:** All calculations run locally in the browser—no API keys or server uploads required.

---

## Getting Started Locally

```bash
# 1. Install dependencies
npm install

# 2. Run the development server
npm run dev