import { Card } from "@/components/Card";
import type { Alert, Profile } from "@/interfaces";
import { parseAmountReason, type AmountDeviation } from "@/utils/alerts";
import { fmtMoney } from "@/utils/format";

import styles from "./compte.module.css";

interface Props {
  profile: Profile;
  alerts: Alert[];
}

interface AmountPoint {
  alert: Alert;
  dev: AmountDeviation;
}

const W = 640;
const H = 230;
const PAD = { left: 24, right: 24 };
const AXIS_Y = 160;
const BAND_TOP = 70;

export function DispersionChart({ profile, alerts }: Props) {
  const points: AmountPoint[] = alerts.flatMap((alert) => {
    const dev = parseAmountReason(alert.reason);
    return dev ? [{ alert, dev }] : [];
  });

  const max = Math.max(profile.mean + profile.std, ...points.map((p) => p.dev.amount), 1) * 1.1;
  const x = (value: number) => PAD.left + (value / max) * (W - PAD.left - PAD.right);
  const bandLow = Math.max(0, profile.mean - profile.std);
  const bandHigh = profile.mean + profile.std;
  const ticks = [0, max / 2, max];

  return (
    <Card>
      <div className={styles.cardHead}>
        <div>
          <h2 className={styles.cardTitle}>Dispersion du montant</h2>
          <p className={styles.cardSub}>
            Moyenne et bande ±1 σ du profil, avec les montants des alertes de montant du compte.
          </p>
        </div>
        {points.length > 0 && <span className={styles.chipDanger}>{points.length} alerte(s) de montant</span>}
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} className={styles.chart} role="img" aria-label="Dispersion des montants du compte">
        <rect x={x(bandLow)} y={BAND_TOP} width={Math.max(2, x(bandHigh) - x(bandLow))} height={AXIS_Y - BAND_TOP} className={styles.band} />
        <text x={x(bandLow) + 4} y={BAND_TOP + 14} className={styles.chartLabel}>
          μ ± σ
        </text>
        <line x1={PAD.left} x2={W - PAD.right} y1={AXIS_Y} y2={AXIS_Y} className={styles.axis} />
        {ticks.map((tick) => (
          <g key={tick}>
            <line x1={x(tick)} x2={x(tick)} y1={AXIS_Y} y2={AXIS_Y + 5} className={styles.axis} />
            <text x={x(tick)} y={AXIS_Y + 20} textAnchor={tick === 0 ? "start" : tick === max ? "end" : "middle"} className={styles.chartLabel}>
              {fmtMoney(tick)}
            </text>
          </g>
        ))}
        <line x1={x(profile.mean)} x2={x(profile.mean)} y1={BAND_TOP - 18} y2={AXIS_Y} className={styles.mean} />
        <text x={x(profile.mean)} y={BAND_TOP - 24} textAnchor="middle" className={styles.chartLabelPrimary}>
          μ = {fmtMoney(profile.mean)}
        </text>
        {points.map(({ alert, dev }) => (
          <g key={alert.alert_id}>
            <line x1={x(dev.amount)} x2={x(dev.amount)} y1={BAND_TOP - 6} y2={AXIS_Y} className={styles.marker} />
            <circle cx={x(dev.amount)} cy={AXIS_Y} r={6} className={styles.dot} />
            <text x={x(dev.amount)} y={BAND_TOP - 12} textAnchor={x(dev.amount) > W * 0.7 ? "end" : "middle"} className={styles.chartLabelDanger}>
              {fmtMoney(dev.amount)}
            </text>
          </g>
        ))}
        {points.length === 0 && (
          <text x={W / 2} y={AXIS_Y - 40} textAnchor="middle" className={styles.chartLabel}>
            Aucune alerte de montant pour ce compte.
          </text>
        )}
      </svg>

      <p className={styles.note}>
        Le profil est calculé sur les montants bruts. La règle de montant, elle, compare le logarithme du montant à
        l'historique du compte : la bande ci-dessus n'est donc pas son seuil.
      </p>
    </Card>
  );
}