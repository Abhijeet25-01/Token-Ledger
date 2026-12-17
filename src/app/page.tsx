"use client";

import React, { useMemo, useState } from "react";
import { MODELS,QualityPreference, ProviderId, TaskType } from "./lib/pricing";
import {
  analyzePortfolio,
  WorkloadInput
} from "./lib/cost-engine";
import { parseUsageInput } from "./lib/csv-parser";
import { SAMPLE_CSV, SAMPLE_PRESETS } from "./lib/samples";

const ALL_PROVIDERS: { id: ProviderId; label: string }[] = [
  { id: "openai", label: "OpenAI" },
  { id: "anthropic", label: "Anthropic" },
  { id: "google", label: "Google Gemini" },
  { id: "deepseek", label: "DeepSeek" },
  { id: "mistral", label: "Mistral" },
  { id: "groq", label: "Groq" },
];

const TASK_LABELS: Record<TaskType, string> = {
  chat: "Chat",
  classification: "Classification / Extraction",
  summarisation: "Summarisation",
  code: "Code Generation",
  rag: "RAG / Q&A",
  agentic: "Agentic / Multi-Step",
};

function formatUsd(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: amount >= 100 ? 0 : 2,
  }).format(amount);
}

function createBlankWorkload(index: number): WorkloadInput {
  return {
    id: `custom-${Date.now()}-${index}`,
    name: `Workload ${index + 1}`,
    currentModelId: "gpt-6.3-astra",
    taskType: "chat",
    monthlyRequests: 100_000,
    avgInputTokens: 2_000,
    avgOutputTokens: 400,
    cacheablePrefixRatio: 0.5,
    cachingEnabled: false,
    latencySensitive: true,
    batchEnabled: false,
  };
}

