# Model Quality Tiers & Task Routing Rules

Last updated: 2026-12-16

## Tier Definitions
- **Tier 1 (Frontier / "Must Stay Frontier"):** Top reasoning, long-horizon planning, complex tool orchestration, and hard software engineering.
- **Tier 2 (Strong Mid-Tier / "Good Enough Is Fine"):** High accuracy on structured reasoning, multi-document RAG, everyday coding, and nuanced chat at 3x–10x lower cost than Tier 1.
- **Tier 3 (Small / Fast / "Cheapest That Works"):** High-throughput, low-latency models ideal for bounded classification, JSON extraction, short summaries, and simple Q&A.

---

## Public Benchmark & Leaderboard Sources
- **LiveBench 2.0 (Coding, Agentic, Reasoning, Data Analysis):** https://livebench.ai/
- **Arena Leaderboard (Chat, Coding, Agent, Work Indexes):** https://arena.ai/leaderboard
- **SWE-bench-Live (Real-world software engineering resolution):** https://swe-bench-live.github.io/

---

## Task-by-Task Model Tier Matrix

### 1. `chat`
- **Tier 1 (Frontier):** `gpt-6.3-astra`, `claude-fable-5-2`, `gemini-4-carbon`
- **Tier 2 (Good Enough):** `gpt-6.2-sol`, `claude-sonnet-5-5`, `gemini-4-hydrogen`, `deepseek-v4-pro`, `mistral-large-4`, `qwen/qwen3.8-27b`
- **Tier 3 (Cheapest That Works):** `gpt-6-luna`, `claude-haiku-5-5`, `gemini-3.5-flash-lite`, `deepseek-flash`, `mistral-small-4`, `ministral-3-3b`, `openai/gpt-oss-120b`, `openai/gpt-oss-20b`
- **Evidence & Judgment:** Arena Leaderboard and LiveBench 2.0 show small/mid models (`gpt-6-luna`, `claude-haiku-5-5`, `deepseek-flash`) score competitively on conversational fluency; general customer/assistant chat rarely justifies Tier 1 pricing unless deep domain synthesis is required.

### 2. `classification/extraction`
- **Tier 1 (Frontier):** `gpt-6.3-astra`, `claude-fable-5-2`, `gemini-4-carbon`
- **Tier 2 (Good Enough):** `gpt-6.2-sol`, `claude-sonnet-5-5`, `gemini-4-hydrogen`, `deepseek-v4-pro`, `mistral-large-4`, `qwen/qwen3.8-27b`
- **Tier 3 (Cheapest That Works):** `gpt-6-luna`, `claude-haiku-5-5`, `gemini-3.5-flash-lite`, `deepseek-flash`, `mistral-small-4`, `ministral-3-3b`, `openai/gpt-oss-120b`, `openai/gpt-oss-20b`
- **Evidence & Judgment:** Engineering judgment — bounded schema extraction and intent/sentiment routing are constrained tasks where Tier 3 models (`gpt-6-luna`, `claude-haiku-5-5`, `ministral-3-3b`, `openai/gpt-oss-20b`) achieve production-grade JSON adherence at 20x–80x lower cost than frontier models.

### 3. `summarisation`
- **Tier 1 (Frontier):** `gpt-6.3-astra`, `claude-fable-5-2`, `gemini-4-carbon`
- **Tier 2 (Good Enough):** `gpt-6.2-sol`, `claude-sonnet-5-5`, `gemini-4-hydrogen`, `deepseek-v4-pro`, `mistral-large-4`, `qwen/qwen3.8-27b`, `openai/gpt-oss-120b`
- **Tier 3 (Cheapest That Works):** `gpt-6-luna`, `claude-haiku-5-5`, `gemini-3.5-flash-lite`, `deepseek-flash`, `mistral-small-4`, `openai/gpt-oss-20b`
- **Evidence & Judgment:** Summarisation is input-heavy and synthesis-driven; LiveBench Data Analysis & Research scores show Tier 3 models (`deepseek-flash` at 79.4 Data Analysis / 82.4 Research, `gpt-6-luna` at 73.4 Data Analysis) handle standard document summaries well, while very dense multi-source synthesis steps up to Tier 2 (`gemini-4-hydrogen`, `gpt-6.2-sol`).

### 4. `code generation`
- **Tier 1 (Frontier):** `gpt-6.3-astra`, `claude-fable-5-2`, `gemini-4-carbon`, `deepseek-v4-pro`
- **Tier 2 (Good Enough):** `gpt-6.2-sol`, `claude-sonnet-5-5`, `gemini-4-hydrogen`, `deepseek-flash`, `mistral-large-4`, `qwen/qwen3.8-27b`, `openai/gpt-oss-120b`
- **Tier 3 (Cheapest That Works):** `gpt-6-luna`, `claude-haiku-5-5`, `gemini-3.5-flash-lite`, `mistral-small-4`, `openai/gpt-oss-20b`
- **Evidence & Judgment:** On LiveBench 2.0 Coding and SWE-bench-Live, `claude-fable-5-2` (#1 Arena Coding Index), `gpt-6.3-astra`, and `gemini-4-carbon` lead complex multi-file engineering, while `gpt-6.2-sol` (83.7 LiveBench Coding), `deepseek-flash` (81.1 LiveBench Coding), and `mistral-large-4` (79.4) serve as strong Tier 2 defaults for single-file generation and tests.

### 5. `RAG/Q&A`
- **Tier 1 (Frontier):** `gpt-6.3-astra`, `claude-fable-5-2`, `gemini-4-carbon`
- **Tier 2 (Good Enough):** `gpt-6.2-sol`, `claude-sonnet-5-5`, `gemini-4-hydrogen`, `deepseek-v4-pro`, `mistral-large-4`, `qwen/qwen3.8-27b`, `openai/gpt-oss-120b`
- **Tier 3 (Cheapest That Works):** `gpt-6-luna`, `claude-haiku-5-5`, `gemini-3.5-flash-lite`, `deepseek-flash`, `mistral-small-4`
- **Evidence & Judgment:** Engineering judgment — grounded Q&A relies on faithfulness to retrieved context rather than open-ended world knowledge. Tier 2 models (`gemini-4-hydrogen`, `gpt-6.2-sol`, `claude-sonnet-5-5`) balance citation accuracy and hallucination resistance, while Tier 3 models (`claude-haiku-5-5`, `deepseek-flash`, `gemini-3.5-flash-lite`) handle high-volume FAQ retrieval cleanly.

### 6. `agentic/multi-step`
- **Tier 1 (Frontier):** `gpt-6.3-astra`, `claude-fable-5-2`, `gemini-4-carbon`
- **Tier 2 (Good Enough):** `gpt-6.2-sol`, `claude-sonnet-5-5`, `gemini-4-hydrogen`, `deepseek-v4-pro`
- **Tier 3 (Cheapest That Works):** `deepseek-flash`, `claude-haiku-5-5` (only for rigid, 2-step deterministic tool flows)
- **Evidence & Judgment:** LiveBench 2.0 Agentic scores show the sharpest quality drop-off between frontier models (`claude-fable-5-2` at 82.9, `gpt-6.3-astra` at 74.4, `gemini-4-carbon` at 71.8) and small models (`gpt-6-luna` at 24.7, `qwen3.8-27b` at 15.9). Because multi-step tool errors compound across turns, TokenLedger defaults to keeping agentic workflows in Tier 1 or Tier 2 unless the user explicitly selects "Cheapest that works." 