import { PageHeader } from "@/components/PageHeader";
import { TESTED_BROKERS } from "@/data/settings";

import styles from "./fiabilite.module.css";

interface Props {
  passed: number;
  total: number;
}

export function ReliabilityHeader({ passed, total }: Props) {
  return (
    <PageHeader
      eyebrow="Audit chaos & résilience"
      title="Preuves de fiabilité et tests de tolérance aux pannes"
      subtitle="Résultats mesurés, lus dans les rapports JSON de benchmarks/results/. Lecture seule."
      actions={
        <div className={styles.headBoxes}>
          <div className={styles.headBox}>
            <span>Tests avec verdict</span>
            <strong>{total === 0 ? "—" : `${passed} / ${total} PASS`}</strong>
          </div>
          <div className={styles.headBox}>
            <span>Cluster testé</span>
            <strong>
              {TESTED_BROKERS} broker{TESTED_BROKERS > 1 ? "s" : ""} (profil dev)
            </strong>
          </div>
          <div className={styles.headBox}>
            <span>Garantie de traitement</span>
            <strong>Exactly-once</strong>
          </div>
        </div>
      }
    />
  );
}