import { WorkloadInput } from "./cost-engine";

export interface SamplePreset {
  id: string;
  label: string;
  description: string;
  workloads: WorkloadInput[];
}

export const SAMPLE_PRESETS: SamplePreset[] = [
  {
    id: "saas-copilot",
    label: "B2B SaaS Copilot",
    description:
      "Frontier chat + RAG Q&A + background ticket classification where caching and routing cut spend sharply.",
    workloads: [
      {
        id: "preset-chat",
        name: "In-App Customer Copilot",
        currentModelId: "gpt-6.3-astra",
        taskType: "chat",
        monthlyRequests: 250_000,
        avgInputTokens: 2_400,
        avgOutputTokens: 450,
        cacheablePrefixRatio: 0.65,
        cachingEnabled: false,
        latencySensitive: true,
        batchEnabled: false,
      },
      {
        id: "preset-rag",
        name: "Docs & Policy RAG Search",
        currentModelId: "claude-fable-5-2",
        taskType: "rag",
        monthlyRequests: 180_000,
        avgInputTokens: 5_000,
        avgOutputTokens: 350,
        cacheablePrefixRatio: 0.7,
        cachingEnabled: false,
        latencySensitive: true,
        batchEnabled: false,
      },
      {
        id: "preset-classify",
        name: "Nightly Support Triage",
        currentModelId: "gpt-6.2-sol",
        taskType: "classification",
        monthlyRequests: 400_000,
        avgInputTokens: 900,
        avgOutputTokens: 80,
        cacheablePrefixRatio: 0.4,
        cachingEnabled: false,
        latencySensitive: false,
        batchEnabled: false,
      },
    ],
  },
  {
    id: "dev-agent-pipeline",
    label: "Coding & Agentic Workflow",
    description:
      "Multi-step agentic runs plus code generation and nightly PR summarisation.",
    workloads: [
      {
        id: "preset-agent",
        name: "Repo Investigation Agent",
        currentModelId: "claude-fable-5-2",
        taskType: "agentic",
        monthlyRequests: 40_000,
        avgInputTokens: 8_000,
        avgOutputTokens: 1_500,
        cacheablePrefixRatio: 0.5,
        cachingEnabled: false,
        latencySensitive: true,
        batchEnabled: false,
      },
      {
        id: "preset-code",
        name: "Unit Test & Snippet Generator",
        currentModelId: "gpt-6.3-astra",
        taskType: "code",
        monthlyRequests: 120_000,
        avgInputTokens: 1_800,
        avgOutputTokens: 700,
        cacheablePrefixRatio: 0.35,
        cachingEnabled: false,
        latencySensitive: true,
        batchEnabled: false,
      },
      {
        id: "preset-summary",
        name: "Daily Release Digest",
        currentModelId: "gemini-4-carbon",
        taskType: "summarisation",
        monthlyRequests: 30_000,
        avgInputTokens: 6_500,
        avgOutputTokens: 600,
        cacheablePrefixRatio: 0.3,
        cachingEnabled: false,
        latencySensitive: false,
        batchEnabled: false,
      },
    ],
  },
];

export const SAMPLE_CSV = `name,currentModelId,taskType,monthlyRequests,avgInputTokens,avgOutputTokens,cacheablePrefixRatio,cachingEnabled,latencySensitive,batchEnabled
Support Triage,gpt-6.3-astra,classification,300000,1200,120,0.5,false,false,false
Knowledge Base Q&A,claude-fable-5-2,rag,150000,4500,400,0.75,false,true,false`;