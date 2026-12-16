import { z } from "zod";
import {
  MODELS,
  ModelPricing,
  QualityPreference,
  QualityTier,
  TaskType,
  getModelById,
} from "./pricing";

export const WorkloadInputSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1, "Workload name is required"),
  currentModelId: z.string().min(1, "Model ID is required"),
  taskType: z.enum([
    "chat",
    "classification",
    "summarisation",
    "code",
    "rag",
    "agentic",
  ]),
  monthlyRequests: z.number().nonnegative("Requests must be >= 0"),
  avgInputTokens: z.number().nonnegative("Input tokens must be >= 0"),
  avgOutputTokens: z.number().nonnegative("Output tokens must be >= 0"),
  /** Fraction (0 to 0.95) of input tokens that are shared prefix / reusable context */
  cacheablePrefixRatio: z.number().min(0).max(0.95).default(0),
  /** Whether prompt caching is already turned on in production */
  cachingEnabled: z.boolean().default(false),
  /** Whether workload requires real-time synchronous responses */
  latencySensitive: z.boolean().default(true),
  /** Whether async Batch API / off-peak scheduling is already used */
  batchEnabled: z.boolean().default(false),
});

export type WorkloadInput = z.infer<typeof WorkloadInputSchema>;

export const AnalysisRequestSchema = z.object({
  workloads: z.array(WorkloadInputSchema).min(1, "At least one workload is required"),
  qualityPreference: z.enum(["frontier", "balanced", "cheapest"]).default("balanced"),
  /** Optional provider lock-in constraint; empty array allows all providers */
  allowedProviders: z
    .array(z.enum(["openai", "anthropic", "google", "deepseek", "mistral", "groq"]))
    .optional(),
});

export type AnalysisRequest = z.infer<typeof AnalysisRequestSchema>;

export interface CostBreakdown {
  inputCost: number;
  outputCost: number;
  totalMonthlyCost: number;
  totalInputTokens: number;
  totalOutputTokens: number;
}

export interface Recommendation {
  id: string;
  workloadId: string;
  workloadName: string;
  lever: "model-routing" | "prompt-caching" | "batch-api";
  title: string;
  currentState: string;
  proposedState: string;
  monthlySavings: number;
  savingsPercent: number;
  confidence: "high" | "medium";
  tradeOff: string;
  sourceUrl: string;
}

export interface WorkloadAnalysis {
  workload: WorkloadInput;
  currentModel: ModelPricing;
  baseline: CostBreakdown;
  optimizedModel: ModelPricing;
  optimizedUseCaching: boolean;
  optimizedUseBatch: boolean;
  optimizedCost: CostBreakdown;
  monthlySavings: number;
  savingsPercent: number;
  recommendations: Recommendation[];
}

export interface PortfolioAnalysis {
  baselineMonthlyTotal: number;
  optimizedMonthlyTotal: number;
  totalMonthlySavings: number;
  totalAnnualSavings: number;
  totalSavingsPercent: number;
  workloads: WorkloadAnalysis[];
  rankedRecommendations: Recommendation[];
}

const MAX_TIER_BY_PREFERENCE: Record<QualityPreference, QualityTier> = {
  frontier: 1,
  balanced: 2,
  cheapest: 3,
};

/**
 * Calculates deterministic monthly USD cost for a single workload on a given model and config.
 */
