import { Badge } from "@/components/Badge";
import { Card } from "@/components/Card";
import { DataTable, type Column } from "@/components/DataTable";
import { isSaturated, type BenchRow } from "@/utils/benchmarks";
import { cn } from "@/utils/cn";
import { fmtInt, fmtMs, fmtPct } from "@/utils/format";

import styles from "./benchmarks.module.css";

const num = (value: number | null) => <span className="mono">{fmtInt(value)}</span>;

const COLUMNS: Column<BenchRow>[] = [
  {
    key: "name",
    header: "Configuration",
    render: (r) => (
      <span className={styles.nameCell}>
        {r.name}
        {isSaturated(r) && <Badge tone="danger">saturé</Badge>}
      </span>
    ),
  },
  { key: "runs", header: "Rép.", align: "right", render: (r) => num(r.runs) },
  { key: "partitions", header: "Partitions", align: "right", render: (r) => num(r.partitions) },
  { key: "instances", header: "Instances", render: (r) => <span className="mono">{r.validators} val. · {r.detectors} det.</span> },
  { key: "rate", header: "Cible (msg/s)", align: "right", render: (r) => num(r.rate) },
  { key: "producer", header: "Producteur", align: "right", render: (r) => num(r.producer) },
  { key: "validator", header: "Validator", align: "right", render: (r) => num(r.validator) },
  { key: "detector", header: "Detector", align: "right", render: (r) => <strong className="mono">{fmtInt(r.detector)}</strong> },
  { key: "n", header: "Alertes (n)", align: "right", render: (r) => num(r.alerts) },
  { key: "p50", header: "p50", align: "right", render: (r) => <span className="mono">{fmtMs(r.p50)}</span> },
  { key: "p95", header: "p95", align: "right", render: (r) => <span className="mono">{fmtMs(r.p95)}</span> },
  { key: "p99", header: "p99", align: "right", render: (r) => <span className="mono">{fmtMs(r.p99)}</span> },
  { key: "lag", header: "Lag max", align: "right", render: (r) => num(r.lagMax) },
  {
    key: "cpu",
    header: "CPU detector",
    render: (r) => (
      <span className={styles.cpuCell}>
        <span className={styles.cpuBar}>
          <span className={cn(styles.cpuFill, isSaturated(r) && styles.cpuHot)} style={{ width: `${Math.min(100, r.cpu ?? 0)}%` }} />
        </span>
        <span className="mono">{fmtPct(r.cpu, 0)}</span>
      </span>
    ),
  },
];

export function ConfigTable({ rows }: { rows: BenchRow[] }) {
  return (
    <Card padded={false}>
      <div className={styles.tableHead}>
        <div>
          <h2 className={styles.tableTitle}>Résultats par configuration</h2>
          <p className={styles.muted}>Médiane des exécutions disponibles. Débits en msg/s ; latences des alertes en ms.</p>
        </div>
        <Badge tone="primary">{rows.length} configuration{rows.length > 1 ? "s" : ""}</Badge>
      </div>
      <DataTable columns={COLUMNS} rows={rows} rowKey={(r) => r.name} empty="Aucune mesure." />
      <p className={styles.foot}>
        Une ligne n'a qu'une valeur par exécution : avec peu de répétitions ou peu d'alertes, les percentiles sont indicatifs.
        Les offsets du detector incluent les marqueurs de transaction.
      </p>
    </Card>
  );
}