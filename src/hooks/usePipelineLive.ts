import { useMemo } from "react";

import type { PipelineLive } from "@/interfaces";

import { useAppSelector } from "./redux";

export function usePipelineLive(): PipelineLive {
  const stats = useAppSelector((state) => state.stats.stats);

  return useMemo(
    () => ({
      validatorRate: stats?.pipeline.validator?.rate_msg_s ?? null,
      detectorRate: stats?.pipeline.detector?.rate_msg_s ?? null,
      validatorLag: stats?.pipeline.validator?.lag ?? null,
      detectorLag: stats?.pipeline.detector?.lag ?? null,
      dlqOffsets: stats?.dlq_offsets_approx ?? null,
      alertsPerMinute: stats?.alerts_per_minute ?? null,
      alertsTotal: stats?.alerts_total ?? 0,
    }),
    [stats],
  );
}