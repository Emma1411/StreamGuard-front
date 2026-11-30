export interface Profile {
  account_id: string;
  n: number;
  mean: number;
  std: number;
  last_event_time: string | null;
  alerts_count: number;
  updated_at: string;
}