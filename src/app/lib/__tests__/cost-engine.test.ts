import { describe, expect, it } from "vitest";
import { getModelById } from "../pricing";
import {
  analyzePortfolio,
  calculateWorkloadCost,
  selectBestModelForTask,
  WorkloadInput,
} from "../cost-engine";

const baseChatWorkload: WorkloadInput = {
  id: "w-1",
  name: "Support Chat",
  currentModelId: "gpt-6.3-astra",
  taskType: "chat",
  monthlyRequests: 100_000,
  avgInputTokens: 2_000,
  avgOutputTokens: 500,
  cacheablePrefixRatio: 0.6,
  cachingEnabled: false,
  latencySensitive: true,
  batchEnabled: false,
};

describe("calculateWorkloadCost", () => {
  it("computes exact uncached synchronous baseline cost", () => {
    const astra = getModelById("gpt-6.3-astra")!;
    // 200M input tokens * $8/1M = $1,600; 50M output tokens * $40/1M = $2,000 => $3,600
    const cost = calculateWorkloadCost(baseChatWorkload, astra);
    expect(cost.inputCost).toBe(1600);
    expect(cost.outputCost).toBe(2000);
    expect(cost.totalMonthlyCost).toBe(3600);
  });

  it("handles zero-request workloads cleanly without NaN", () => {
    const astra = getModelById("gpt-6.3-astra")!;
    const cost = calculateWorkloadCost(
      { ...baseChatWorkload, monthlyRequests: 0 },
      astra
    );
    expect(cost.totalMonthlyCost).toBe(0);
    expect(cost.inputCost).toBe(0);
    expect(cost.outputCost).toBe(0);
  });

  it("applies prompt caching savings when enabled on supported models", () => {
    const sonnet = getModelById("claude-sonnet-5-5")!;
    const uncached = calculateWorkloadCost(baseChatWorkload, sonnet, {
      useCaching: false,
    });
    const cached = calculateWorkloadCost(baseChatWorkload, sonnet, {
      useCaching: true,
    });
    expect(cached.inputCost).toBeLessThan(uncached.inputCost);
    expect(cached.outputCost).toBe(uncached.outputCost);
  });

  it("does not stack batch and prompt caching on Groq models", () => {
    const gptOss120b = getModelById("openai/gpt-oss-120b")!;
    const batchOnly = calculateWorkloadCost(baseChatWorkload, gptOss120b, {
      useCaching: false,
      useBatch: true,
    });
    const batchAndCache = calculateWorkloadCost(baseChatWorkload, gptOss120b, {
      useCaching: true,
      useBatch: true,
    });
    expect(batchAndCache.totalMonthlyCost).toBe(batchOnly.totalMonthlyCost);
  });
});

describe("selectBestModelForTask", () => {
  it("keeps Tier 1 frontier models when qualityPreference is frontier", () => {
    const selected = selectBestModelForTask(baseChatWorkload, "frontier");
    expect(selected?.tiersByTask.chat).toBe(1);
    expect(selected?.id).toBe("gemini-4-carbon");
  });

 it("routes classification tasks to Tier 3 cheapest model when cheapest is chosen", () => {
    const classificationWorkload: WorkloadInput = {
      ...baseChatWorkload,
      taskType: "classification",
    };
    const selected = selectBestModelForTask(classificationWorkload, "cheapest");
    expect(selected?.tiersByTask.classification).toBe(3);
    expect(selected?.id).toBe("ministral-3-3b");
  });

  it("respects allowedProviders lock-in constraints", () => {
    const selected = selectBestModelForTask(baseChatWorkload, "balanced", [
      "anthropic",
    ]);
    expect(selected?.provider).toBe("anthropic");
    expect(selected?.id).toBe("claude-sonnet-5-5");
  });
});

describe("analyzePortfolio", () => {
  it("combines model routing, prompt caching, and batch levers into ranked savings", () => {
    const analysis = analyzePortfolio({
      qualityPreference: "balanced",
      workloads: [
        baseChatWorkload,
        {
          id: "w-2",
          name: "Nightly Ticket Summariser",
          currentModelId: "claude-fable-5-2",
          taskType: "summarisation",
          monthlyRequests: 50_000,
          avgInputTokens: 4_000,
          avgOutputTokens: 400,
          cacheablePrefixRatio: 0.5,
          cachingEnabled: false,
          latencySensitive: false,
          batchEnabled: false,
        },
      ],
    });

    expect(analysis.baselineMonthlyTotal).toBe(6000);
    expect(analysis.optimizedMonthlyTotal).toBeLessThan(
      analysis.baselineMonthlyTotal
    );
    expect(analysis.totalMonthlySavings).toBe(
      Number(
        (
          analysis.baselineMonthlyTotal - analysis.optimizedMonthlyTotal
        ).toFixed(2)
      )
    );
    expect(analysis.rankedRecommendations.length).toBeGreaterThanOrEqual(4);
    expect(analysis.rankedRecommendations[0].monthlySavings).toBeGreaterThanOrEqual(
      analysis.rankedRecommendations[1].monthlySavings
    );
  });

  it("rejects negative token counts via Zod validation", () => {
    expect(() =>
      analyzePortfolio({
        qualityPreference: "balanced",
        workloads: [{ ...baseChatWorkload, avgInputTokens: -50 }],
      })
    ).toThrow();
  });
});