import { Bell, Gauge, Timer } from "lucide-react";

import { MetricCard } from "@/components/MetricCard";
import { LAG_COMMIT_SECONDS, LATENCY_REFERENCE_MS } from "@/data/settings";
import { useAppSelector } from "@/hooks/redux";
import { fmtInt, fmtMs } from "@/utils/format";

import styles from "./direct.module.css";

export function MetricsRow() {
  const stats = useAppSelector((state) => state.stats.stats);
  const received = useAppSelector((state) => state.alerts.received);

  const validator = stats?.pipeline.validator;
  const detector = stats?.pipeline.detector;
  const latency = stats?.alert_latency_ms;
  const p99 = latency?.p99;
  const floor = detector?.rate_msg_s ? Math.round(detector.rate_msg_s * LAG_COMMIT_SECONDS) : null;

  return (
    <div className={styles.metrics}>
      <MetricCard
        label="Transactions / s"
        value={fmtInt(validator?.rate_msg_s)}
        unit="msg/s"
        icon={<Gauge size={18} />}
        detail="Débit du validator"
        note="fenêtre de 2 s"
      />
      <MetricCard
        label="Alertes / min"
        value={fmtInt(stats?.alerts_per_minute)}
        unit="alertes"
        icon={<Bell size={18} />}
        detail={`${fmtInt(received)} reçues depuis l'ouverture`}
        note={`${fmtInt(stats?.alerts_total)} depuis le démarrage de l'API`}
      />
      <MetricCard
        label="Latence p99 des alertes"
        value={p99 === undefined ? "—" : fmtInt(p99)}
        unit="ms"
        icon={<Timer size={18} />}
        tag={latency ? <span className={styles.chipTag}>{fmtInt(latency.samples)} échantillons</span> : undefined}
        detail={latency?.p50 === undefined ? undefined : `p50 ${fmtMs(latency.p50)} · p95 ${fmtMs(latency.p95)}`}
        note={`repère ${fmtInt(LATENCY_REFERENCE_MS)} ms`}
        progress={p99 === undefined ? undefined : p99 / LATENCY_REFERENCE_MS}
        tone={p99 !== undefined && p99 > LATENCY_REFERENCE_MS ? "danger" : "teal"}
      />
      <MetricCard
        label="Lag du detector"
        value={fmtInt(detector?.lag)}
        unit="offsets"
        info="Avec l'exactly-once, les offsets ne sont validés qu'à chaque commit (0,5 s). Le lag affiché a donc un plancher d'environ débit × 0,5 s : ce n'est pas du retard."
        detail={floor === null ? "plancher : débit × 0,5 s" : `plancher ≈ ${fmtInt(floor)}`}
        note="débit × 0,5 s"
      />
    </div>
  );
}