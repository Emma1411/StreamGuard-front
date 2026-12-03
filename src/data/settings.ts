export const MAX_ALERTS = 200;
export const RECENT_ALERTS_LIMIT = 200;
export const FLUSH_MS = 300;
export const STATS_INTERVAL_MS = 2000;
export const HEALTH_INTERVAL_MS = 5000;
export const STATS_HISTORY = 90;
export const SSE_BACKOFF_MS = [1000, 2000, 4000, 8000, 15000] as const;
export const APP_VERSION = "0.1.0";
export const KAFKA_VERSION = "3.8";
export const PAGE_SIZE = 10;
export const PROFILE_CYCLE = 20; // le detector publie le profil toutes les 20 transactions d'un compte
export const LAG_COMMIT_SECONDS = 0.5; // commit_interval de l'exactly-once
export const LATENCY_REFERENCE_MS = 1000; // repère visuel de la carte de latence, non contractuel
export const TESTED_BROKERS = 1;
export const DEMO_LINKS: { repo: string; video: string } = {
  repo: "https://github.com/Emma1411/StreamGuard-backend.git",
  video: ""
};