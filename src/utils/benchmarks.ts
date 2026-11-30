import type { BenchData, BenchFile } from "@/interfaces";

import { median } from "./stats";

export const CPU_SATURATION_PCT = 90;

export const isBenchData = (value: unknown): value is BenchData =>
  typeof value === "object" &&
  value !== null &&
  "config" in value &&
  "producer" in value &&
  "alert_latency_ms" in value;

export interface BenchRow {
  name: string;
  runs: number;
  rate: number;
  partitions: number;
  validators: number;
  detectors: number;
  producer: number | null;
  validator: number | null;
  detector: number | null;
  alerts: number | null; // nombre d'alertes sur lesquelles reposent les percentiles
  p50: number | null;
  p95: number | null;
  p99: number | null;
  lagMax: number | null;
  cpu: number | null; // CPU moyen du detector, en % d'un cœur
}

export interface BenchAggregate {
  rows: BenchRow[];
  machine: BenchData["machine"] | null;
  sample: BenchData | null;
}

export function aggregateBench(files: BenchFile[]): BenchAggregate {
  const groups = new Map<string, BenchData[]>();
  for (const file of files) {
    if (!file.file.startsWith("bench-") || !isBenchData(file.data)) continue;
    const list = groups.get(file.data.config.name) ?? [];
    list.push(file.data);
    groups.set(file.data.config.name, list);
  }

  const rows: BenchRow[] = [];
  for (const [name, runs] of groups) {
    const cfg = runs[0].config;
    rows.push({
      name,
      runs: runs.length,
      rate: cfg.rate,
      partitions: cfg.partitions,
      validators: cfg.validators,
      detectors: cfg.detectors,
      producer: median(runs.map((r) => r.producer.producer_msg_s)),
      validator: median(runs.map((r) => r.validator_msg_s)),
      detector: median(runs.map((r) => r.detector_msg_s)),
      alerts: median(runs.map((r) => r.alert_latency_ms.n)),
      p50: median(runs.map((r) => r.alert_latency_ms.p50)),
      p95: median(runs.map((r) => r.alert_latency_ms.p95)),
      p99: median(runs.map((r) => r.alert_latency_ms.p99)),
      lagMax: median(runs.map((r) => r.lag_max_detector)),
      cpu: median(runs.map((r) => r.cpu.detector?.mean_pct)),
    });
  }
  rows.sort((a, b) => a.rate - b.rate || a.name.localeCompare(b.name));

  const first = groups.values().next().value as BenchData[] | undefined;
  return { rows, machine: first?.[0].machine ?? null, sample: first?.[0] ?? null };
}

export const isSaturated = (row: BenchRow): boolean => (row.cpu ?? 0) >= CPU_SATURATION_PCT;

interface Pick {
  value: number;
  name: string;
}

export interface BenchKpis {
  maxDetector: Pick | null;
  bestP50: Pick | null;
  maxLag: Pick | null;
  saturation: BenchRow | null;
}

export function benchKpis(rows: BenchRow[]): BenchKpis {
  let maxDetector: Pick | null = null;
  let bestP50: Pick | null = null;
  let maxLag: Pick | null = null;

  for (const row of rows) {
    if (row.detector !== null && (!maxDetector || row.detector > maxDetector.value)) {
      maxDetector = { value: row.detector, name: row.name };
    }
    if (row.p50 !== null && (!bestP50 || row.p50 < bestP50.value)) {
      bestP50 = { value: row.p50, name: row.name };
    }
    if (row.lagMax !== null && (!maxLag || row.lagMax > maxLag.value)) {
      maxLag = { value: row.lagMax, name: row.name };
    }
  }
  return { maxDetector, bestP50, maxLag, saturation: rows.find(isSaturated) ?? null };
}