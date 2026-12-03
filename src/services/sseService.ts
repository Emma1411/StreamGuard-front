import { SSE_BACKOFF_MS } from "@/data/settings";
import type { Alert, ConnectionStatus } from "@/interfaces";
import { API_URL, DEMO_MODE } from "@/utils/env";

import { openDemoStream } from "./demoService";

export interface AlertStreamHandlers {
  onStatus: (status: ConnectionStatus) => void;
  onOpen: () => void;
  onAlert: (alert: Alert) => void;
}

export interface AlertStream {
  close: () => void;
}

/**
 * Flux SSE avec :
 *  - la reconnexion automatique du navigateur (qui renvoie Last-Event-ID, donc l'API rejoue les alertes manquées) ;
 *  - une reconnexion manuelle à délai croissant si la connexion est fermée définitivement.
 * En mode démo, le flux est un rejeu d'alertes enregistrées (voir demoService.ts).
 */
export function openAlertStream(handlers: AlertStreamHandlers): AlertStream {
  if (DEMO_MODE) return openDemoStream(handlers);

  let source: EventSource | null = null;
  let timer: number | undefined;
  let retry = 0;
  let closed = false;

  const connect = () => {
    if (closed) return;
    handlers.onStatus(
      retry === 0 ? "connecting" : retry > SSE_BACKOFF_MS.length ? "offline" : "reconnecting",
    );
    const es = new EventSource(`${API_URL}/stream/alerts`);
    source = es;

    es.onopen = () => {
      retry = 0;
      handlers.onStatus("live");
      handlers.onOpen();
    };

    es.addEventListener("alert", (event) => {
      try {
        handlers.onAlert(JSON.parse((event as MessageEvent<string>).data) as Alert);
      } catch {
        // message illisible : ignoré
      }
    });

    es.onerror = () => {
      handlers.onStatus("reconnecting");
      if (es.readyState === EventSource.CLOSED) {
        es.close();
        const delay = SSE_BACKOFF_MS[Math.min(retry, SSE_BACKOFF_MS.length - 1)];
        retry += 1;
        timer = window.setTimeout(connect, delay);
      }
    };
  };

  connect();

  return {
    close() {
      closed = true;
      window.clearTimeout(timer);
      source?.close();
    },
  };
}