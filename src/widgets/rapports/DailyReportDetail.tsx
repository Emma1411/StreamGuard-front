import { Download } from "lucide-react";
import { Link } from "react-router-dom";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { DataTable, type Column } from "@/components/DataTable";
import { RuleBadge } from "@/components/RuleBadge";
import { CHART } from "@/data/chartColors";
import { RULE_LABEL, RULES } from "@/data/rules";
import type { DailyReport, RuleReportRow } from "@/interfaces";
import { comptePath } from "@/routes/paths";
import { downloadJson } from "@/utils/download";
import { fmtDec, fmtInt, fmtMs, shortId } from "@/utils/format";

import styles from "./reports.module.css";

const COLUMNS: Column<RuleReportRow>[] = [
  { key: "rule", header: "Règle", render: (r) => <RuleBadge rule={r.rule} /> },
  { key: "alerts", header: "Alertes", align: "right", render: (r) => <span className="mono">{fmtInt(r.alerts)}</span> },
  { key: "accounts", header: "Comptes", align: "right", render: (r) => <span className="mono">{fmtInt(r.accounts)}</span> },
  { key: "score", header: "Score moyen", align: "right", render: (r) => <span className="mono">{fmtDec(r.avg_score, 2)}</span> },
  { key: "p50", header: "Latence p50", align: "right", render: (r) => <span className="mono">{fmtMs(r.latency_p50_ms === null ? null : Math.round(r.latency_p50_ms))}</span> },
  { key: "p99", header: "Latence p99", align: "right", render: (r) => <span className="mono">{fmtMs(r.latency_p99_ms === null ? null : Math.round(r.latency_p99_ms))}</span> },
];

export function DailyReportDetail({ report }: { report: DailyReport }) {
  const detail =
    report.by_rule_detail ??
    RULES.filter((rule) => (report.alerts_by_rule[rule] ?? 0) > 0).map<RuleReportRow>((rule) => ({
      rule,
      alerts: report.alerts_by_rule[rule] ?? 0,
      accounts: 0,
      avg_score: null,
      latency_p50_ms: null,
      latency_p99_ms: null,
    }));

  const perHour = new Map((report.by_hour ?? []).map((point) => [point.hour, point.alerts]));
  const hours = Array.from({ length: 24 }, (_, hour) => ({ label: `${hour} h`, alerts: perHour.get(hour) ?? 0 }));
  const missingDetails = !report.by_rule_detail || !report.by_hour || !report.top_accounts;

  return (
    <div className={styles.detailGrid}>
      <Card padded={false}>
        <div className={styles.dailyHead} style={{ padding: "var(--space-4) var(--space-5)" }}>
          <div>
            <h3 className={styles.chartTitle}>Rapport du {report.date}</h3>
            <p className={styles.chartSub}>
              {report.generated_at ? `Généré le ${report.generated_at.slice(0, 19).replace("T", " ")} UTC` : "Date de génération inconnue"}
            </p>
          </div>
          <Button size="sm" icon={<Download size={14} />} onClick={() => downloadJson(`rapport-${report.date}.json`, report)}>
            Télécharger (JSON)
          </Button>
        </div>
        <DataTable columns={COLUMNS} rows={detail} rowKey={(r) => r.rule} empty="Aucune alerte ce jour-là." />
        {missingDetails && (
          <p className={styles.note} style={{ padding: "0 var(--space-5) var(--space-4)" }}>
            Ce rapport a été produit avant l'ajout du détail par règle, par heure et des comptes les plus touchés. Relance le DAG pour cette date.
          </p>
        )}
      </Card>

      <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)" }}>
        {report.by_hour && (
          <Card>
            <h3 className={styles.chartTitle}>Alertes par heure (UTC)</h3>
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={hours} margin={{ top: 8, right: 4, bottom: 0, left: 0 }}>
                <CartesianGrid stroke={CHART.grid} strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 9, fill: CHART.axis }} interval={3} />
                <YAxis allowDecimals={false} tick={{ fontSize: 10, fill: CHART.axis }} width={32} />
                <Tooltip formatter={(value) => [fmtInt(Number(value)), "Alertes"]} />
                <Bar dataKey="alerts" name="Alertes" fill={CHART.primary} radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        )}
        {report.top_accounts && (
          <Card>
            <h3 className={styles.chartTitle}>Comptes les plus touchés</h3>
            <ul className={styles.topList} style={{ marginTop: "var(--space-3)" }}>
              {report.top_accounts.slice(0, 8).map((account) => (
                <li key={account.account_id}>
                  <Link to={comptePath(account.account_id)} className="mono">
                    {shortId(account.account_id)}
                  </Link>
                  <span className={styles.muted}>{account.rules.map((rule) => RULE_LABEL[rule]).join(", ")}</span>
                 <span className={styles.count}>{fmtInt(account.alerts)}</span>
                </li>
              ))}
              {report.top_accounts.length === 0 && <li className={styles.muted}>Aucun compte.</li>}
            </ul>
          </Card>
        )}
      </div>
    </div>
  );
}