import { WorkloadInput, WorkloadInputSchema } from "./cost-engine";

export interface ParseResult {
  workloads: WorkloadInput[];
  errors: string[];
}

/**
 * Parses either a JSON array of workloads or a CSV string with headers into validated WorkloadInput rows.
 */
export function parseUsageInput(raw: string): ParseResult {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { workloads: [], errors: ["Input is empty. Paste CSV rows or a JSON array."] };
  }

  if (trimmed.startsWith("[") || trimmed.startsWith("{")) {
    return parseJsonInput(trimmed);
  }

  return parseCsvInput(trimmed);
}

function parseJsonInput(raw: string): ParseResult {
  try {
    const parsed = JSON.parse(raw);
    const rows = Array.isArray(parsed) ? parsed : [parsed];
    const workloads: WorkloadInput[] = [];
    const errors: string[] = [];

    rows.forEach((row, index) => {
      const candidate = {
        id: row.id ?? `json-${index + 1}`,
        name: row.name,
        currentModelId: row.currentModelId ?? row.model ?? row.modelId,
        taskType: row.taskType ?? row.task,
        monthlyRequests: Number(row.monthlyRequests ?? row.requests),
        avgInputTokens: Number(row.avgInputTokens ?? row.inputTokens),
        avgOutputTokens: Number(row.avgOutputTokens ?? row.outputTokens),
        cacheablePrefixRatio:
          row.cacheablePrefixRatio !== undefined ? Number(row.cacheablePrefixRatio) : 0,
        cachingEnabled: Boolean(row.cachingEnabled ?? false),
        latencySensitive: row.latencySensitive !== undefined ? Boolean(row.latencySensitive) : true,
        batchEnabled: Boolean(row.batchEnabled ?? false),
      };

      const result = WorkloadInputSchema.safeParse(candidate);
      if (result.success) {
        workloads.push(result.data);
      } else {
        const msg = result.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join(", ");
        errors.push(`Row ${index + 1}: ${msg}`);
      }
    });

    return { workloads, errors };
  } catch (err) {
    return {
      workloads: [],
      errors: [`Invalid JSON: ${err instanceof Error ? err.message : "parse error"}`],
    };
  }
}

function parseCsvInput(raw: string): ParseResult {
  const lines = raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  if (lines.length < 2) {
    return {
      workloads: [],
      errors: ["CSV must include a header row and at least one data row."],
    };
  }

  const headers = splitCsvLine(lines[0]).map((h) => h.trim().toLowerCase());
  const workloads: WorkloadInput[] = [];
  const errors: string[] = [];

  for (let i = 1; i < lines.length; i++) {
    const values = splitCsvLine(lines[i]);
    const row: Record<string, string> = {};
    headers.forEach((h, idx) => {
      row[h] = (values[idx] ?? "").trim();
    });

    const candidate = {
      id: row["id"] || `csv-${i}`,
      name: row["name"] || row["workload"] || "",
      currentModelId: row["currentmodelid"] || row["model"] || row["model_id"] || "",
      taskType: (row["tasktype"] || row["task"] || row["task_type"] || "").toLowerCase(),
      monthlyRequests: Number(row["monthlyrequests"] || row["requests"] || row["monthly_requests"]),
      avgInputTokens: Number(row["avginputtokens"] || row["input_tokens"] || row["avg_input_tokens"]),
      avgOutputTokens: Number(row["avgoutputtokens"] || row["output_tokens"] || row["avg_output_tokens"]),
      cacheablePrefixRatio: row["cacheableprefixratio"] || row["cache_ratio"]
        ? Number(row["cacheableprefixratio"] || row["cache_ratio"])
        : 0,
      cachingEnabled: parseBool(row["cachingenabled"] || row["caching_enabled"], false),
      latencySensitive: parseBool(row["latencysensitive"] || row["latency_sensitive"], true),
      batchEnabled: parseBool(row["batchenabled"] || row["batch_enabled"], false),
    };

    const result = WorkloadInputSchema.safeParse(candidate);
    if (result.success) {
      workloads.push(result.data);
    } else {
      const msg = result.error.issues.map((iss) => `${iss.path.join(".")}: ${iss.message}`).join(", ");
      errors.push(`Line ${i + 1}: ${msg}`);
    }
  }

  return { workloads, errors };
}

function splitCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
    } else if (ch === "," && !inQuotes) {
      result.push(current);
      current = "";
    } else {
      current += ch;
    }
  }
  result.push(current);
  return result;
}

function parseBool(value: string | undefined, fallback: boolean): boolean {
  if (!value) return fallback;
  const v = value.toLowerCase();
  if (v === "true" || v === "1" || v === "yes") return true;
  if (v === "false" || v === "0" || v === "no") return false;
  return fallback;
}