export function calculateWorkloadCost(
  workload: WorkloadInput,
  model: ModelPricing,
  options?: {
    useCaching?: boolean;
    useBatch?: boolean;
  }
): CostBreakdown {
  const useCaching = options?.useCaching ?? workload.cachingEnabled;
  const useBatch = options?.useBatch ?? workload.batchEnabled;

  const totalInputTokens = workload.monthlyRequests * workload.avgInputTokens;
  const totalOutputTokens = workload.monthlyRequests * workload.avgOutputTokens;

  if (totalInputTokens === 0 && totalOutputTokens === 0) {
    return {
      inputCost: 0,
      outputCost: 0,
      totalMonthlyCost: 0,
      totalInputTokens: 0,
      totalOutputTokens: 0,
    };
  }

  // Groq explicitly documents that batch discount and prompt caching do not stack.
  const canStackBatchAndCache = model.provider !== "groq";
  const applyBatch = useBatch && model.batchMultiplier !== null;
  const applyCache =
    useCaching &&
    model.cacheReadMultiplier !== null &&
    workload.cacheablePrefixRatio > 0 &&
    (!applyBatch || canStackBatchAndCache);

  const batchFactor = applyBatch && model.batchMultiplier !== null ? model.batchMultiplier : 1;

  let effectiveInputPer1M = model.inputPer1M * batchFactor;

  if (applyCache && model.cacheReadMultiplier !== null) {
    // Assume ~95% cache hit rate on the cacheable prefix and ~5% amortized cache writes
    const hitFraction = workload.cacheablePrefixRatio * 0.95;
    const writeFraction = workload.cacheablePrefixRatio * 0.05;
    const uncachedFraction = Math.max(0, 1 - hitFraction - writeFraction);

    const writeMult = model.cacheWriteMultiplier ?? 1.0;
    const readMult = model.cacheReadMultiplier;

    effectiveInputPer1M =
      model.inputPer1M *
      batchFactor *
      (uncachedFraction + hitFraction * readMult + writeFraction * writeMult);
  }

  const effectiveOutputPer1M = model.outputPer1M * batchFactor;

  const inputCost = (totalInputTokens / 1_000_000) * effectiveInputPer1M;
  const outputCost = (totalOutputTokens / 1_000_000) * effectiveOutputPer1M;

  return {
    inputCost: roundUsd(inputCost),
    outputCost: roundUsd(outputCost),
    totalMonthlyCost: roundUsd(inputCost + outputCost),
    totalInputTokens,
    totalOutputTokens,
  };
}

/**
 * Selects the lowest-cost model that satisfies the required quality tier for a given task.
 */
export function selectBestModelForTask(
  workload: WorkloadInput,
  qualityPreference: QualityPreference,
  allowedProviders?: string[]
): ModelPricing | undefined {
  const maxTier = MAX_TIER_BY_PREFERENCE[qualityPreference];

  const eligible = MODELS.filter((m) => {
    if (allowedProviders && allowedProviders.length > 0 && !allowedProviders.includes(m.provider)) {
      return false;
    }
    return m.tiersByTask[workload.taskType] <= maxTier;
  });

  if (eligible.length === 0) return undefined;

  // Rank eligible models by estimated monthly cost on this exact workload shape
  return eligible.sort((a, b) => {
    const costA = calculateWorkloadCost(workload, a, {
      useCaching: workload.cachingEnabled,
      useBatch: workload.batchEnabled,
    }).totalMonthlyCost;
    const costB = calculateWorkloadCost(workload, b, {
      useCaching: workload.cachingEnabled,
      useBatch: workload.batchEnabled,
    }).totalMonthlyCost;
    return costA - costB;
  })[0];
}

/**
 * Analyzes an entire workload portfolio and produces ranked, non-overlapping savings levers.
 */
