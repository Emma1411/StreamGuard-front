import type { Alert } from "./alert";
import type { BenchmarksResponse } from "./benchmark";
import type { Profile } from "./profile";
import type { ReportsResponse } from "./report";
import type { Stats } from "./stats";

// fichier produit par scripts/export_demo_snapshot.py (backend)
export interface DemoSnapshot {
  version: number;
  recorded_at: string;
  duration_s: number;
  stream: Array<{ t: number; alert: Alert }>;
  stats: Array<{ t: number; stats: Stats }>;
  profiles: Record<string, Profile>;
  benchmarks: BenchmarksResponse;
  reports: ReportsResponse;
}