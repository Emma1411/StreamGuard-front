import type { BenchmarksResponse } from "@/interfaces";

import { getJson } from "./apiClient";

export const getBenchmarks = (signal?: AbortSignal) =>
  getJson<BenchmarksResponse>("/benchmarks", signal);