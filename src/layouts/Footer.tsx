import { KAFKA_VERSION, } from "@/data/settings";
import { TOPICS } from "@/data/pipelineTopology";
import { useAppSelector } from "@/hooks/redux";
import { fmtMs } from "@/utils/format";

import styles from "./Footer.module.css";

export function Footer() {
  const p99 = useAppSelector((state) => state.stats.stats?.alert_latency_ms.p99);

  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <span>
          Apache Kafka {KAFKA_VERSION} · Ingestion {TOPICS.raw.partitions}{" "}
          partitions · Latence p99 des alertes <strong>{fmtMs(p99)}</strong>
        </span>
        <span className={styles.live}>
          Événements analysés en temps réel <span className={styles.dot} aria-hidden="true" />
        </span>
      </div>
    </footer>
  );
}