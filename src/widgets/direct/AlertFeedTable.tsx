import { ListTree } from "lucide-react";
import { useRef, useState } from "react";
import { Link } from "react-router-dom";

import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { DataTable, type Column } from "@/components/DataTable";
import { RuleBadge } from "@/components/RuleBadge";
import { PAGE_SIZE } from "@/data/settings";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import type { Alert } from "@/interfaces";
import { PATHS } from "@/routes/paths";
import { selectAllAlerts, selectVisibleAlerts } from "@/slices/alertsSlice";
import { alertSelected } from "@/slices/uiSlice";
import { alertLatencyMs, isHighScore } from "@/utils/alerts";
import { cn } from "@/utils/cn";
import { fmtDec, fmtInt, fmtMs, fmtTime, shortId } from "@/utils/format";

import styles from "./direct.module.css";

const LIVE_WINDOW_MS = 5000; // une alerte détectée il y a moins de 5 s est « nouvelle » (surbrillance)

export function AlertFeedTable() {
  const dispatch = useAppDispatch();
  const alerts = useAppSelector(selectVisibleAlerts);
  const everything = useAppSelector(selectAllAlerts);
  const selectedId = useAppSelector((state) => state.ui.selectedAlertId);
  const frozen = useAppSelector((state) => state.ui.frozen !== null);
  const dropped = useAppSelector((state) => state.stats.stats?.sse_dropped ?? 0);
  const [page, setPage] = useState(0);

  const pages = Math.max(1, Math.ceil(alerts.length / PAGE_SIZE));
  const current = Math.min(page, pages - 1);
  const rows = alerts.slice(current * PAGE_SIZE, (current + 1) * PAGE_SIZE);

  // repère les lignes arrivées en direct après le premier rendu (l'historique chargé ensuite n'est pas « nouveau »)
  const knownRef = useRef<Set<string> | null>(null);
  const liveRef = useRef<Set<string>>(new Set());
  if (knownRef.current === null) {
    knownRef.current = new Set(everything.map((alert) => alert.alert_id));
  } else {
    for (const alert of everything) {
      if (!knownRef.current.has(alert.alert_id)) {
        knownRef.current.add(alert.alert_id);
        if (Date.now() - Date.parse(alert.detected_at) < LIVE_WINDOW_MS) liveRef.current.add(alert.alert_id);
      }
    }
  }

  const columns: Column<Alert>[] = [
    {
      key: "time",
      header: "Heure",
      render: (alert) => (
        <span className={cn(styles.timeCell, alert.alert_id === selectedId && styles.timeSelected)}>
          {fmtTime(alert.detected_at)}
        </span>
      ),
    },
    { key: "rule", header: "Règle", render: (alert) => <RuleBadge rule={alert.rule} /> },
    {
      key: "score",
      header: "Score",
      align: "right",
      render: (alert) => (
        <span className={cn(styles.scoreCell, isHighScore(alert) && styles.scoreHigh)}>
          {fmtDec(alert.score, 2)}
        </span>
      ),
    },
    {
      key: "reason",
      header: "Raison technique",
      render: (alert) => (
        <span className={styles.reasonCell} title={alert.reason}>
          {alert.reason}
        </span>
      ),
    },
    {
      key: "account",
      header: "Compte",
      render: (alert) => (
        <Link
          className={styles.accountLink}
          to={`${PATHS.compte}?id=${encodeURIComponent(alert.account_id)}`}
          onClick={(event) => event.stopPropagation()}
        >
          {shortId(alert.account_id)}
        </Link>
      ),
    },
    {
      key: "latency",
      header: "Latence",
      align: "right",
      render: (alert) => <span className="mono">{fmtMs(alertLatencyMs(alert))}</span>,
    },
  ];

  return (
    <Card padded={false}>
      <div className={styles.feedHead}>
        <span className={styles.feedTitle}>
          <ListTree size={18} aria-hidden="true" />
          Flux d'alertes
        </span>
        <span className={cn(styles.feedState, frozen && styles.feedStateFrozen)}>
          {frozen ? "Figé" : "Synchronisé"}
        </span>
      </div>

      <DataTable
        columns={columns}
        rows={rows}
        rowKey={(alert) => alert.alert_id}
        selectedKey={selectedId}
        highlightKeys={liveRef.current}
        onRowClick={(alert) => dispatch(alertSelected(alert.alert_id))}
        empty="Aucune alerte pour l'instant. Lance un simulateur : make sim"
      />

      <div className={styles.feedFoot}>
        <span>
          {dropped === 0 ? "Aucun événement perdu côté SSE" : `${fmtInt(dropped)} événements perdus côté SSE`}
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