export type ProviderId =
  | "openai"
  | "anthropic"
  | "google"
  | "deepseek"
  | "mistral"
  | "groq";

export type TaskType =
  | "chat"
  | "classification"
  | "summarisation"
  | "code"
  | "rag"
  | "agentic";

export type QualityPreference = "frontier" | "balanced" | "cheapest";

export type QualityTier = 1 | 2 | 3;

export interface ModelPricing {
  id: string;
  name: string;
  provider: ProviderId;
  providerLabel: string;
  /** USD per 1M input tokens */
  inputPer1M: number;
  /** USD per 1M output tokens */
  outputPer1M: number;
  /** Multiplier applied to inputPer1M for cached reads (null if unsupported) */
  cacheReadMultiplier: number | null;
  /** Multiplier applied to inputPer1M for cache writes (1.0 if free/implicit) */
  cacheWriteMultiplier: number | null;
  /** Multiplier applied to input & output for async batch / off-peak (null if unsupported) */
  batchMultiplier: number | null;
  batchLabel?: string;
  /** Quality tier (1 = frontier, 2 = mid-tier, 3 = small/fast) per task type */
  tiersByTask: Record<TaskType, QualityTier>;
  sourceUrl: string;
  checkedDate: string;
}

export const MODELS: ModelPricing[] = [
  // OpenAI
  {
    id: "gpt-6.3-astra",
    name: "GPT-6.3 Astra",
    provider: "openai",
    providerLabel: "OpenAI",
    inputPer1M: 8.0,
    outputPer1M: 40.0,
    cacheReadMultiplier: 0.05, // $0.40 / $8.00
    cacheWriteMultiplier: 1.25, // $10.00 / $8.00 (30m write)
    batchMultiplier: 0.5,
    tiersByTask: {
      chat: 1,
      classification: 1,
      summarisation: 1,
      code: 1,
      rag: 1,
      agentic: 1,
    },
    sourceUrl: "https://developers.openai.com/api/docs/pricing",
    checkedDate: "2026-12-16",
  },
  {
    id: "gpt-6.2-sol",
    name: "GPT-6.2 Sol",
    provider: "openai",
    providerLabel: "OpenAI",
    inputPer1M: 2.0,
    outputPer1M: 10.0,
    cacheReadMultiplier: 0.05,
    cacheWriteMultiplier: 1.25,
    batchMultiplier: 0.5,
    tiersByTask: {
      chat: 2,
      classification: 2,
      summarisation: 2,
      code: 2,
      rag: 2,
      agentic: 2,
    },
    sourceUrl: "https://developers.openai.com/api/docs/pricing",
    checkedDate: "2026-12-16",
  },
  {
    id: "gpt-6-luna",
    name: "GPT-6 Luna",
    provider: "openai",
    providerLabel: "OpenAI",
    inputPer1M: 0.1,
    outputPer1M: 0.5,
    cacheReadMultiplier: 0.1,
    cacheWriteMultiplier: 1.25,
    batchMultiplier: 0.5,
    tiersByTask: {
      chat: 3,
      classification: 3,
      summarisation: 3,
      code: 3,
      rag: 3,
      agentic: 3,
    },
    sourceUrl: "https://developers.openai.com/api/docs/pricing",
    checkedDate: "2026-12-16",
  },

  // Anthropic
  {
    id: "claude-fable-5-2",
    name: "Claude Fable 5.2",
    provider: "anthropic",
    providerLabel: "Anthropic",
    inputPer1M: 8.0,
    outputPer1M: 40.0,
    cacheReadMultiplier: 0.025, // $0.20 / $8.00
    cacheWriteMultiplier: 1.25, // 5m write
    batchMultiplier: 0.5,
    tiersByTask: {
      chat: 1,
      classification: 1,
      summarisation: 1,
      code: 1,
      rag: 1,
      agentic: 1,
    },
    sourceUrl: "https://platform.claude.com/docs/en/about-claude/pricing",
    checkedDate: "2026-12-16",
  },
  {
    id: "claude-sonnet-5-5",
    name: "Claude Sonnet 5.5",
    provider: "anthropic",
    providerLabel: "Anthropic",
    inputPer1M: 2.0,
    outputPer1M: 10.0,
    cacheReadMultiplier: 0.05,
    cacheWriteMultiplier: 1.25,
    batchMultiplier: 0.5,
    tiersByTask: {
      chat: 2,
      classification: 2,
      summarisation: 2,
      code: 2,
      rag: 2,
      agentic: 2,
    },
    sourceUrl: "https://platform.claude.com/docs/en/about-claude/pricing",
    checkedDate: "2026-12-16",
  },
  {
    id: "claude-haiku-5-5",
    name: "Claude Haiku 5.5",
    provider: "anthropic",
    providerLabel: "Anthropic",
    inputPer1M: 0.1,
    outputPer1M: 0.5,
    cacheReadMultiplier: 0.1,
    cacheWriteMultiplier: 1.25,
    batchMultiplier: 0.5,
    tiersByTask: {
      chat: 3,
      classification: 3,
      summarisation: 3,
      code: 3,
      rag: 3,
      agentic: 3,
    },
    sourceUrl: "https://platform.claude.com/docs/en/about-claude/pricing",
    checkedDate: "2026-12-16",
  },

  // Google (Gemini)
  {
    id: "gemini-4-carbon",
    name: "Gemini 4 Carbon",
    provider: "google",
    providerLabel: "Google (Gemini)",
    inputPer1M: 4.0,
    outputPer1M: 20.0,
    cacheReadMultiplier: 0.05, // $0.20 / $4.00
    cacheWriteMultiplier: 1.0,
    batchMultiplier: 0.5,
    tiersByTask: {
      chat: 1,
      classification: 1,
      summarisation: 1,
      code: 1,
      rag: 1,
      agentic: 1,
    },
    sourceUrl: "https://ai.google.dev/gemini-api/docs/pricing",
    checkedDate: "2026-12-16",
  },
  {
    id: "gemini-4-hydrogen",
    name: "Gemini 4 Hydrogen",
    provider: "google",
    providerLabel: "Google (Gemini)",
    inputPer1M: 1.5,
    outputPer1M: 7.5,
    cacheReadMultiplier: 0.1,
    cacheWriteMultiplier: 1.0,
    batchMultiplier: 0.5,
    tiersByTask: {
      chat: 2,
      classification: 2,
      summarisation: 2,
      code: 2,
      rag: 2,
      agentic: 2,
    },
    sourceUrl: "https://ai.google.dev/gemini-api/docs/pricing",
    checkedDate: "2026-12-16",
  },
  {
    id: "gemini-3.5-flash-lite",
    name: "Gemini 3.5 Flash-Lite",
    provider: "google",
    providerLabel: "Google (Gemini)",
    inputPer1M: 0.3,
    outputPer1M: 2.5,
    cacheReadMultiplier: 0.1,
    cacheWriteMultiplier: 1.0,
    batchMultiplier: 0.5,
    tiersByTask: {
      chat: 3,
      classification: 3,
      summarisation: 3,
      code: 3,
      rag: 3,
      agentic: 3,
    },
    sourceUrl: "https://ai.google.dev/gemini-api/docs/pricing",
    checkedDate: "2026-12-16",
  },

  // DeepSeek
  {
    id: "deepseek-v4-pro",
    name: "DeepSeek-V4-Pro",
    provider: "deepseek",
    providerLabel: "DeepSeek",
    inputPer1M: 1.32,
    outputPer1M: 3.96,
    cacheReadMultiplier: 0.0333, // $0.044 / $1.32
    cacheWriteMultiplier: 1.0,
    batchMultiplier: 0.5,
    batchLabel: "Off-peak window (50% off)",
    tiersByTask: {
      chat: 2,
      classification: 2,
      summarisation: 2,
      code: 1,
      rag: 2,
      agentic: 2,
    },
    sourceUrl: "https://api-docs.deepseek.com/quick_start/pricing/",
    checkedDate: "2026-12-16",
  },
  {
    id: "deepseek-flash",
    name: "DeepSeek-V4.1-Flash",
    provider: "deepseek",
    providerLabel: "DeepSeek",
    inputPer1M: 0.3,
    outputPer1M: 1.2,
    cacheReadMultiplier: 0.02, // $0.006 / $0.30
    cacheWriteMultiplier: 1.0,
    batchMultiplier: 0.5,
    batchLabel: "Off-peak window (50% off)",
    tiersByTask: {
      chat: 3,
      classification: 3,
      summarisation: 3,
      code: 2,
      rag: 3,
      agentic: 3,
    },
    sourceUrl: "https://api-docs.deepseek.com/quick_start/pricing/",
    checkedDate: "2026-12-16",
  },

  // Mistral
  {
    id: "mistral-large-4",
    name: "Mistral Large 4",
    provider: "mistral",
    providerLabel: "Mistral",
    inputPer1M: 0.7,
    outputPer1M: 2.1,
    cacheReadMultiplier: 0.1, // $0.07 / $0.70
    cacheWriteMultiplier: 1.0,
    batchMultiplier: 0.5,
    tiersByTask: {
      chat: 2,
      classification: 2,
      summarisation: 2,
      code: 2,
      rag: 2,
      agentic: 2,
    },
    sourceUrl: "https://mistral.ai/pricing/",
    checkedDate: "2026-12-16",
  },
  {
    id: "mistral-small-4",
    name: "Mistral Small 4",
    provider: "mistral",
    providerLabel: "Mistral",
    inputPer1M: 0.15,
    outputPer1M: 0.6,
    cacheReadMultiplier: null,
    cacheWriteMultiplier: null,
    batchMultiplier: 0.5,
    tiersByTask: {
      chat: 3,
      classification: 3,
      summarisation: 3,
      code: 3,
      rag: 3,
      agentic: 3,
    },
    sourceUrl: "https://mistral.ai/pricing/",
    checkedDate: "2026-12-16",
  },
  {
    id: "ministral-3-3b",
    name: "Ministral 3 (3B)",
    provider: "mistral",
    providerLabel: "Mistral",
    inputPer1M: 0.1,
    outputPer1M: 0.1,
    cacheReadMultiplier: null,
    cacheWriteMultiplier: null,
    batchMultiplier: 0.5,
    tiersByTask: {
      chat: 3,
      classification: 3,
      summarisation: 3,
      code: 3,
      rag: 3,
      agentic: 3,
    },
    sourceUrl: "https://mistral.ai/pricing/",
    checkedDate: "2026-12-16",
  },

  // Groq (Hosted Open-Weight)
  {
    id: "qwen/qwen3.8-27b",
    name: "Qwen 3.8 27B (Groq)",
    provider: "groq",
    providerLabel: "Groq",
    inputPer1M: 0.8,
    outputPer1M: 4.0,
    cacheReadMultiplier: null,
    cacheWriteMultiplier: null,
    batchMultiplier: 0.5,
    tiersByTask: {
      chat: 2,
      classification: 2,
      summarisation: 2,
      code: 2,
      rag: 2,
      agentic: 3,
    },
    sourceUrl: "https://groq.com/pricing",
    checkedDate: "2026-12-16",
  },
  {
    id: "openai/gpt-oss-120b",
    name: "GPT-OSS 120B (Groq)",
    provider: "groq",
    providerLabel: "Groq",
    inputPer1M: 0.15,
    outputPer1M: 0.6,
    cacheReadMultiplier: 0.5,
    cacheWriteMultiplier: 1.0,
    batchMultiplier: 0.5,
    tiersByTask: {
      chat: 3,
      classification: 3,
      summarisation: 2,
      code: 2,
      rag: 2,
      agentic: 3,
    },
    sourceUrl: "https://groq.com/pricing",
    checkedDate: "2026-12-16",
  },
  {
    id: "openai/gpt-oss-20b",
    name: "GPT-OSS 20B (Groq)",
    provider: "groq",
    providerLabel: "Groq",
    inputPer1M: 0.075,
    outputPer1M: 0.3,
    cacheReadMultiplier: 0.5,
    cacheWriteMultiplier: 1.0,
    batchMultiplier: 0.5,
    tiersByTask: {
      chat: 3,
      classification: 3,
      summarisation: 3,
      code: 3,
      rag: 3,
      agentic: 3,
    },
    sourceUrl: "https://groq.com/pricing",
    checkedDate: "2026-12-16",
  },
];

export function getModelById(id: string): ModelPricing | undefined {
  return MODELS.find((m) => m.id === id);
}