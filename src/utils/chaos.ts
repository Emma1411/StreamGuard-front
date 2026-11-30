import type { BenchFile, BurstReport, ChaosFile, ChaosReport, KillDetectorReport } from "@/interfaces";

import { median, percentile } from "./stats";

type ReportOf<T extends ChaosReport["test"]> = Extract<ChaosReport, { test: T }>;

export interface ChaosEntry<T extends ChaosReport["test"]> {
  file: string;
  data: ReportOf<T>;
}

// /benchmarks sert tous les JSON de benchmarks/results/ : on garde les rapports chaos-*, du plus ancien au plus récent
export function parseChaosFiles(files: BenchFile[]): ChaosFile[] {
  return files
    .filter(
      (f) =>
        f.file.startsWith("chaos-") &&
        typeof f.data === "object" &&
        f.data !== null &&
        "test" in f.data &&
        "at" in f.data,
    )
    .map((f) => ({ file: f.file, data: f.data as ChaosReport }))
    .sort((a, b) => a.data.at.localeCompare(b.data.at));
}

export function reportsOf<T extends ChaosReport["test"]>(files: ChaosFile[], test: T): ChaosEntry<T>[] {
  return files.filter((f) => f.data.test === test) as unknown as ChaosEntry<T>[];
}

// chaos-kill-detector-20261128-023916.json -> 20261128-023916
export const runIdFromFile = (file: string): string =>
  file.replace(/^chaos-[a-z-]+?-(\d{8}-\d{6})\.json$/, "$1");

export interface KillSummary {
  runs: number;
  passed: number;
  duplicates: number;
  missing: number;
  extra: number;
  abortedMin: number | null;
  abortedMax: number | null;
  recoveryMin: number | null;
  recoveryMax: number | null;
}

export function killSummary(reports: KillDetectorReport[]): KillSummary {
  const aborted = reports.map((r) => r.aborted_records_hidden_by_read_committed);
  const recovery = reports.map((r) => r.recovery_seconds);
  return {
    runs: reports.length,
    passed: reports.filter((r) => r.passed === true).length,
    duplicates: reports.reduce((sum, r) => sum + r.duplicates_after_kill, 0),
    missing: reports.reduce((sum, r) => sum + r.missing_after_kill, 0),
    extra: reports.reduce((sum, r) => sum + r.extra_after_kill, 0),
    abortedMin: aborted.length ? Math.min(...aborted) : null,
    abortedMax: aborted.length ? Math.max(...aborted) : null,
    recoveryMin: recovery.length ? Math.min(...recovery) : null,
    recoveryMax: recovery.length ? Math.max(...recovery) : null,
  };
}

export interface SeriesAnalysis {
  baseMedian: number | null;
  threshold: number;
  peak: number;
  peakAt: number;
  saturated: boolean;
  recoveredAfterEndS: number | null; // négatif : revenu avant la fin de la rafale
}

export interface BurstAnalysis {
  validator: SeriesAnalysis | null;
  detector: SeriesAnalysis | null;
}

// même algorithme que chaos/analyze_burst.py : seuil = 1,5 × p95 de la phase de base (24 au minimum)
function analyzeSeries(
  report: BurstReport,
  key: "lag_validator" | "lag_detector",
  warmup = 5,
  stable = 3,
  margin = 1.5,
  floor = 24,
): SeriesAnalysis | null {
  const { timeline, burst_started_at_s: tBurst, burst_ended_at_s: tEnd } = report;
  const base = timeline.filter((s) => s.t >= warmup && s.t < tBurst).map((s) => s[key]);
  if (base.length < 5) return null;

  const threshold = Math.max(margin * (percentile(base, 95) ?? 0), floor);
  const after = timeline.filter((s) => s.t >= tBurst);
  if (after.length === 0) return null;

  let peakSample = after[0];
  for (const sample of after) if (sample[key] > peakSample[key]) peakSample = sample;

  const later = timeline.filter((s) => s.t >= peakSample.t);
  let recoveredAt: number | null = null;
  for (let i = 0; i + stable <= later.length; i += 1) {
    if (later.slice(i, i + stable).every((s) => s[key] <= threshold)) {
      recoveredAt = later[i].t;
      break;
    }
  }

  return {
    baseMedian: median(base),
    threshold,
    peak: peakSample[key],
    peakAt: peakSample.t,
    saturated: peakSample[key] > threshold,
    recoveredAfterEndS: recoveredAt === null ? null : recoveredAt - tEnd,
  };
}

export const analyzeBurst = (report: BurstReport): BurstAnalysis => ({
  validator: analyzeSeries(report, "lag_validator"),
  detector: analyzeSeries(report, "lag_detector"),
});