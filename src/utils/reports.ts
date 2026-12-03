import { RULES } from "@/data/rules";
import type { Alert, RuleName } from "@/interfaces";

import { alertLatencyMs } from "./alerts";
import { percentile } from "./stats";

export interface LatencyBin {
  label: string;
  count: number;
}

const EDGES = [0, 100, 200, 300, 400, 500, 750, 1000, 2000];

export function latencyHistogram(latencies: number[]): LatencyBin[] {
  const bins: LatencyBin[] = EDGES.map((low, i) => ({
    label: i === EDGES.length - 1 ? `≥ ${low}` : `${low}–${EDGES[i + 1]}`,
    count: 0,
  }));
  for (const value of latencies) {
    let index = EDGES.length - 1;
    for (let i = 0; i < EDGES.length - 1; i += 1) {
      if (value < EDGES[i + 1]) {
        index = i;
        break;
      }
    }
    bins[index].count += 1;
  }
  return bins;
}

export interface JournalStats {
  total: number;
  accounts: number;
  topAccount: { id: string; count: number } | null;
  p50: number | null;
  p95: number | null;
  p99: number | null;
  topRule: { rule: RuleName; count: number; share: number } | null;
  byRule: Array<{ rule: RuleName; count: number }>;
  latencies: number[];
}

export function journalStats(alerts: Alert[]): JournalStats {
  const latencies = alerts.map(alertLatencyMs);
  const perAccount = new Map<string, number>();
  const perRule = new Map<RuleName, number>();
  for (const alert of alerts) {
    perAccount.set(alert.account_id, (perAccount.get(alert.account_id) ?? 0) + 1);
    perRule.set(alert.rule, (perRule.get(alert.rule) ?? 0) + 1);
  }

  let topAccount: JournalStats["topAccount"] = null;
  for (const [id, count] of perAccount) {
    if (!topAccount || count > topAccount.count) topAccount = { id, count };
  }

  const byRule = RULES.map((rule) => ({ rule, count: perRule.get(rule) ?? 0 }))
    .filter((entry) => entry.count > 0)
    .sort((a, b) => b.count - a.count);
  const top = byRule[0];

  return {
    total: alerts.length,
    accounts: perAccount.size,
    topAccount,
    p50: percentile(latencies, 50),
    p95: percentile(latencies, 95),
    p99: percentile(latencies, 99),
    topRule: top ? { rule: top.rule, count: top.count, share: top.count / alerts.length } : null,
    byRule,
    latencies,
  };
}