import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import { Card } from "@/components/Card";
import { CHART } from "@/data/chartColors";
import { useAppSelector } from "@/hooks/redux";
import { fmtInt, fmtLocalTime } from "@/utils/format";

import styles from "./pipeline.module.css";

export function ThroughputChart() {
  const history = useAppSelector((state) => state.stats.history);
  const last = history.length ? history[history.length - 1] : null;

  return (
    <Card>
      <div className={styles.chartHead}>
        <div>
          <h3 className={styles.chartTitle}>Débit de traitement</h3>
          <p className={styles.chartSub}>Offsets validés par seconde, validator et detector</p>
        </div>
        <div className={styles.bigValue}>
          {fmtInt(last?.validatorRate)}
          <small>msg/s (validator)</small>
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
            <Line type="monotone" dataKey="validatorRate" name="Validator" stroke={CHART.teal} dot={false} strokeWidth={2} isAnimationActive={false} />
            <Line type="monotone" dataKey="detectorRate" name="Detector" stroke={CHART.primary} dot={false} strokeWidth={2} isAnimationActive={false} />
          </LineChart>
        </ResponsiveContainer>
      )}

      <div className={styles.triplet}>
        <div className={styles.tripletItem}>
          <span>Validator</span>
          <strong>{fmtInt(last?.validatorRate)} msg/s</strong>
        </div>
        <div className={styles.tripletItem}>
          <span>Detector</span>
          <strong>{fmtInt(last?.detectorRate)} offsets/s</strong>
        </div>
        <div className={styles.tripletItem}>
          <span>Écart</span>
          <strong>
            {last?.validatorRate != null && last?.detectorRate != null
              ? fmtInt(last.validatorRate - last.detectorRate)
              : "—"}
          </strong>
        </div>
      </div>
      <p className={styles.note}>Les offsets du detector incluent les marqueurs de transaction de l'exactly-once.</p>
    </Card>
  );
}