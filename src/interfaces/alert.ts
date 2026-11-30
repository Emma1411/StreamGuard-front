export type RuleName =
  | "VELOCITY"
  | "AMOUNT_OUTLIER"
  | "IMPOSSIBLE_TRAVEL"
  | "CARD_TESTING"
  | "ML_SCORE";

export type ConnectionStatus = "connecting" | "live" | "reconnecting" | "offline";

export interface Alert {
  seq?: number; // présent seulement dans /alerts/recent
  alert_id: string;
  transaction_id: string;
  account_id: string;
  rule: RuleName;
  score: number;
  reason: string;
  event_time: string;
  produced_at: string;
  detected_at: string;
}