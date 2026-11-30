import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import { Card } from "@/components/Card";
import { CHART } from "@/data/chartColors";
import type { BenchRow } from "@/utils/benchmarks";
import { fmtMs } from "@/utils/format";

import styles from "./benchmarks.module.css";

export function LatencyCurveChart({ rows }: { rows: BenchRow[] }) {
  return (
    <Card>
      <h3 className={styles.chartTitle}>Latence des alertes (échelle logarithmique)</h3>
      <p className={styles.chartSub}>p50 et p99, de bout en bout (detected_at − produced_at)</p>
      <ResponsiveContainer width="100%" height={280}>
        <LineChart data={rows} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
          <CartesianGrid stroke={CHART.grid} strokeDasharray="3 3" />
          <XAxis dataKey="name" tick={{ fontSize: 11, fill: CHART.axis }} />
          <YAxis
            scale="log"
            domain={[10, "auto"]}
            allowDataOverflow
            tick={{ fontSize: 11, fill: CHART.axis }}
            width={60}
            tickFormatter={(v: number) => fmtMs(v)}
          />
          <Tooltip formatter={(value, name) => [fmtMs(Number(value)), String(name)]} />
          <Legend />
          <Line type="monotone" dataKey="p50" name="p50" stroke={CHART.teal} strokeWidth={2} connectNulls isAnimationActive={false} />
          <Line type="monotone" dataKey="p99" name="p99" stroke={CHART.danger} strokeWidth={2} connectNulls isAnimationActive={false} />
        </LineChart>
      </ResponsiveContainer>
    </Card>
  );
}