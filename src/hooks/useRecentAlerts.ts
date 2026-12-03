import { useCallback, useEffect, useState } from "react";

import type { Alert } from "@/interfaces";
import { getRecentAlerts } from "@/services/alertsService";

interface State {
  alerts: Alert[];
  status: "loading" | "ready" | "error";
  error: string | null;
}

/** Alertes en mémoire de l'API (500 maximum), chargées à l'ouverture et à chaque rafraîchissement. */
export function useRecentAlerts(limit = 500) {
  const [state, setState] = useState<State>({ alerts: [], status: "loading", error: null });
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setState((previous) => ({ ...previous, status: "loading", error: null }));
    getRecentAlerts(limit, controller.signal)
      .then((alerts) => setState({ alerts, status: "ready", error: null }))
      .catch((e: unknown) => {
        if (controller.signal.aborted) return;
        setState((previous) => ({
          ...previous,
          status: "error",
          error: e instanceof Error ? e.message : String(e),
        }));
      });
    return () => controller.abort();
  }, [limit, tick]);

  const reload = useCallback(() => setTick((value) => value + 1), []);
  return { ...state, reload };
}