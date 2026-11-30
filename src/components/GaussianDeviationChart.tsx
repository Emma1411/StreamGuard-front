import { fmtMoney } from "@/utils/format";

import styles from "./GaussianDeviationChart.module.css";

interface Props {
  z: number; // écarts-types du profil
  typical: number; // montant typique (en $)
  amount: number; // montant de la transaction (en $)
}

const W = 360;
const H = 150;
const BASE = 112;
const TOP = 46;
const PAD = 14;

export function GaussianDeviationChart({ z, typical, amount }: Props) {
  const lo = -4;
  const hi = Math.max(4.5, z + 1);
  const x = (value: number) => PAD + ((value - lo) / (hi - lo)) * (W - 2 * PAD);
  const y = (value: number) => BASE - Math.exp(-(value * value) / 2) * (BASE - TOP);

  const points: string[] = [];
  for (let value = -4; value <= 4.0001; value += 0.2) {
    points.push(`${x(value).toFixed(1)},${y(value).toFixed(1)}`);
  }
  const line = `M${points.join(" L")}`;
  const area = `${line} L${x(4).toFixed(1)},${BASE} L${x(-4).toFixed(1)},${BASE} Z`;
  const anchor = x(z) > W * 0.6 ? "end" : "middle";

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className={styles.chart}
      role="img"
      aria-label={`Montant à ${z.toFixed(1)} écarts-types du profil`}
    >
      <line x1={PAD} x2={W - PAD} y1={BASE} y2={BASE} className={styles.axis} />
      <path d={area} className={styles.area} />
      <path d={line} className={styles.curve} />
      <line x1={x(0)} x2={x(0)} y1={TOP} y2={BASE} className={styles.center} />
      <text x={x(0)} y={BASE + 18} textAnchor="middle" className={styles.label}>
        Typique ({fmtMoney(typical)})
      </text>
      <line x1={x(z)} x2={x(z)} y1={TOP - 14} y2={BASE} className={styles.marker} />
      <circle cx={x(z)} cy={BASE} r={5} className={styles.dot} />
      <text x={x(z)} y={TOP - 20} textAnchor={anchor} className={styles.labelDanger}>
        Transaction actuelle ({fmtMoney(amount)})
      </text>
    </svg>
  );
}