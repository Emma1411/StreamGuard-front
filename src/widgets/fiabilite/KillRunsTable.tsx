import { Badge } from "@/components/Badge";
import { Card } from "@/components/Card";
import { DataTable, type Column } from "@/components/DataTable";
import { runIdFromFile, type ChaosEntry } from "@/utils/chaos";
import { fmtDateTime, fmtDec, fmtInt } from "@/utils/format";

import styles from "./fiabilite.module.css";

type KillEntry = ChaosEntry<"kill-detector">;

const COLUMNS: Column<KillEntry>[] = [
  { key: "id", header: "Exécution", render: (e) => <span className="mono">{runIdFromFile(e.file)}</span> },
  { key: "at", header: "Date", render: (e) => fmtDateTime(e.data.at) },
  {
    key: "kill",
    header: "Point de kill",
    align: "right",
    render: (e) => (e.data.kill_fraction === undefined ? "—" : `${fmtDec(e.data.kill_fraction * 100, 0)} %`),
  },
  { key: "before", header: "Alertes (sans panne)", align: "right", render: (e) => <span className="mono">{fmtInt(e.data.alerts_baseline)}</span> },
  { key: "after", header: "Alertes (après kill)", align: "right", render: (e) => <span className="mono">{fmtInt(e.data.alerts_after_kill)}</span> },
  { key: "dup", header: "Doublons", align: "right", render: (e) => <span className="mono">{fmtInt(e.data.duplicates_after_kill)}</span> },
  { key: "missing", header: "Manquantes", align: "right", render: (e) => <span className="mono">{fmtInt(e.data.missing_after_kill)}</span> },
  { key: "aborted", header: "Écritures annulées", align: "right", render: (e) => <span className="mono">{fmtInt(e.data.aborted_records_hidden_by_read_committed)}</span> },
  { key: "recovery", header: "Reprise", align: "right", render: (e) => <span className="mono">{fmtDec(e.data.recovery_seconds, 1)} s</span> },
  {
    key: "status",
    header: "Statut",
    render: (e) => (e.data.passed ? <Badge tone="ok">Conforme</Badge> : <Badge tone="danger">Écart</Badge>),
  },
];

export function KillRunsTable({ entries }: { entries: KillEntry[] }) {
  const ok = entries.filter((e) => e.data.passed).length;

  return (
    <Card padded={false}>
      <div className={styles.tableHead}>
        <div>
          <h2 className={styles.tableTitle}>Kill du detector : exécutions détaillées</h2>
          <p className={styles.muted}>
            Alertes identiques à l'exécution sans panne, ni doublon ni perte. Le point de kill n'est enregistré que pour les exécutions récentes.
          </p>
        </div>
        <Badge tone={ok === entries.length ? "ok" : "danger"}>
          {ok} / {entries.length} conformes
        </Badge>
      </div>
      <DataTable columns={COLUMNS} rows={entries} rowKey={(e) => e.file} empty="Aucune exécution enregistrée." />
    </Card>
  );
}