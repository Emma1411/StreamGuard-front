import type { ConnectionStatus } from "@/interfaces";
import { cn } from "@/utils/cn";

import styles from "./StatusPill.module.css";

export type ApiState = "ok" | "degraded" | "down" | "unknown";

const LABEL: Record<ConnectionStatus, string> = {
  connecting: "Connexion…",
  live: "Direct",
  reconnecting: "Reconnexion…",
  offline: "Hors ligne",
};

const API_LABEL: Record<Exclude<ApiState, "unknown">, string> = {
  ok: "OK",
  degraded: "dégradée",
  down: "injoignable",
};

interface Props {
  status: ConnectionStatus;
  api: ApiState;
}

export function StatusPill({ status, api }: Props) {
  return (
    <span className={cn(styles.pill, styles[status])} role="status">
      <span className={styles.dot} aria-hidden="true" />
      <strong>{LABEL[status]}</strong>
      {api !== "unknown" && (
        <span className={cn(styles.api, api !== "ok" && styles.apiWarn)}>API {API_LABEL[api]}</span>
      )}
    </span>
  );
}