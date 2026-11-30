import { Badge } from "@/components/Badge";
import { Card } from "@/components/Card";
import { PIPELINE_FACTS, TOPICS } from "@/data/pipelineTopology";
import type { PipelineLive } from "@/interfaces";
import { fmtDec, fmtInt } from "@/utils/format";

import styles from "./pipeline.module.css";

interface Stage {
  step: string;
  tag: string;
  name: string;
  metric: string;
  unit: string;
  rows: Array<[string, string]>;
}

export function StageCards({ live }: { live: PipelineLive }) {
  const stages: Stage[] = [
    {
      step: "01 · Ingestion",
      tag: "Topic",
      name: TOPICS.raw.name,
      metric: fmtInt(live.validatorRate),
      unit: "msg/s",
      rows: [
        ["Lag du groupe validator", fmtInt(live.validatorLag)],
        ["Partitions", String(TOPICS.raw.partitions)],
        ["Producteur", "idempotent · acks=all"],
      ],
    },
    {
      step: "02 · Validation",
      tag: "Validator",
      name: "Validator",
      metric: fmtInt(live.validatorRate),
      unit: "msg/s",
      rows: [
        ["Rejets en DLQ (≈)", fmtInt(live.dlqOffsets)],
        ["Contrôles", "Avro + règles métier + doublons"],
        ["Garantie", "exactly-once"],
      ],
    },
    {
      step: "03 · Transport",
      tag: "Topic",
      name: TOPICS.valid.name,
      metric: fmtInt(live.detectorRate),
      unit: "offsets/s",
      rows: [
        ["Partitions", String(TOPICS.valid.partitions)],
        ["Rétention", TOPICS.valid.retention],
        ["Lecture", "read_committed"],
      ],
    },
    {
      step: "04 · Détection",
      tag: "Detector",
      name: "Detector",
      metric: fmtInt(live.detectorRate),
      unit: "offsets/s",
      rows: [
        ["Lag résiduel", fmtInt(live.detectorLag)],
        ["Règles actives", `${PIPELINE_FACTS.activeRules} (+ modèle, en option)`],
        ["Grace period · commit", `${PIPELINE_FACTS.graceSeconds} s · ${fmtDec(PIPELINE_FACTS.commitSeconds, 1)} s`],
      ],
    },
  ];

  return (
    <div className={styles.stages}>
      {stages.map((stage) => (
        <Card key={stage.step} className={styles.stage}>
          <div className={styles.stageHead}>
            <span className={styles.stageStep}>{stage.step}</span>
            <Badge tone="primary">{stage.tag}</Badge>
          </div>
          <h3 className={styles.stageName}>{stage.name}</h3>
          <div className={styles.stageMetric}>
            {stage.metric}
            <small>{stage.unit}</small>
          </div>
          <div className={styles.stageRows}>
            {stage.rows.map(([label, value]) => (
              <div key={label} className={styles.stageRow}>
                <span>{label}</span>
                <strong>{value}</strong>
              </div>
            ))}
          </div>
        </Card>
      ))}
    </div>
  );
}