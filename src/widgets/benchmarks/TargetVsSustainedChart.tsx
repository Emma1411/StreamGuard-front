import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import { Card } from "@/components/Card";
import { CHART } from "@/data/chartColors";
import type { BenchRow } from "@/utils/benchmarks";
import { fmtInt } from "@/utils/format";

import styles from "./benchmarks.module.css";

export function TargetVsSustainedChart({ rows }: { rows: BenchRow[] }) {
  return (
    <Card>
      <h3 className={styles.chartTitle}>Débit cible et débit soutenu</h3>
      <p className={styles.chartSub}>msg/s par configuration</p>
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={rows} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
          <CartesianGrid stroke={CHART.grid} strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="name" tick={{ fontSize: 11, fill: CHART.axis }} />
          <YAxis tick={{ fontSize: 11, fill: CHART.axis }} width={52} tickFormatter={(v: number) => fmtInt(v)} />
          <Tooltip formatter={(value, name) => [fmtInt(Number(value)), String(name)]} />
          <Legend />
          <Bar dataKey="rate" name="Cible" fill={CHART.primarySoft} radius={[4, 4, 0, 0]} />
          <Bar dataKey="validator" name="Validator" fill={CHART.teal} radius={[4, 4, 0, 0]} />
          <Bar dataKey="detector" name="Detector" fill={CHART.primary} radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </Card>
  );
}