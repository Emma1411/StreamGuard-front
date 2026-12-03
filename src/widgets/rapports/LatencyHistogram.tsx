import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import { Card } from "@/components/Card";
import { CHART } from "@/data/chartColors";
import { fmtInt, fmtMs } from "@/utils/format";
import type { JournalStats } from "@/utils/reports";
import { latencyHistogram } from "@/utils/reports";

import styles from "./reports.module.css";

export function LatencyHistogram({ stats }: { stats: JournalStats }) {
  const bins = latencyHistogram(stats.latencies);

  return (
    <Card>
      <div className={styles.chartHead}>
        <div>
          <h3 className={styles.chartTitle}>Distribution de la latence des alertes</h3>
          <p className={styles.chartSub}>detected_at − produced_at, en ms, sur les alertes affichées</p>
        </div>
      </div>
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={bins} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
          <CartesianGrid stroke={CHART.grid} strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="label" tick={{ fontSize: 10, fill: CHART.axis }} interval={0} />
          <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: CHART.axis }} width={40} />
          <Tooltip formatter={(value) => [fmtInt(Number(value)), "Alertes"]} />
          <Bar dataKey="count" name="Alertes" fill={CHART.primary} radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
      <div className={styles.triplet}>
        <div className={styles.tripletItem}>
          <span>p50</span>
          <strong>{fmtMs(stats.p50)}</strong>
        </div>
        <div className={styles.tripletItem}>
          <span>p95</span>
          <strong>{fmtMs(stats.p95)}</strong>
        </div>
        <div className={styles.tripletItem}>
          <span>p99</span>
          <strong>{fmtMs(stats.p99)}</strong>
        </div>
      </div>
    </Card>
  );
}