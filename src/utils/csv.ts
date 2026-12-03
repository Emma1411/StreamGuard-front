import type { Alert } from "@/interfaces";

import { alertLatencyMs } from "./alerts";

const escape = (value: string | number): string => {
  const text = String(value);
  return /[",\n;]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

const HEADER = [
  "alert_id",
  "transaction_id",
  "account_id",
  "rule",
  "score",
  "reason",
  "event_time",
  "produced_at",
  "detected_at",
  "latency_ms",
];

export function alertsToCsv(alerts: Alert[]): string {
  const rows = alerts.map((a) =>
    [
      a.alert_id,
      a.transaction_id,
      a.account_id,
      a.rule,
      a.score,
      a.reason,
      a.event_time,
      a.produced_at,
      a.detected_at,
      alertLatencyMs(a),
    ]
      .map(escape)
      .join(","),
  );
  return [HEADER.join(","), ...rows].join("\n");
}

// le BOM permet à Excel de lire correctement les accents
export function downloadText(filename: string, text: string, mime = "text/csv;charset=utf-8"): void {
  const blob = new Blob(["\uFEFF", text], { type: mime });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}