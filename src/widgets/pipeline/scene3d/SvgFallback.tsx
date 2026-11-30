import { TOPICS } from "@/data/pipelineTopology";
import type { PipelineLive } from "@/interfaces";
import { fmtInt, fmtRate } from "@/utils/format";

import styles from "../pipeline.module.css";

interface NodeDef {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  kind: "topic" | "stage" | "dlq" | "alerts";
  title: string;
  lines: [string, string];
}

const KIND_CLASS = {
  topic: styles.nodeTopic,
  stage: styles.nodeStage,
  dlq: styles.nodeDlq,
  alerts: styles.nodeAlerts,
} as const;

export function SvgFallback({ live }: { live: PipelineLive }) {
  // plus le débit est élevé, plus les pointillés défilent vite
  const duration =
    live.validatorRate && live.validatorRate > 0 ? Math.max(0.4, Math.min(3, 3000 / live.validatorRate)) : 3;

  const nodes: NodeDef[] = [
    { id: "raw", x: 20, y: 70, w: 140, h: 80, kind: "topic", title: TOPICS.raw.name, lines: [fmtRate(live.validatorRate), `${TOPICS.raw.partitions} partitions`] },
    { id: "validator", x: 225, y: 70, w: 140, h: 80, kind: "stage", title: "Validator", lines: [fmtRate(live.validatorRate), `lag ${fmtInt(live.validatorLag)}`] },
    { id: "valid", x: 430, y: 70, w: 140, h: 80, kind: "topic", title: TOPICS.valid.name, lines: [`${TOPICS.valid.partitions} partitions`, `rétention ${TOPICS.valid.retention}`] },
    { id: "detector", x: 635, y: 70, w: 140, h: 80, kind: "stage", title: "Detector", lines: [`${fmtInt(live.detectorRate)} offsets/s`, `lag ${fmtInt(live.detectorLag)}`] },
    { id: "alerts", x: 840, y: 70, w: 140, h: 80, kind: "alerts", title: TOPICS.alerts.name, lines: [`${fmtInt(live.alertsPerMinute)} alertes/min`, `${TOPICS.alerts.partitions} partitions`] },
    { id: "dlq", x: 225, y: 205, w: 140, h: 70, kind: "dlq", title: TOPICS.dlq.name, lines: [`${fmtInt(live.dlqOffsets)} offsets`, "rejets du validator"] },
  ];

  const flow = nodes.slice(0, 5);

  return (
    <svg viewBox="0 0 1000 300" className={styles.svg} role="img" aria-label="Schéma du pipeline : transactions brutes, validator, transactions validées, detector, alertes">
      <defs>
        <marker id="sg-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M 0 0 L 10 5 L 0 10 z" fill="#8b9ab8" />
        </marker>
      </defs>

      {flow.slice(0, -1).map((node, index) => {
        const next = flow[index + 1];
        return (
          <g key={`${node.id}-${next.id}`}>
            <line x1={node.x + node.w} y1={110} x2={next.x} y2={110} className={styles.arrow} markerEnd="url(#sg-arrow)" />
            <line x1={node.x + node.w + 4} y1={110} x2={next.x - 8} y2={110} className={styles.flowLine} style={{ animationDuration: `${duration}s` }} />
          </g>
        );
      })}
      <line x1={295} y1={150} x2={295} y2={205} className={styles.arrow} markerEnd="url(#sg-arrow)" />

      {nodes.map((node) => (
        <g key={node.id}>
          <rect x={node.x} y={node.y} width={node.w} height={node.h} rx={12} className={`${styles.svgNode} ${KIND_CLASS[node.kind]}`} />
          <text x={node.x + node.w / 2} y={node.y + 24} textAnchor="middle" className={styles.svgTitle}>
            {node.title}
          </text>
          <text x={node.x + node.w / 2} y={node.y + 46} textAnchor="middle" className={styles.svgLine}>
            {node.lines[0]}
          </text>
          <text x={node.x + node.w / 2} y={node.y + 62} textAnchor="middle" className={styles.svgLine}>
            {node.lines[1]}
          </text>
        </g>
      ))}
    </svg>
  );
}