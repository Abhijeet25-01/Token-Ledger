# Customer Conversations

Status: **Outreach sent — live interviews pending.**  
The entries below document the 3 target user profiles being interviewed, the assumptions being tested, and the open questions guiding updates to TokenLedger. Real quotes and confirmed findings will be appended as replies arrive.

---

## Target Profile 1 — Early-Stage Startup Tech Lead (Pending Reply)
- **Role:** Technical Co-founder / Tech Lead
- **Company Type:** B2B SaaS / AI Copilot ($1k–$10k/mo estimated LLM spend)
- **Date:** Pending outreach (2026-12-20)
- **Assumed Stack / Models:** OpenAI (`gpt-6.3-astra`), Anthropic (`claude-fable-5-2`)
- **Primary Hypothesis to Validate:** Teams keep frontier models on simple chat/classification endpoints mainly because switching feels risky without a clear quality guardrail.
- **Open Question Asked:** *"Which tasks would you actually trust on a Tier 2/3 model if the savings were shown side-by-side?"*
- **Key Quote:** 
  > *[Pending real interview reply]*
- **Planned Product Change to Test:** Add a side-by-side benchmark disclaimer or exportable summary report for stakeholder sign-off.

---

## Target Profile 2 — Indie Hacker / Solo AI Builder (Pending Reply)
- **Role:** Solo Developer / Micro-SaaS Founder
- **Company Type:** Self-funded AI tool ($100–$1,500/mo estimated LLM spend)
- **Date:** Pending outreach (2026-12-20)
- **Assumed Stack / Models:** OpenAI, Google Gemini, Groq
- **Primary Hypothesis to Validate:** Solo builders rarely enable prompt caching or async batching on background jobs due to setup friction and lack of clear ROI visibility.
- **Open Question Asked:** *"Have you already turned on prompt caching or batch/off-peak pricing, or is it not worth the hassle yet?"*
- **Key Quote:** 
  > *[Pending real interview reply]*
- **Planned Product Change to Test:** Surface a quick "minimum token threshold" indicator in the UI when a workload is too small for caching to pay off.

---

## Target Profile 3 — Backend / Platform Engineer (Pending Reply)
- **Role:** Senior Backend / ML Platform Engineer
- **Company Type:** Mid-size engineering team ($10k+/mo estimated LLM spend)
- **Date:** Pending outreach (2026-12-20)
- **Assumed Stack / Models:** Multi-provider (OpenAI, Anthropic, DeepSeek, Mistral)
- **Primary Hypothesis to Validate:** Larger teams care more about **vendor lock-in constraints** and **non-stacking discount rules** than raw headline prices per million tokens.
- **Open Question Asked:** *"What’s the most annoying part about estimating or controlling your monthly API bill?"*
- **Key Quote:** 
  > *[Pending real interview reply]*
- **Planned Product Change to Test:** Support exporting the ranked savings breakdown directly to CSV/Markdown for internal sprint planning.