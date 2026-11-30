import { useRef, useState } from "react";

import { Badge } from "@/components/Badge";
import { SectionHeader } from "@/components/SectionHeader";
import { useAppSelector } from "@/hooks/redux";
import { usePipelineLive } from "@/hooks/usePipelineLive";
import { selectAllAlerts } from "@/slices/alertsSlice";
import { AlertsByRuleBars } from "@/widgets/pipeline/AlertsByRuleBars";
import { LagHistoryChart } from "@/widgets/pipeline/LagHistoryChart";
import { NodeSummaryCards } from "@/widgets/pipeline/NodeSummaryCards";
import { ScenePanel } from "@/widgets/pipeline/ScenePanel";
import { PipelineScene3D, type PipelineSceneHandle } from "@/widgets/pipeline/scene3d/PipelineScene3D";
import { StageCards } from "@/widgets/pipeline/StageCards";
import { ThroughputChart } from "@/widgets/pipeline/ThroughputChart";
import styles from "@/widgets/pipeline/pipeline.module.css";

export default function PipelinePage() {
  const live = usePipelineLive();
  const alerts = useAppSelector(selectAllAlerts);
  const sceneRef = useRef<PipelineSceneHandle>(null);
  const [fps, setFps] = useState<number | null>(null);
  const [mode, setMode] = useState<"3d" | "2d">("3d");
  const [topology, setTopology] = useState(false);

  return (
    <>
      <ScenePanel
        live={live}
        mode={mode}
        fps={fps}
        topologyActive={topology}
        onRecenter={() => sceneRef.current?.recenter()}
        onToggleTopology={() => setTopology((value) => !value)}
      >
        <PipelineScene3D
          ref={sceneRef}
          live={live}
          alerts={alerts}
          topology={topology}
          onFps={setFps}
          onModeChange={(next) => {
            setMode(next);
            if (next === "2d") setFps(null);
          }}
        />
      </ScenePanel>
      <NodeSummaryCards live={live} />

      <SectionHeader
        title="Étages de traitement"
        subtitle="Décomposition du flux Kafka, du topic brut aux alertes."
        right={<Badge tone="teal" dot>Dernier échantillon de /stats</Badge>}
      />
      <StageCards live={live} />

      <div className={styles.charts}>
        <LagHistoryChart />
        <ThroughputChart />
      </div>

      <AlertsByRuleBars />
    </>
  );
}