export function analyzePortfolio(rawRequest: unknown): PortfolioAnalysis {
  const request = AnalysisRequestSchema.parse(rawRequest);

  const workloadAnalyses: WorkloadAnalysis[] = request.workloads.map((workload) => {
    const currentModel = getModelById(workload.currentModelId);
    if (!currentModel) {
      throw new Error(`Unknown model ID: "${workload.currentModelId}"`);
    }

    const baseline = calculateWorkloadCost(workload, currentModel);
    const recommendations: Recommendation[] = [];

    // 1. Evaluate Model Routing lever
    const candidateModel =
      selectBestModelForTask(
        workload,
        request.qualityPreference,
        request.allowedProviders
      ) ?? currentModel;

    const optimizedModel =
      calculateWorkloadCost(workload, candidateModel).totalMonthlyCost <
      baseline.totalMonthlyCost - 0.01
        ? candidateModel
        : currentModel;

    if (optimizedModel.id !== currentModel.id) {
      const routedCost = calculateWorkloadCost(workload, optimizedModel);
      const savings = roundUsd(baseline.totalMonthlyCost - routedCost.totalMonthlyCost);
      if (savings > 0) {
        recommendations.push({
          id: `${workload.id}-routing`,
          workloadId: workload.id,
          workloadName: workload.name,
          lever: "model-routing",
          title: `Route "${workload.name}" from ${currentModel.name} to ${optimizedModel.name}`,
          currentState: `${currentModel.name} (Tier ${currentModel.tiersByTask[workload.taskType]})`,
          proposedState: `${optimizedModel.name} (Tier ${optimizedModel.tiersByTask[workload.taskType]})`,
          monthlySavings: savings,
          savingsPercent: calcPercent(savings, baseline.totalMonthlyCost),
          confidence:
            workload.taskType === "agentic" && request.qualityPreference === "cheapest"
              ? "medium"
              : "high",
          tradeOff: buildRoutingTradeOff(workload.taskType, currentModel, optimizedModel),
          sourceUrl: optimizedModel.sourceUrl,
        });
      }
    }

    // 2. Evaluate Prompt Caching lever (measured on the target model)
    const afterRoutingCost = calculateWorkloadCost(workload, optimizedModel, {
      useCaching: workload.cachingEnabled,
      useBatch: workload.batchEnabled,
    });

    const shouldEnableCaching =
      !workload.cachingEnabled &&
      optimizedModel.cacheReadMultiplier !== null &&
      workload.cacheablePrefixRatio >= 0.25 &&
      workload.avgInputTokens >= 1024;

    if (shouldEnableCaching) {
      const withCachingCost = calculateWorkloadCost(workload, optimizedModel, {
        useCaching: true,
        useBatch: workload.batchEnabled,
      });
      const savings = roundUsd(
        afterRoutingCost.totalMonthlyCost - withCachingCost.totalMonthlyCost
      );
      if (savings > 0.5) {
        recommendations.push({
          id: `${workload.id}-caching`,
          workloadId: workload.id,
          workloadName: workload.name,
          lever: "prompt-caching",
          title: `Enable prompt caching on "${workload.name}" (${Math.round(
            workload.cacheablePrefixRatio * 100
          )}% shared prefix)`,
          currentState: "Uncached input tokens on every request",
          proposedState: `Cached prefix reads at ${Math.round(
            (optimizedModel.cacheReadMultiplier ?? 0.1) * 100
          )}% of base input rate`,
          monthlySavings: savings,
          savingsPercent: calcPercent(savings, baseline.totalMonthlyCost),
          confidence: "high",
          tradeOff:
            "Requires keeping system instructions and static RAG context byte-identical at the start of the prompt; low-traffic bursts below cache TTL (~5–30m) incur a small 1.25x write premium.",
          sourceUrl: optimizedModel.sourceUrl,
        });
      }
    }

    const optimizedUseCaching = workload.cachingEnabled || shouldEnableCaching;

    // 3. Evaluate Batch / Off-Peak lever
    const afterCachingCost = calculateWorkloadCost(workload, optimizedModel, {
      useCaching: optimizedUseCaching,
      useBatch: workload.batchEnabled,
    });

    const shouldEnableBatch =
      !workload.latencySensitive &&
      !workload.batchEnabled &&
      optimizedModel.batchMultiplier !== null;

    if (shouldEnableBatch) {
      const withBatchCost = calculateWorkloadCost(workload, optimizedModel, {
        useCaching: optimizedUseCaching,
        useBatch: true,
      });
      const savings = roundUsd(
        afterCachingCost.totalMonthlyCost - withBatchCost.totalMonthlyCost
      );
      if (savings > 0.5) {
        recommendations.push({
          id: `${workload.id}-batch`,
          workloadId: workload.id,
          workloadName: workload.name,
          lever: "batch-api",
          title: `Shift "${workload.name}" to ${
            optimizedModel.batchLabel ?? "Batch API (50% off)"
          }`,
          currentState: "Synchronous real-time inference",
          proposedState: optimizedModel.batchLabel ?? "Async Batch API (24h window)",
          monthlySavings: savings,
          savingsPercent: calcPercent(savings, baseline.totalMonthlyCost),
          confidence: "high",
          tradeOff:
            optimizedModel.provider === "deepseek"
              ? "Requires scheduling bulk jobs during DeepSeek off-peak UTC windows or weekends."
              : optimizedModel.provider === "groq"
              ? "Batch discount (50% off) replaces prompt caching on Groq rather than stacking; responses complete asynchronously within 24 hours."
              : "Responses complete asynchronously (up to 24h SLA), so only suitable for background/offline pipelines.",
          sourceUrl: optimizedModel.sourceUrl,
        });
      }
    }

    const optimizedUseBatch = workload.batchEnabled || shouldEnableBatch;

    const optimizedCost = calculateWorkloadCost(workload, optimizedModel, {
      useCaching: optimizedUseCaching,
      useBatch: optimizedUseBatch,
    });

    const monthlySavings = roundUsd(
      Math.max(0, baseline.totalMonthlyCost - optimizedCost.totalMonthlyCost)
    );

    return {
      workload,
      currentModel,
      baseline,
      optimizedModel,
      optimizedUseCaching,
      optimizedUseBatch,
      optimizedCost,
      monthlySavings,
      savingsPercent: calcPercent(monthlySavings, baseline.totalMonthlyCost),
      recommendations,
    };
  });

  const baselineMonthlyTotal = roundUsd(
    workloadAnalyses.reduce((sum, w) => sum + w.baseline.totalMonthlyCost, 0)
  );
  const optimizedMonthlyTotal = roundUsd(
    workloadAnalyses.reduce((sum, w) => sum + w.optimizedCost.totalMonthlyCost, 0)
  );
  const totalMonthlySavings = roundUsd(
    Math.max(0, baselineMonthlyTotal - optimizedMonthlyTotal)
  );

  const rankedRecommendations = workloadAnalyses
    .flatMap((w) => w.recommendations)
    .sort((a, b) => b.monthlySavings - a.monthlySavings);

  return {
    baselineMonthlyTotal,
    optimizedMonthlyTotal,
    totalMonthlySavings,
    totalAnnualSavings: roundUsd(totalMonthlySavings * 12),
    totalSavingsPercent: calcPercent(totalMonthlySavings, baselineMonthlyTotal),
    workloads: workloadAnalyses,
    rankedRecommendations,
  };
}

function buildRoutingTradeOff(
  taskType: TaskType,
  from: ModelPricing,
  to: ModelPricing
): string {
  const fromTier = from.tiersByTask[taskType];
  const toTier = to.tiersByTask[taskType];

  if (fromTier === toTier) {
    return `Same quality tier (Tier ${toTier}) for ${taskType} across providers, with lower per-token rates; verify prompt formatting parity before cutover.`;
  }
  if (taskType === "agentic" && toTier === 3) {
    return "Aggressive downgrade to Tier 3 on multi-step agentic workflows; benchmark tool-calling error compounding on complex trajectories before rolling out 100%.";
  }
  return `Moves from Tier ${fromTier} to Tier ${toTier} for ${taskType}; run a 50-example shadow eval on edge cases to confirm output quality meets your threshold.`;
}

function roundUsd(value: number): number {
  return Math.round(value * 100) / 100;
}

function calcPercent(part: number, whole: number): number {
  if (whole <= 0) return 0;
  return Math.round((part / whole) * 1000) / 10;
}