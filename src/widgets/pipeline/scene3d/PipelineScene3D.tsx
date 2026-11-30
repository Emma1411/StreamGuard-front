import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";

import { PIPELINE_FACTS, TOPICS } from "@/data/pipelineTopology";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import type { Alert, PipelineLive } from "@/interfaces";
import { fmtInt, fmtRate } from "@/utils/format";

import { SceneController, type HoverInfo, type NodeId } from "./createScene";
import styles from "./scene3d.module.css";
import { SvgFallback } from "./SvgFallback";

export interface PipelineSceneHandle {
  recenter: () => void;
}

interface Props {
  live: PipelineLive;
  alerts: Alert[];
  topology: boolean;
  onFps?: (fps: number) => void;
  onModeChange?: (mode: "3d" | "2d") => void;
}

function describeNode(id: NodeId, live: PipelineLive): { title: string; lines: string[] } {
  switch (id) {
    case "raw":
      return {
        title: TOPICS.raw.name,
        lines: [
          `${fmtRate(live.validatorRate)} entrants`,
          `${TOPICS.raw.partitions} partitions · rétention ${TOPICS.raw.retention}`,
          "Producteur idempotent, acks=all",
        ],
      };
    case "validator":
      return {
        title: "Validator",
        lines: [
          `${fmtRate(live.validatorRate)} · lag ${fmtInt(live.validatorLag)}`,
          "Avro + règles métier + doublons",
          "Garantie : exactly-once",
        ],
      };
    case "valid":
      return {
        title: TOPICS.valid.name,
        lines: [
          `${TOPICS.valid.partitions} partitions · rétention ${TOPICS.valid.retention}`,
          "Lecture en read_committed",
        ],
      };
    case "detector":
      return {
        title: "Detector",
        lines: [
          `${fmtInt(live.detectorRate)} offsets/s · lag ${fmtInt(live.detectorLag)}`,
          `${PIPELINE_FACTS.activeRules} règles (+ modèle en option)`,
          `Grace period ${PIPELINE_FACTS.graceSeconds} s · commit ${PIPELINE_FACTS.commitSeconds} s`,
        ],
      };
    case "alerts":
      return {
        title: TOPICS.alerts.name,
        lines: [
          `${fmtInt(live.alertsPerMinute)} alertes / min`,
          `${fmtInt(live.alertsTotal)} depuis le démarrage de l'API`,
          `${TOPICS.alerts.partitions} partitions`,
        ],
      };
    case "dlq":
      return {
        title: TOPICS.dlq.name,
        lines: [`${fmtInt(live.dlqOffsets)} offsets (approximatif)`, "Rejets du validator, payload inchangé"],
      };
  }
}

export const PipelineScene3D = forwardRef<PipelineSceneHandle, Props>(function PipelineScene3D(
  { live, alerts, topology, onFps, onModeChange },
  ref,
) {
  const hostRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const controllerRef = useRef<SceneController | null>(null);
  const onFpsRef = useRef(onFps);
  const onModeRef = useRef(onModeChange);
  const reduced = useReducedMotion();
  const [failed, setFailed] = useState(false);
  const [hover, setHover] = useState<HoverInfo | null>(null);

  useEffect(() => {
    onFpsRef.current = onFps;
    onModeRef.current = onModeChange;
  }, [onFps, onModeChange]);

  useImperativeHandle(ref, () => ({ recenter: () => controllerRef.current?.recenter() }), []);

  // création et destruction de la scène (les effets suivants dépendent de celui-ci : ne pas les déplacer au-dessus)
  useEffect(() => {
    if (reduced || failed) return;
    const host = hostRef.current;
    const overlay = overlayRef.current;
    if (!host || !overlay) return;

    let controller: SceneController;
    try {
      controller = new SceneController(host, overlay, {
        onHover: setHover,
        onFps: (fps) => onFpsRef.current?.(fps),
      });
    } catch {
      setFailed(true); // WebGL indisponible : schéma 2D
      return;
    }
    controllerRef.current = controller;
    return () => {
      controller.dispose();
      controllerRef.current = null;
    };
  }, [reduced, failed]);

  useEffect(() => {
    onModeRef.current?.(reduced || failed ? "2d" : "3d");
  }, [reduced, failed]);

  useEffect(() => {
    controllerRef.current?.setLive(live);
  }, [live, reduced, failed]);

  useEffect(() => {
    controllerRef.current?.pushAlerts(alerts);
  }, [alerts, reduced, failed]);

  useEffect(() => {
    controllerRef.current?.setTopology(topology);
  }, [topology, reduced, failed]);

  if (reduced || failed) return <SvgFallback live={live} />;

  const info = hover ? describeNode(hover.id, live) : null;

  return (
    <div
      className={styles.stage}
      role="img"
      aria-label="Scène 3D du pipeline : transactions brutes, validator, transactions validées, detector, alertes et rejets"
    >
      <div className={styles.host} ref={hostRef} />
      <div className={styles.overlay} ref={overlayRef} />

      <div className={styles.legend} aria-hidden="true">
        <span>
          <i className={styles.dotMessage} /> transactions
        </span>
        <span>
          <i className={styles.dotValidated} /> validées
        </span>
        <span>
          <i className={styles.dotAlert} /> alertes
        </span>
        <span>
          <i className={styles.dotReject} /> rejets (DLQ)
        </span>
      </div>
      <div className={styles.hint} aria-hidden="true">
        Densité = débit · bouchon = lag · survol et clic sur une étape
      </div>

      {hover && info && (
        <div className={styles.tooltip} style={{ left: Math.min(hover.x, Math.max(0, hover.width - 300)), top: hover.y }}>
          <strong>{info.title}</strong>
          {info.lines.map((line) => (
            <span key={line}>{line}</span>
          ))}
        </div>
      )}
    </div>
  );
});