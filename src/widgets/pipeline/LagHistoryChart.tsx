import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import { Badge } from "@/components/Badge";
import { Card } from "@/components/Card";
import { STATS_INTERVAL_MS } from "@/data/settings";
import { CHART } from "@/data/chartColors";
import { useAppSelector } from "@/hooks/redux";
import { fmtInt, fmtLocalTime } from "@/utils/format";
import { median } from "@/utils/stats";

import styles from "./pipeline.module.css";

export function LagHistoryChart() {
  const history = useAppSelector((state) => state.stats.history);
  const detector = history.map((h) => h.detectorLag).filter((v): v is number => v !== null);
  const last = detector.length ? detector[detector.length - 1] : null;

  return (
    <Card>
      <div className={styles.chartHead}>
        <div>
          <h3 className={styles.chartTitle}>
            Historique du lag <Badge>{Math.round((history.length * STATS_INTERVAL_MS) / 60000)} min</Badge>
          </h3>
          <p className={styles.chartSub}>Un échantillon toutes les {STATS_INTERVAL_MS / 1000} s</p>
        </div>
        <div className={styles.bigValue}>
          {fmtInt(last)}
          <small>offsets résiduels (detector)</small>
        </div>
      </div>

      {history.length < 2 ? (
        <div className={styles.waiting}>En attente de données…</div>
      ) : (
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={history} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
            <CartesianGrid stroke={CHART.grid} strokeDasharray="3 3" />
            <XAxis
              dataKey="t"
              type="number"
              scale="time"
              domain={["dataMin", "dataMax"]}
              tickFormatter={(t: number) => fmtLocalTime(new Date(t))}
              tick={{ fontSize: 11, fill: CHART.axis }}
              minTickGap={40}
            />
            <YAxis tick={{ fontSize: 11, fill: CHART.axis }} width={48} />
            <Tooltip
              labelFormatter={(t) => fmtLocalTime(new Date(t as number))}
              formatter={(value, name) => [fmtInt(Number(value)), String(name)]}
            />
            <Legend />
            <Line type="monotone" dataKey="validatorLag" name="Validator" stroke={CHART.teal} dot={false} strokeWidth={2} isAnimationActive={false} />
            <Line type="monotone" dataKey="detectorLag" name="Detector" stroke={CHART.primary} dot={false} strokeWidth={2} isAnimationActive={false} />
          </LineChart>
        </ResponsiveContainer>
      )}

      <div className={styles.triplet}>
        <div className={styles.tripletItem}>
          <span>Min (detector)</span>
          <strong>{fmtInt(detector.length ? Math.min(...detector) : null)}</strong>
        </div>
        <div className={styles.tripletItem}>
          <span>Médiane</span>
          <strong>{fmtInt(median(detector))}</strong>
        </div>
        <div className={styles.tripletItem}>
          <span>Pic</span>
          <strong>{fmtInt(detector.length ? Math.max(...detector) : null)}</strong>
        </div>
      </div>
      <p className={styles.note}>
        Le lag a un plancher d'environ débit × 0,5 s (intervalle de commit de l'exactly-once) : ce n'est pas du retard.
      </p>
    </Card>
  );
}