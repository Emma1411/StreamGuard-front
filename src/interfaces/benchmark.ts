export interface CpuStats {
  mean_pct: number;
  max_pct: number;
}

export interface BenchData {
  config: {
    name: string;
    rate: number;
    partitions: number;
    validators: number;
    detectors: number;
    linger_ms: number;
    batch_size: number;
    duration_seconds: number;
    warmup_seconds: number;
    repetitions: number;
    accounts: number;
  };
  repetition: number;
  machine: {
    platform: string;
    processor: string;
    cpu_count_logical: number;
    ram_gb: number;
    note?: string;
  };
  producer: { sent: number; seconds: number; producer_msg_s: number; undelivered: number };
  validator_msg_s: number | null;
  detector_msg_s: number | null;
  lag_max_validator: number | null;
  lag_max_detector: number | null;
  alert_latency_ms: { n: number; p50: number | null; p95: number | null; p99: number | null };
  alert_duplicates: number;
  cpu: Partial<Record<"validator" | "detector" | "kafka", CpuStats | null>>;
}

// /benchmarks sert tous les JSON de benchmarks/results/ : bench-*, chaos-*, summary.json…
export interface BenchFile {
  file: string;
  data: unknown;
}

export interface BenchmarksResponse {
  count: number;
  results: BenchFile[];
}