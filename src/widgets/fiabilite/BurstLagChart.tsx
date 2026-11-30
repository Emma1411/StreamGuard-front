import { useMemo, useState } from "react";
import { CartesianGrid, Legend, Line, LineChart, ReferenceArea, ReferenceDot, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import { Card } from "@/components/Card";
import { CHART } from "@/data/chartColors";
import type { BurstReport } from "@/interfaces";
import { analyzeBurst, type ChaosEntry, type SeriesAnalysis } from "@/utils/chaos";
import { fmtDateTime, fmtInt, fmtSec } from "@/utils/format";

import styles from "./fiabilite.module.css";

function recoveryText(analysis: SeriesAnalysis | null): string {
  if (!analysis) return "—";
  if (!analysis.saturated) return "pas de saturation";
  if (analysis.recoveredAfterEndS === null) return "non revenu au niveau de base";
  if (analysis.recoveredAfterEndS < 0) return "avant la fin de la rafale";
  return `${fmtSec(analysis.recoveredAfterEndS)} après la fin de la rafale`;
}

export function BurstLagChart({ reports }: { reports: ChaosEntry<"burst">[] }) {
  const [index, setIndex] = useState(reports.length - 1);
  const current = reports[Math.min(Math.max(index, 0), reports.length - 1)];
  const report: BurstReport = current.data;
  const analysis = useMemo(() => analyzeBurst(report), [report]);

  return (
    <Card>
      <div className={styles.burstHead}>
        <div>
          <h2 className={styles.tableTitle}>Lag pendant la rafale ×10</h2>
          <p className={styles.muted}>
            {fmtInt(report.base_rate)} → {fmtInt(report.burst_rate)} msg/s, de t = {report.burst_started_at_s} s à t = {report.burst_ended_at_s} s
          </p>
        </div>
        {reports.length > 1 && (
          <select className={styles.select} value={Math.min(index, reports.length - 1)} onChange={(e) => setIndex(Number(e.target.value))} aria-label="Exécution de la rafale">
            {reports.map((entry, i) => (
              <option key={entry.file} value={i}>
                {fmtDateTime(entry.data.at)}
              </option>
            ))}
          </select>
        )}
      </div>

      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={report.timeline} margin={{ top: 16, right: 16, bottom: 0, left: 0 }}>
          <CartesianGrid stroke={CHART.grid} strokeDasharray="3 3" />
          <XAxis
            dataKey="t"
            type="number"
            domain={[0, "dataMax"]}
            tickFormatter={(t: number) => `${Math.round(t)} s`}
            tick={{ fontSize: 11, fill: CHART.axis }}
          />
          <YAxis tick={{ fontSize: 11, fill: CHART.axis }} width={56} tickFormatter={(v: number) => fmtInt(v)} />
          <Tooltip
            labelFormatter={(t) => `t = ${t} s`}
            formatter={(value, name) => [fmtInt(Number(value)), String(name)]}
          />
          <Legend />
          <ReferenceArea x1={report.burst_started_at_s} x2={report.burst_ended_at_s} fill={CHART.band} fillOpacity={0.7} label={{ value: "Rafale", position: "insideTop", fontSize: 11, fill: CHART.primary }} />
          <Line type="monotone" dataKey="lag_validator" name="Lag validator" stroke={CHART.teal} dot={false} strokeWidth={2} isAnimationActive={false} />
          <Line type="monotone" dataKey="lag_detector" name="Lag detector" stroke={CHART.primary} dot={false} strokeWidth={2} isAnimationActive={false} />
          <ReferenceDot x={report.peak_lag_detector_at_s} y={report.peak_lag_detector} r={5} fill={CHART.danger} stroke="none" />
          <ReferenceDot x={report.peak_lag_validator_at_s} y={report.peak_lag_validator} r={5} fill={CHART.warn} stroke="none" />
        </LineChart>
      </ResponsiveContainer>

      <div className={styles.summaryGrid}>
        <div className={styles.summaryItem}>
          <span>Pic du validator</span>
          <strong>{fmtInt(report.peak_lag_validator)} à t = {report.peak_lag_validator_at_s} s</strong>
        </div>
        <div className={styles.summaryItem}>
          <span>Pic du detector</span>
          <strong>{fmtInt(report.peak_lag_detector)} à t = {report.peak_lag_detector_at_s} s</strong>
        </div>
        <div className={styles.summaryItem}>
          <span>Retour au niveau de base · validator</span>
          <strong>{recoveryText(analysis.validator)}</strong>
        </div>
        <div className={styles.summaryItem}>
          <span>Retour au niveau de base · detector</span>
          <strong>{recoveryText(analysis.detector)}</strong>
        </div>
      </div>
    </Card>
  );
}