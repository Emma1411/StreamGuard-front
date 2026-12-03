import type { RuleName } from "./alert";

export interface RuleReportRow {
  rule: RuleName;
  alerts: number;
  accounts: number;
  avg_score: number | null;
  latency_p50_ms: number | null;
  latency_p99_ms: number | null;
}

export interface TopAccountRow {
  account_id: string;
  alerts: number;
  rules: RuleName[];
}

export interface HourPoint {
  hour: number;
  alerts: number;
}

// summary.json produit par le DAG nightly_report ; les champs optionnels manquent dans les anciens rapports
export interface DailyReport {
  date: string;
  generated_at?: string;
  alerts_total: number;
  alerts_by_rule: Partial<Record<RuleName, number>>;
  silent_rules: RuleName[];
  dlq_total: number;
  dlq_by_reason: Record<string, number>;
  latency_ms: { p50: number; p95: number; p99: number } | null;
  false_positive_rate_estimate: number | null;
  fp_note?: string;
  by_rule_detail?: RuleReportRow[];
  top_accounts?: TopAccountRow[];
  by_hour?: HourPoint[];
}

export interface ReportsResponse {
  count: number;
  reports: DailyReport[];
}