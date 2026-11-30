import { Badge } from "@/components/Badge";
import { Card } from "@/components/Card";
import { DataTable, type Column } from "@/components/DataTable";
import { RuleBadge } from "@/components/RuleBadge";
import { RULE_LABEL, RULES } from "@/data/rules";
import type { Alert } from "@/interfaces";
import { alertLatencyMs, isHighScore } from "@/utils/alerts";
import { cn } from "@/utils/cn";
import { fmtDec, fmtMs, fmtUtcDateTime, shortId } from "@/utils/format";

import styles from "./compte.module.css";

const CORE_RULES = RULES.filter((rule) => rule !== "ML_SCORE");

const COLUMNS: Column<Alert>[] = [
  { key: "time", header: "Horodatage (UTC)", render: (a) => <span className="mono">{fmtUtcDateTime(a.event_time)}</span> },
  { key: "rule", header: "Règle", render: (a) => <RuleBadge rule={a.rule} /> },
  {
    key: "score",
    header: "Score",
    align: "right",
    render: (a) => <span className={cn("mono", isHighScore(a) && styles.scoreHigh)}>{fmtDec(a.score, 2)}</span>,
  },
  { key: "reason", header: "Raison", render: (a) => <span className={styles.reasonCell}>{a.reason}</span> },
  { key: "tx", header: "Transaction", render: (a) => <span className="mono">{shortId(a.transaction_id)}</span> },
  { key: "latency", header: "Latence", align: "right", render: (a) => <span className="mono">{fmtMs(alertLatencyMs(a))}</span> },
];

export function AccountAlertsTable({ alerts }: { alerts: Alert[] }) {
  return (
    <Card padded={false}>
      <div className={styles.tableHead}>
        <span className={styles.cardTitle}>
          Historique des alertes associées <Badge tone="danger">{alerts.length} en mémoire</Badge>
        </span>
        <span className={styles.muted}>Règles évaluées : {CORE_RULES.map((rule) => RULE_LABEL[rule]).join(", ")}</span>
      </div>
      <DataTable
        columns={COLUMNS}
        rows={alerts}
        rowKey={(a) => a.alert_id}
        empty="Aucune alerte en mémoire pour ce compte."
      />
    </Card>
  );
}