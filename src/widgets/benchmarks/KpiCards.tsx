import { Archive, Cpu, Gauge, Timer } from "lucide-react";

import { MetricCard } from "@/components/MetricCard";
import type { BenchKpis } from "@/utils/benchmarks";
import { fmtInt, fmtPct } from "@/utils/format";

import styles from "./benchmarks.module.css";

export function KpiCards({ kpis }: { kpis: BenchKpis }) {
  const { maxDetector, bestP50, saturation, maxLag } = kpis;

  return (
    <div className={styles.kpis}>
      <MetricCard
        label="Débit soutenu maximal (detector)"
        value={fmtInt(maxDetector?.value)}
        unit="msg/s"
        icon={<Gauge size={18} />}
        detail={maxDetector ? `configuration ${maxDetector.name}` : "aucune mesure"}
      />
      <MetricCard
        label="Meilleure latence p50 des alertes"
        value={fmtInt(bestP50?.value)}
        unit="ms"
        icon={<Timer size={18} />}
        detail={bestP50 ? `configuration ${bestP50.name}` : "aucune mesure"}
      />
      <MetricCard
        label="Saturation du CPU du detector"
        value={saturation ? fmtInt(saturation.detector) : "—"}
        unit={saturation ? "msg/s" : undefined}
        icon={<Cpu size={18} />}
        detail={saturation ? `${fmtPct(saturation.cpu, 0)} d'un cœur (${saturation.name})` : "non atteinte dans les mesures"}
        emphasis={saturation ? "danger" : undefined}
      />
      <MetricCard
        label="Lag maximal observé"
        value={fmtInt(maxLag?.value)}
        unit="offsets"
        icon={<Archive size={18} />}
        detail={maxLag ? `configuration ${maxLag.name}` : "aucune mesure"}
      />
    </div>
  );
}