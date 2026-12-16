## OpenAI
- gpt-6.3-astra (flagship): input $8.00 / output $40.00 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
- gpt-6.2-sol (mid-tier): input $2.00 / output $10.00 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
- gpt-6-luna (smallest): input $0.10 / output $0.50 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
- Prompt caching: cached input $0.40 / $0.10 / $0.01 per 1M tokens (5% of base input); 30m cache write 1.25x input ($10.00 / $2.50 / $0.125), 12h cache write 2.5x input ($20.00 / $5.00 / $0.25) — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
- Batch pricing: 50% off Standard input/output rates (e.g., gpt-6.3-astra $4.00 / $20.00, gpt-6.2-sol $1.00 / $5.00, gpt-6-luna $0.05 / $0.25 per 1M tokens) — https://developers.openai.com/api/docs/pricing — checked 2026-12-16

## Anthropic
- claude-fable-5-2 (flagship): input $8.00 / output $40.00 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
- claude-sonnet-5-5 (mid-tier): input $2.00 / output $10.00 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
- claude-haiku-5-5 (smallest, <=100k prompt): input $0.10 / output $0.50 per 1M tokens ($0.50 / $2.50 over 100k) — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
- Prompt caching: 5m write 1.25x input ($10.00 / $2.50 / $0.125), 1h write 2.0x input ($16.00 / $4.00 / $0.20), cache read $0.20 (0.025x on Fable 5.2) / $0.10 (0.05x on Sonnet 5.5) / $0.01 (0.1x on Haiku 5.5) per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
- Batch pricing: 50% off base input/output rates ($4.00/$20.00, $1.00/$5.00, $0.05/$0.25 per 1M tokens) — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16

## Google (Gemini)
- gemini-4-carbon (flagship): input $4.00 / output $20.00 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
- gemini-4-hydrogen (mid-tier): input $1.50 / output $7.50 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
- gemini-3.5-flash-lite (smallest): input $0.30 / output $2.50 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
- Prompt caching: gemini-4-carbon implicit cache read $0.20 per 1M tokens; Flash models context cache read ~0.1x base input plus hourly storage — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
- Batch pricing: 50% off Standard input/output rates via Gemini Batch API — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16

## DeepSeek
- deepseek-v4-pro (flagship, DeepSeek-V4-Pro-0813): peak input $1.32 / output $3.96 per 1M tokens (off-peak input $0.66 / output $1.98) — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-16
- deepseek-flash (mid-tier / smallest, DeepSeek-V4.1-Flash-1214, supports thinking & non-thinking modes): peak input $0.30 / output $1.20 per 1M tokens (off-peak input $0.15 / output $0.60) — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-16
- Note on model count: DeepSeek's current V4 API consolidates legacy chat/reasoner aliases into these two models (using thinking mode toggles instead of a separate third SKU) — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-16
- Prompt caching (automatic): deepseek-v4-pro cache hit $0.044 peak / $0.022 off-peak per 1M tokens (~96.7% off cache miss); deepseek-flash cache hit $0.006 peak / $0.003 off-peak per 1M tokens (98% off cache miss) — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-16
- Batch / Off-peak pricing: No separate async Batch API; instead offers 50% off-peak discount outside 01:00–04:00 and 06:00–10:00 UTC Mon–Fri (full weekends and Chinese public holidays are off-peak) — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-16

## Mistral
- mistral-large-4 (flagship): input $0.70 / output $2.10 per 1M tokens — https://mistral.ai/pricing/ — checked 2026-12-16
- mistral-small-4 (mid-tier): input $0.15 / output $0.60 per 1M tokens — https://mistral.ai/pricing/ — checked 2026-12-16
- ministral-3-3b (smallest): input $0.10 / output $0.10 per 1M tokens — https://mistral.ai/pricing/ — checked 2026-12-16
- Prompt caching: cached input $0.07 per 1M tokens on mistral-large-4 (10% of standard input rate; not listed on Small 4 / Ministral 3) — https://mistral.ai/pricing/ — checked 2026-12-16
- Batch pricing: 50% off Standard input/output rates via Mistral Batch API (24-hour completion window) — https://mistral.ai/pricing/ — checked 2026-12-16

## Groq (Hosted Open-Weight)
- qwen/qwen3.8-27b (flagship): input $0.80 / output $4.00 per 1M tokens — https://groq.com/pricing — checked 2026-12-16
- openai/gpt-oss-120b (mid-tier): input $0.15 / output $0.60 per 1M tokens (or $0.33 / $0.71 depending on endpoint tier) — https://groq.com/pricing — checked 2026-12-16
- openai/gpt-oss-20b (smallest): input $0.075 / output $0.30 per 1M tokens (or $0.17 / $0.36 depending on endpoint tier) — https://groq.com/pricing — checked 2026-12-16
- Prompt caching: 50% discount on cached input tokens for GPT-OSS 120B and GPT-OSS 20B (automatic prefix caching; not supported on Qwen3.8 27B) — https://groq.com/pricing — checked 2026-12-16
- Batch pricing: 50% off synchronous input/output rates via Groq Batch API (does not stack with prompt caching) — https://groq.com/pricing — checked 2026-12-16