import type { RuleName } from "./alert";

export interface StageStats {
  topic: string;
  lag: number;
  rate_msg_s: number | null;
}

export interface LatencyStats {
  samples: number;
  p50?: number;
  p95?: number;
  p99?: number;
}

export interface Stats {
  alerts_total: number;
  alerts_per_minute: number;
  alerts_by_rule: Partial<Record<RuleName, number>>;
  alert_latency_ms: LatencyStats;
  sse_clients: number;
  sse_dropped: number;
  profiles: number;
  pipeline: { validator?: StageStats; detector?: StageStats };
  dlq_offsets_approx: number | null;
}

export interface Health {
  status: string;
  alert_consumer: boolean;
  profile_table_ready: boolean;
  profiles: number;
  sse_clients: number;
}