export default function TokenLedgerPage() {
  const [workloads, setWorkloads] = useState<WorkloadInput[]>(
    SAMPLE_PRESETS[0].workloads
  );
  const [activePresetId, setActivePresetId] = useState<string>(
    SAMPLE_PRESETS[0].id
  );
  const [qualityPreference, setQualityPreference] =
    useState<QualityPreference>("balanced");
  const [selectedProviders, setSelectedProviders] = useState<ProviderId[]>([]);

  const [rawLogText, setRawLogText] = useState<string>(SAMPLE_CSV);
  const [importMessages, setImportMessages] = useState<{
    type: "success" | "error";
    items: string[];
  } | null>(null);

  const portfolio = useMemo(() => {
    return analyzePortfolio({
      workloads,
      qualityPreference,
      allowedProviders:
        selectedProviders.length > 0 ? selectedProviders : undefined,
    });
  }, [workloads, qualityPreference, selectedProviders]);

  function toggleProvider(provider: ProviderId) {
    setSelectedProviders((prev) =>
      prev.includes(provider)
        ? prev.filter((p) => p !== provider)
        : [...prev, provider]
    );
  }

  function applyPreset(presetId: string) {
    const found = SAMPLE_PRESETS.find((p) => p.id === presetId);
    if (!found) return;
    setActivePresetId(found.id);
    setWorkloads(found.workloads);
    setImportMessages(null);
  }

  function handleImportRaw(textToParse: string) {
    const result = parseUsageInput(textToParse);
    if (result.workloads.length > 0) {
      setWorkloads(result.workloads);
      setActivePresetId("custom-import");
    }
    if (result.errors.length > 0) {
      setImportMessages({
        type: result.workloads.length > 0 ? "error" : "error",
        items:
          result.workloads.length > 0
            ? [
                `Imported ${result.workloads.length} valid row(s), with warnings:`,
                ...result.errors,
              ]
            : result.errors,
      });
    } else {
      setImportMessages({
        type: "success",
        items: [`Loaded ${result.workloads.length} workload(s) into calculator.`],
      });
    }
  }

  function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === "string" ? reader.result : "";
      setRawLogText(text);
      handleImportRaw(text);
    };
    reader.readAsText(file);
  }

  function updateWorkloadField<K extends keyof WorkloadInput>(
    id: string,
    field: K,
    value: WorkloadInput[K]
  ) {
    setActivePresetId("custom");
    setWorkloads((prev) =>
      prev.map((w) => (w.id === id ? { ...w, [field]: value } : w))
    );
  }

  function addWorkload() {
    setActivePresetId("custom");
    setWorkloads((prev) => [...prev, createBlankWorkload(prev.length)]);
  }

  function removeWorkload(id: string) {
    if (workloads.length <= 1) return;
    setActivePresetId("custom");
    setWorkloads((prev) => prev.filter((w) => w.id !== id));
  }

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 px-4 py-8 md:px-8">
      <div className="mx-auto max-w-6xl space-y-8">
        {/* Header */}
        <header className="flex flex-col gap-2 border-b border-slate-800 pb-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-emerald-400">
              AI API Spend &amp; Routing Calculator
            </p>
            <h1 className="text-3xl font-bold tracking-tight text-white">
              TokenLedger
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              Deterministic cost modeling, quality-tier model routing, prompt
              caching, and batch savings across 6 providers.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {SAMPLE_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyPreset(preset.id)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                  activePresetId === preset.id
                    ? "border-emerald-500 bg-emerald-500/15 text-emerald-300"
                    : "border-slate-800 bg-slate-900 text-slate-300 hover:border-slate-700"
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </header>

        {/* Top KPI Cards */}
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4">
            <p className="text-xs text-slate-400">Current Monthly Spend</p>
            <p className="mt-1 text-2xl font-bold text-white">
              {formatUsd(portfolio.baselineMonthlyTotal)}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Baseline unoptimized run rate
            </p>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4">
            <p className="text-xs text-slate-400">Optimized Monthly Spend</p>
            <p className="mt-1 text-2xl font-bold text-emerald-400">
              {formatUsd(portfolio.optimizedMonthlyTotal)}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              With routing, caching &amp; batching
            </p>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4">
            <p className="text-xs text-slate-400">Estimated Monthly Savings</p>
            <p className="mt-1 text-2xl font-bold text-white">
              {formatUsd(portfolio.totalMonthlySavings)}
            </p>
            <p className="mt-1 text-xs text-emerald-400">
              {portfolio.totalSavingsPercent}% reduction
            </p>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4">
            <p className="text-xs text-slate-400">Annualized Run-Rate Savings</p>
            <p className="mt-1 text-2xl font-bold text-white">
              {formatUsd(portfolio.totalAnnualSavings)}
            </p>
            <p className="mt-1 text-xs text-slate-500">12-month projection</p>
          </div>
        </section>

        {/* Policy Controls: Quality Guardrail & Provider Filter */}
        <section className="grid gap-6 rounded-xl border border-slate-800 bg-slate-900/60 p-5 lg:grid-cols-2">
          <div>
            <h2 className="text-sm font-semibold text-white">
              1. Quality Guardrail
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Controls how aggressively TokenLedger routes tasks down to cheaper
              models.
            </p>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {(
                [
                  {
                    id: "frontier",
                    title: "Frontier Only",
                    desc: "Keep Tier 1 models",
                  },
                  {
                    id: "balanced",
                    title: "Balanced",
                    desc: "Allow Tier 2+ where fit",
                  },
                  {
                    id: "cheapest",
                    title: "Cheapest That Works",
                    desc: "Allow Tier 3+ savings",
                  },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setQualityPreference(opt.id)}
                  className={`rounded-lg border p-2.5 text-left transition ${
                    qualityPreference === opt.id
                      ? "border-emerald-500 bg-emerald-500/15 text-white"
                      : "border-slate-800 bg-slate-950/70 text-slate-300 hover:border-slate-700"
                  }`}
                >
                  <div className="text-xs font-semibold">{opt.title}</div>
                  <div className="mt-0.5 text-[11px] text-slate-400">
                    {opt.desc}
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-white">
              2. Provider Scope (Optional Lock-In)
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Leave unselected to compare all 6 providers, or select specific
              vendors.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {ALL_PROVIDERS.map((prov) => {
                const active = selectedProviders.includes(prov.id);
                return (
                  <button
                    key={prov.id}
                    type="button"
                    onClick={() => toggleProvider(prov.id)}
                    className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                      active
                        ? "border-emerald-500 bg-emerald-500/20 text-emerald-300"
                        : "border-slate-800 bg-slate-950/70 text-slate-400 hover:border-slate-700 hover:text-slate-200"
                    }`}
                  >
                    {prov.label}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Workloads Editor */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-white">
                Workloads ({workloads.length})
              </h2>
              <p className="text-xs text-slate-400">
                Edit token volumes, task types, latency sensitivity, and cache
                share live.
              </p>
            </div>
            <button
              type="button"
              onClick={addWorkload}
              className="rounded-lg bg-emerald-500 px-3.5 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400 transition"
            >
              + Add Workload
            </button>
          </div>

          <div className="space-y-3">
            {portfolio.workloads.map((item) => {
              const w = item.workload;
              return (
                <div
                  key={w.id}
                  className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 space-y-4"
                >
                  <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                    <input
                      type="text"
                      value={w.name}
                      onChange={(e) =>
                        updateWorkloadField(w.id, "name", e.target.value)
                      }
                      aria-label="Workload name"
                      className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-sm font-semibold text-white focus:border-emerald-500 focus:outline-none"
                    />
                    <div className="flex items-center gap-4 text-xs">
                      <span className="text-slate-400">
                        Current:{" "}
                        <strong className="text-white">
                          {formatUsd(item.baseline.totalMonthlyCost)}
                        </strong>
                      </span>
                      <span className="text-slate-400">
                        Optimized:{" "}
                        <strong className="text-emerald-400">
                          {formatUsd(item.optimizedCost.totalMonthlyCost)}
                        </strong>
                      </span>
                      <span className="rounded-md bg-emerald-500/15 px-2 py-0.5 font-semibold text-emerald-300">
                        Save {formatUsd(item.monthlySavings)}
                      </span>
                      {workloads.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeWorkload(w.id)}
                          className="text-slate-500 hover:text-rose-400"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                    <label className="block text-xs text-slate-400">
                      Current Model
                      <select
                        value={w.currentModelId}
                        onChange={(e) =>
                          updateWorkloadField(
                            w.id,
                            "currentModelId",
                            e.target.value
                          )
                        }
                        className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white"
                      >
                        {MODELS.map((m) => (
                          <option key={m.id} value={m.id}>
                            {m.name} ({m.providerLabel})
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="block text-xs text-slate-400">
                      Task Type
                      <select
                        value={w.taskType}
                        onChange={(e) =>
                          updateWorkloadField(
                            w.id,
                            "taskType",
                            e.target.value as TaskType
                          )
                        }
                        className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white"
                      >
                        {Object.entries(TASK_LABELS).map(([key, label]) => (
                          <option key={key} value={key}>
                            {label}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="block text-xs text-slate-400">
                      Monthly Requests
                      <input
                        type="number"
                        min={0}
                        value={w.monthlyRequests}
                        onChange={(e) =>
                          updateWorkloadField(
                            w.id,
                            "monthlyRequests",
                            Math.max(0, Number(e.target.value))
                          )
                        }
                        className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white"
                      />
                    </label>

                    <label className="block text-xs text-slate-400">
                      Avg Input Tokens
                      <input
                        type="number"
                        min={0}
                        value={w.avgInputTokens}
                        onChange={(e) =>
                          updateWorkloadField(
                            w.id,
                            "avgInputTokens",
                            Math.max(0, Number(e.target.value))
                          )
                        }
                        className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white"
                      />
                    </label>

                    <label className="block text-xs text-slate-400">
                      Avg Output Tokens
                      <input
                        type="number"
                        min={0}
                        value={w.avgOutputTokens}
                        onChange={(e) =>
                          updateWorkloadField(
                            w.id,
                            "avgOutputTokens",
                            Math.max(0, Number(e.target.value))
                          )
                        }
                        className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white"
                      />
                    </label>
                  </div>

                  <div className="flex flex-wrap items-center gap-6 pt-1 text-xs text-slate-300">
                    <label className="flex items-center gap-2">
                      <span>Shared Prefix Ratio:</span>
                      <input
                        type="number"
                        min={0}
                        max={0.95}
                        step={0.05}
                        value={w.cacheablePrefixRatio}
                        onChange={(e) =>
                          updateWorkloadField(
                            w.id,
                            "cacheablePrefixRatio",
                            Math.min(
                              0.95,
                              Math.max(0, Number(e.target.value))
                            )
                          )
                        }
                        className="w-20 rounded border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-white"
                      />
                    </label>

                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={w.cachingEnabled}
                        onChange={(e) =>
                          updateWorkloadField(
                            w.id,
                            "cachingEnabled",
                            e.target.checked
                          )
                        }
                      />
                      <span>Caching already active</span>
                    </label>

                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={w.latencySensitive}
                        onChange={(e) =>
                          updateWorkloadField(
                            w.id,
                            "latencySensitive",
                            e.target.checked
                          )
                        }
                      />
                      <span>Real-time / latency-sensitive</span>
                    </label>

                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={w.batchEnabled}
                        onChange={(e) =>
                          updateWorkloadField(
                            w.id,
                            "batchEnabled",
                            e.target.checked
                          )
                        }
                      />
                      <span>Batch / off-peak already active</span>
                    </label>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Ranked Recommendations */}
        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-white">
            Ranked Savings Recommendations (
            {portfolio.rankedRecommendations.length})
          </h2>

          {portfolio.rankedRecommendations.length === 0 ? (
            <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 text-sm text-slate-400">
              No additional savings levers triggered under your current quality
              and latency constraints. Try switching to{" "}
              <strong className="text-slate-200">Balanced</strong> or{" "}
              <strong className="text-slate-200">Cheapest That Works</strong>, or
              unchecking latency sensitivity on background jobs.
            </div>
          ) : (
            <div className="grid gap-3 md:grid-cols-2">
              {portfolio.rankedRecommendations.map((rec, idx) => (
                <article
                  key={rec.id}
                  className="rounded-xl border border-slate-800 bg-slate-900/75 p-4 space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="rounded bg-slate-800 px-2 py-0.5 text-[11px] font-medium uppercase tracking-wide text-slate-300">
                      #{idx + 1} · {rec.lever}
                    </span>
                    <span className="text-sm font-bold text-emerald-400">
                      -{formatUsd(rec.monthlySavings)}/mo ({rec.savingsPercent}%)
                    </span>
                  </div>
                  <h3 className="text-sm font-semibold text-white">
                    {rec.title}
                  </h3>
                  <p className="text-xs text-slate-400">
                    {rec.currentState} →{" "}
                    <span className="text-slate-200">{rec.proposedState}</span>
                  </p>
                  <p className="rounded-lg bg-slate-950/80 p-2.5 text-xs text-slate-300">
                    <strong className="text-amber-300">Trade-off: </strong>
                    {rec.tradeOff}
                  </p>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* CSV / JSON Usage Log Importer */}
        <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 space-y-3">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-sm font-semibold text-white">
                Import Usage Log (CSV or JSON)
              </h2>
              <p className="text-xs text-slate-400">
                Paste CSV rows or a JSON array, or upload a `.csv` / `.json`
                file.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setRawLogText(SAMPLE_CSV);
                  handleImportRaw(SAMPLE_CSV);
                }}
                className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700"
              >
                Load Sample CSV
              </button>
              <label className="cursor-pointer rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700">
                Upload File
                <input
                  type="file"
                  accept=".csv,.json,text/csv,application/json"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
              <button
                type="button"
                onClick={() => handleImportRaw(rawLogText)}
                className="rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400"
              >
                Parse &amp; Apply
              </button>
            </div>
          </div>

          <textarea
            rows={5}
            value={rawLogText}
            onChange={(e) => setRawLogText(e.target.value)}
            className="w-full rounded-lg border border-slate-800 bg-slate-950 p-3 font-mono text-xs text-slate-200 focus:border-emerald-500 focus:outline-none"
          />

          {importMessages && (
            <div
              className={`rounded-lg border p-3 text-xs space-y-1 ${
                importMessages.type === "error"
                  ? "border-rose-500/40 bg-rose-500/10 text-rose-200"
                  : "border-emerald-500/40 bg-emerald-500/10 text-emerald-200"
              }`}
            >
              {importMessages.items.map((msg, i) => (
                <div key={i}>{msg}</div>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}