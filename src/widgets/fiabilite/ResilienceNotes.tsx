import { Activity, Database, Timer } from "lucide-react";

import { Card } from "@/components/Card";
import type { ConservationReport } from "@/interfaces";
import type { BurstAnalysis } from "@/utils/chaos";
import { fmtInt, fmtSec } from "@/utils/format";

import styles from "./fiabilite.module.css";

interface Props {
  analysis: BurstAnalysis | null;
  conservation?: ConservationReport;
}

export function ResilienceNotes({ analysis, conservation }: Props) {
  const detector = analysis?.detector;

  let recovery = "Pas de rafale enregistrée.";
  if (detector) {
    if (!detector.saturated) recovery = "Le detector n'a pas saturé pendant la rafale.";
    else if (detector.recoveredAfterEndS === null) recovery = "Le detector n'est pas revenu à son niveau de base pendant la mesure.";
    else if (detector.recoveredAfterEndS < 0) recovery = "Le detector est revenu à son niveau de base avant la fin de la rafale.";
    else recovery = `Le detector est revenu à son niveau de base ${fmtSec(detector.recoveredAfterEndS)} après la fin de la rafale.`;
  }

  return (
    <Card>
      <div className={styles.noteGrid}>
        <div className={styles.noteItem}>
          <Timer size={18} className={styles.noteIcon} aria-hidden="true" />
          <div>
            <strong>Plancher du lag</strong>
            <p>
              Avec l'exactly-once, les offsets ne sont validés qu'à chaque commit (0,5 s). Le lag affiché a donc un plancher d'environ débit × 0,5 s : ce n'est pas du retard.
            </p>
          </div>
        </div>
        <div className={styles.noteItem}>
          <Activity size={18} className={styles.noteIcon} aria-hidden="true" />
          <div>
            <strong>Retour au niveau de base</strong>
            <p>
              {recovery} Le seuil est calculé sur la phase de base de la même exécution (1,5 × son 95ᵉ percentile).
            </p>
          </div>
        </div>
        <div className={styles.noteItem}>
          <Database size={18} className={styles.noteIcon} aria-hidden="true" />
          <div>
            <strong>Conservation des messages</strong>
            <p>
              {conservation
                ? `transactions.raw (${fmtInt(conservation.raw)}) = transactions.valid (${fmtInt(conservation.valid)}) + DLQ (${fmtInt(conservation.dlq)}) : écart de ${fmtInt(conservation.gap)}.`
                : "Pas de rapport de conservation. Lance make check-conservation après un test."}
            </p>
          </div>
        </div>
      </div>
    </Card>
  );
}