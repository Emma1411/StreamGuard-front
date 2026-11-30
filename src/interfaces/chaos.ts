export interface ChaosBase {
  test: string;
  at: string;
  passed?: boolean;
}

export interface KillDetectorReport extends ChaosBase {
  test: "kill-detector";
  injected: { sent: number; seconds: number; producer_msg_s: number; undelivered: number };
  validator_lag: number;
  baseline_lag: number;
  recovery_lag: number;
  alerts_baseline: number;
  alerts_after_kill: number;
  duplicates_baseline: number;
  duplicates_after_kill: number;
  missing_after_kill: number;
  extra_after_kill: number;
  committed_records: number;
  uncommitted_records: number;
  aborted_records_hidden_by_read_committed: number;
  recovery_seconds: number;
  kill_offset?: number;
  kill_fraction?: number;
}

export interface PoisonReport extends ChaosBase {
  test: "poison-message";
  valid: number;
  valid_unique: number;
  dlq: number;
  dlq_reasons: string[];
  dlq_payload_unchanged: boolean;
}

export interface SchemaReport extends ChaosBase {
  test: "schema-evolution";
  v2_compatible: boolean;
  breaking_rejected: boolean;
  sent_v2: number;
  valid: number;
  dlq: number;
  subject_versions: number[];
}

export interface BurstPoint {
  t: number;
  lag_validator: number;
  lag_detector: number;
}

export interface BurstReport extends ChaosBase {
  test: "burst";
  base_rate: number;
  burst_rate: number;
  peak_lag_validator: number;
  peak_lag_validator_at_s: number;
  peak_lag_detector: number;
  peak_lag_detector_at_s: number;
  burst_started_at_s: number;
  burst_ended_at_s: number;
  recovery_seconds_after_burst: number; // artefact de mesure : ne pas l'afficher comme une reprise
  timeline: BurstPoint[];
}

export interface ReplayReport extends ChaosBase {
  test: "replay-rules-v2";
  alerts_v1: number;
  alerts_v2: number;
  common: number;
  only_v1: number;
  only_v2: number;
  by_rule_v1: Record<string, number>;
  by_rule_v2: Record<string, number>;
  only_v1_by_rule: Record<string, number>;
  only_v2_by_rule: Record<string, number>;
  rules_changed: string;
}

export type ChaosReport =
  | KillDetectorReport
  | PoisonReport
  | SchemaReport
  | BurstReport
  | ReplayReport
  | ConservationReport;

export interface ChaosFile {
  file: string;
  data: ChaosReport;
}

export interface ConservationReport extends ChaosBase {
  test: "conservation";
  raw: number;
  valid: number;
  dlq: number;
  gap: number;
  passed: boolean;
}