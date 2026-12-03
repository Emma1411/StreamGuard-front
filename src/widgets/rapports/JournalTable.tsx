import { Download, Eye, ScrollText } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";

import { Badge } from "@/components/Badge";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { DataTable, type Column } from "@/components/DataTable";
import { RuleBadge } from "@/components/RuleBadge";
import { PAGE_SIZE } from "@/data/settings";
import type { Alert } from "@/interfaces";
import { comptePath } from "@/routes/paths";
import { alertLatencyMs, isHighScore } from "@/utils/alerts";
import { cn } from "@/utils/cn";
import { downloadJson } from "@/utils/download";
import { fmtDec, fmtMs, fmtUtcDateTime, shortId } from "@/utils/format";

import styles from "./reports.module.css";

interface Props {
  alerts: Alert[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

export function JournalTable({ alerts, selectedId, onSelect }: Props) {
  const [page, setPage] = useState(0);
  const pages = Math.max(1, Math.ceil(alerts.length / PAGE_SIZE));
  const current = Math.min(page, pages - 1);
  const rows = alerts.slice(current * PAGE_SIZE, (current + 1) * PAGE_SIZE);

  const columns: Column<Alert>[] = [
    {
      key: "ref",
      header: "Référence",
      render: (a) => (
        <span className={styles.refCell}>
          <span className={styles.refId}>{a.alert_id.slice(0, 8)}</span>
          {a.seq !== undefined && <span className={styles.refSeq}>#{a.seq}</span>}
        </span>
      ),
    },
    { key: "time", header: "Détectée (UTC)", render: (a) => <span className={styles.timeCell}>{fmtUtcDateTime(a.detected_at)}</span> },
    {
      key: "account",
      header: "Compte",
      render: (a) => (
        <Link className={styles.accountLink} to={comptePath(a.account_id)} onClick={(event) => event.stopPropagation()}>
          {shortId(a.account_id)}
        </Link>
      ),
    },
    { key: "rule", header: "Règle", render: (a) => <RuleBadge rule={a.rule} /> },
    {
      key: "score",
      header: "Score",
      align: "right",
      render: (a) => <span className={cn("mono", isHighScore(a) && styles.scoreHigh)}>{fmtDec(a.score, 2)}</span>,
    },
    { key: "reason", header: "Mesure", render: (a) => <span className={styles.reasonCell} title={a.reason}>{a.reason}</span> },
    { key: "latency", header: "Latence", align: "right", render: (a) => <span className="mono">{fmtMs(alertLatencyMs(a))}</span> },
    {
      key: "actions",
      header: "Actions",
      align: "right",
      render: (a) => (
        <span className={styles.actions}>
          <Button
            size="sm"
            variant="ghost"
            aria-label="Inspecter l'alerte"
            icon={<Eye size={16} />}
            onClick={(event) => {
              event.stopPropagation();
              onSelect(a.alert_id);
            }}
          />
          <Button
            size="sm"
            variant="ghost"
            aria-label="Télécharger l'alerte (JSON)"
            icon={<Download size={16} />}
            onClick={(event) => {
              event.stopPropagation();
              downloadJson(`alerte-${a.alert_id.slice(0, 8)}.json`, a);
            }}
          />
        </span>
      ),
    },
  ];

  return (
    <Card padded={false}>
      <div className={styles.journalHead}>
        <span className={styles.journalTitle}>
          <ScrollText size={18} aria-hidden="true" />
          Journal des alertes <Badge>{alerts.length} entrées</Badge>
        </span>
      </div>
      <DataTable
        columns={columns}
        rows={rows}
        rowKey={(a) => a.alert_id}
        selectedKey={selectedId}
        onRowClick={(a) => onSelect(a.alert_id)}
        empty="Aucune alerte ne correspond aux filtres."
      />
      <div className={styles.foot}>
        <span>
          Affichage {alerts.length === 0 ? 0 : current * PAGE_SIZE + 1}–{Math.min(alerts.length, (current + 1) * PAGE_SIZE)} sur {alerts.length}
        </span>
        <div className={styles.pager}>
          <Button size="sm" onClick={() => setPage(Math.max(0, current - 1))} disabled={current === 0}>
            Précédent
          </Button>
          <span className="mono">
            Page {current + 1} / {pages}
          </span>
          <Button size="sm" onClick={() => setPage(Math.min(pages - 1, current + 1))} disabled={current >= pages - 1}>
            Suivant
          </Button>
        </div>
      </div>
    </Card>
  );
}