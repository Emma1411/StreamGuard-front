import { RECENT_ALERTS_LIMIT } from "@/data/settings";
import type { Alert } from "@/interfaces";

import { getJson } from "./apiClient";

export const getRecentAlerts = (limit: number = RECENT_ALERTS_LIMIT, signal?: AbortSignal) =>
  getJson<Alert[]>(`/alerts/recent?limit=${limit}`, signal);