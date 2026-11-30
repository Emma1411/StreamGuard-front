import { useEffect } from "react";

import { HEALTH_INTERVAL_MS, STATS_INTERVAL_MS } from "@/data/settings";
import { loadHealth, loadStats } from "@/thunks/statsThunks";

import { useAppDispatch } from "./redux";

export function useStatsPolling(): void {
  const dispatch = useAppDispatch();

  useEffect(() => {
    void dispatch(loadStats());
    void dispatch(loadHealth());
    const stats = window.setInterval(() => void dispatch(loadStats()), STATS_INTERVAL_MS);
    const health = window.setInterval(() => void dispatch(loadHealth()), HEALTH_INTERVAL_MS);
    return () => {
      window.clearInterval(stats);
      window.clearInterval(health);
    };
  }, [dispatch]);
}