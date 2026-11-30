import { useEffect } from "react";

import { FLUSH_MS } from "@/data/settings";
import type { Alert } from "@/interfaces";
import { openAlertStream } from "@/services/sseService";
import { alertsReceived, statusChanged } from "@/slices/alertsSlice";
import { backfillAlerts } from "@/thunks/alertsThunks";

import { useAppDispatch } from "./redux";

/**
 * Ouvre le flux SSE une fois pour toute l'application.
 * Les alertes sont regroupées toutes les 300 ms avant d'être envoyées au store
 * (peu de rendus pendant une rafale) ; la déduplication par alert_id se fait dans le slice.
 */
export function useAlertStream(): void {
  const dispatch = useAppDispatch();

  useEffect(() => {
    let buffer: Alert[] = [];

    const flush = window.setInterval(() => {
      if (buffer.length === 0) return;
      const batch = buffer;
      buffer = [];
      dispatch(alertsReceived({ alerts: batch, live: true }));
    }, FLUSH_MS);

    const stream = openAlertStream({
      onStatus: (status) => {
        dispatch(statusChanged(status));
      },
      onOpen: () => {
        void dispatch(backfillAlerts());
      },
      onAlert: (alert) => {
        buffer.push(alert);
      },
    });

    return () => {
      window.clearInterval(flush);
      stream.close();
    };
  }, [dispatch]);
}