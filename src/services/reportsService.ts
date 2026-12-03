import type { ReportsResponse } from "@/interfaces";

import { getJson } from "./apiClient";

export const getReports = (limit = 30, signal?: AbortSignal) =>
  getJson<ReportsResponse>(`/reports?limit=${limit}`, signal);