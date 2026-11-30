import { PIPELINE_FACTS, TOPICS } from "@/data/pipelineTopology";
import type { PipelineLive } from "@/interfaces";
import { fmtInt, fmtRate } from "@/utils/format";

import styles from "./pipeline.module.css";

type Tone = "topic" | "stage" | "dlq" | "alerts";

const DOT: Record<Tone, string> = {
  topic: styles.dotTopic,
  stage: styles.dotStage,
  dlq: styles.dotDlq,
  alerts: styles.dotAlerts,
};

interface NodeCard {
  key: string;
  name: string;
  tone: Tone;
  value: string;
  left: string;
  right: string;
}

export function NodeSummaryCards({ live }: { live: PipelineLive }) {
  const cards: NodeCard[] = [
    { key: "raw", name: TOPICS.raw.name, tone: "topic", value: fmtRate(live.validatorRate), left: `${TOPICS.raw.partitions} partitions`, right: `rétention ${TOPICS.raw.retention}` },
    { key: "validator", name: "Validator", tone: "stage", value: `lag ${fmtInt(live.validatorLag)}`, left: "exactly-once", right: "Avro + règles métier" },
    { key: "dlq", name: TOPICS.dlq.name, tone: "dlq", value: `${fmtInt(live.dlqOffsets)} offsets`, left: "rejets du validator", right: `rétention ${TOPICS.dlq.retention}` },
    { key: "detector", name: "Detector", tone: "stage", value: `lag ${fmtInt(live.detectorLag)}`, left: `${fmtInt(live.detectorRate)} offsets/s`, right: `${PIPELINE_FACTS.activeRules} règles` },
    { key: "alerts", name: TOPICS.alerts.name, tone: "alerts", value: `${fmtInt(live.alertsPerMinute)} alertes/min`, left: `${fmtInt(live.alertsTotal)} depuis le démarrage`, right: `${TOPICS.alerts.partitions} partitions` },
  ];

  return (
    <div className={styles.nodes}>
      {cards.map((card) => (
        <div key={card.key} className={styles.nodeCard}>
          <div className={styles.nodeHead}>
            <span>{card.name}</span>
            <span className={`${styles.dot} ${DOT[card.tone]}`} aria-hidden="true" />
          </div>
          <strong className={styles.nodeValue}>{card.value}</strong>
          <div className={styles.nodeFoot}>
            <span>{card.left}</span>
            <span>{card.right}</span>
          </div>
        </div>
      ))}
    </div>
  );
}