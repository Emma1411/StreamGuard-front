import { useState } from "react";
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import { Badge } from "@/components/Badge";
import { Card } from "@/components/Card";
import { DataTable, type Column } from "@/components/DataTable";
import { EmptyState } from "@/components/EmptyState";
import { ErrorBanner } from "@/components/ErrorBanner";
import { Segmented } from "@/components/Segmented";
import { Skeleton } from "@/components/Skeleton";
import { CHART } from "@/data/chartColors";
import { RULE_LABEL } from "@/data/rules";
import type { DailyReport } from "@/interfaces";
import { fmtInt, fmtMs, fmtPct } from "@/utils/format";

import { DailyReportDetail } from "./DailyReportDetail";
import styles from "./reports.module.css";

const PERIODS: Array<{ value: number; label: string }> = [
  { value: 1, label: "Dernier jour" },
  { value: 7, label: "7 jours" },
  { value: 30, label: "30 jours" },
];

const COLUMNS: Column<DailyReport>[] = [
  { key: "date", header: "Date (UTC)", render: (r) => <span className="mono">{r.date}</span> },
  { key: "alerts", header: "Alertes", align: "right", render: (r) => <span className="mono">{fmtInt(r.alerts_total)}</span> },
  { key: "dlq", header: "Rejets DLQ", align: "right", render: (r) => <span className="mono">{fmtInt(r.dlq_total)}</span> },
  { key: "p50", header: "Latence p50", align: "right", render: (r) => <span className="mono">{fmtMs(r.latency_ms ? Math.round(r.latency_ms.p50) : null)}</span> },
  { key: "p99", header: "Latence p99", align: "right", render: (r) => <span className="mono">{fmtMs(r.latency_ms ? Math.round(r.latency_ms.p99) : null)}</span> },
  {
    key: "silent",
    header: "Règles muettes",
    render: (r) =>
      r.silent_rules.length === 0 ? (
        <Badge tone="ok">aucune</Badge>
      ) : (
        <Badge tone="warn">{r.silent_rules.map((rule) => RULE_LABEL[rule]).join(", ")}</Badge>
      ),
  },
  {
    key: "fp",
    header: "Non expliquées (simulateur)",
    align: "right",
    render: (r) => (
      <span className="mono" title={r.fp_note}>
        {r.false_positive_rate_estimate === null ? "—" : fmtPct(r.false_positive_rate_estimate * 100, 1)}
      </span>
    ),
  },
];

interface Props {
  reports: DailyReport[];
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
  onReload: () => void;
}

export function DailyReportsSection({ reports, status, error, onReload }: Props) {
  const [period, setPeriod] = useState(7);
  const [selected, setSelected] = useState<string | null>(null);

  const shown = reports.slice(0, period);
  const current = shown.find((report) => report.date === selected) ?? shown[0] ?? null;
  const totalAlerts = shown.reduce((sum, report) => sum + report.alerts_total, 0);
  const totalDlq = shown.reduce((sum, report) => sum + report.dlq_total, 0);
  const chartData = [...shown].reverse().map((report) => ({ date: report.date, alerts: report.alerts_total, dlq: report.dlq_total }));

  return (
    <>
      <div className={styles.dailyHead}>
        <div>
          <h2 className={styles.dailyTitle}>Rapports quotidiens</h2>
          <p className={styles.muted}>
            Produits chaque nuit par le DAG Airflow nightly_report (PySpark). La période compte des rapports quotidiens disponibles, pas des heures.
          </p>
        </div>
        <Segmented options={PERIODS} value={period} onChange={setPeriod} ariaLabel="Période des rapports quotidiens" />
      </div>

      {status === "failed" && <ErrorBanner message="Impossible de charger les rapports quotidiens." detail={error ?? undefined} onRetry={onReload} />}
      {(status === "idle" || status === "loading") && reports.length === 0 && <Skeleton height={220} />}
      {status === "succeeded" && reports.length === 0 && (
        <EmptyState
          title="Aucun rapport quotidien"
          description="Le DAG nightly_report écrit un rapport par jour dans data/reports/. Lance make up-airflow, puis déclenche le DAG pour une date qui a des alertes."
        />
      )}

      {shown.length > 0 && (
        <>
          <div className={styles.summaryGrid}>
            <div className={styles.summaryItem}>
              <span>Rapports sur la période</span>
              <strong>{fmtInt(shown.length)}</strong>
            </div>
            <div className={styles.summaryItem}>
              <span>Alertes cumulées</span>
              <strong>{fmtInt(totalAlerts)}</strong>
            </div>
            <div className={styles.summaryItem}>
              <span>Rejets DLQ cumulés</span>
              <strong>{fmtInt(totalDlq)}</strong>
            </div>
          </div>

          <Card padded={false}>
            <DataTable columns={COLUMNS} rows={shown} rowKey={(r) => r.date} selectedKey={current?.date ?? null} onRowClick={(r) => setSelected(r.date)} />
          </Card>

          {shown.length > 1 && (
            <Card>
              <h3 className={styles.chartTitle}>Alertes et rejets par jour</h3>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={chartData} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
                  <CartesianGrid stroke={CHART.grid} strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: CHART.axis }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: CHART.axis }} width={44} />
                  <Tooltip formatter={(value, name) => [fmtInt(Number(value)), String(name)]} />
                  <Legend />
                  <Bar dataKey="alerts" name="Alertes" fill={CHART.primary} radius={[4, 4, 0, 0]} />
                  <Bar dataKey="dlq" name="Rejets DLQ" fill={CHART.warn} radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </Card>
          )}

          {current && <DailyReportDetail report={current} />}
          <p className={styles.note}>
            « Non expliquées » : part des alertes absentes de la vérité terrain du simulateur. C'est un contrôle de cohérence, pas un taux de faux positifs.
          </p>
        </>
      )}
    </>
  );
}