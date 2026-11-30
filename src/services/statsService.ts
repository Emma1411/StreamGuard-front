import type { Health, Stats } from "@/interfaces";

import { getJson } from "./apiClient";

export const getStats = (signal?: AbortSignal) => getJson<Stats>("/stats", signal);
export const getHealth = (signal?: AbortSignal) => getJson<Health>("/health", signal);