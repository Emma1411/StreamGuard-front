import { Info } from "lucide-react";

import { Card } from "@/components/Card";
import type { BenchKpis } from "@/utils/benchmarks";
import { fmtInt, fmtPct } from "@/utils/format";

import styles from "./benchmarks.module.css";

export function SaturationNote({ kpis }: { kpis: BenchKpis }) {
  const { saturation } = kpis;

  return (
    <Card tone="tinted">
      <div className={styles.noteBox}>
        <Info size={20} aria-hidden="true" />
        <div>
          <p>
            <strong>Lecture de la latence.</strong> Au-delà de la capacité du detector, la latence d'une alerte mesure
            l'attente dans la file Kafka, et non le coût du traitement d'un message.
          </p>
          <small>
            {saturation
              ? `Saturation observée sur ${saturation.name} : le detector soutient ${fmtInt(saturation.detector)} msg/s pour une cible de ${fmtInt(saturation.rate)} msg/s, avec ${fmtPct(saturation.cpu, 0)} d'un cœur. Le lag maximal correspond à l'écart cumulé entre la cible et le débit soutenu.`
              : "Aucune configuration mesurée n'a saturé le CPU du detector."}
          </small>
        </div>
      </div>
    </Card>
  );
}