import { Crosshair, Layers } from "lucide-react";
import type { ReactNode } from "react";

import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import type { PipelineLive } from "@/interfaces";

import styles from "./pipeline.module.css";
import { SvgFallback } from "./scene3d/SvgFallback";

interface Props {
  live: PipelineLive;
  /** La scène Three.js. Sans elle, le panneau affiche le schéma 2D de repli. */
  children?: ReactNode;
  mode?: "3d" | "2d";
  fps?: number | null;
  topologyActive?: boolean;
  onRecenter?: () => void;
  onToggleTopology?: () => void;
}

export function ScenePanel({
  live,
  children,
  mode = "2d",
  fps = null,
  topologyActive = false,
  onRecenter,
  onToggleTopology,
}: Props) {
  const is3d = mode === "3d";

  return (
    <Card padded={false} className={styles.scene}>
      <div className={styles.sceneBar}>
        {is3d && fps !== null && <span className={styles.sceneChip}>{Math.round(fps)} FPS</span>}
        <span className={styles.spacer} />
        <Button size="sm" variant="ghost" icon={<Crosshair size={14} />} onClick={onRecenter} disabled={!is3d || !onRecenter}>
          Centrer la vue
        </Button>
        <Button
          size="sm"
          variant={topologyActive ? "primary" : "ghost"}
          icon={<Layers size={14} />}
          onClick={onToggleTopology}
          disabled={!is3d || !onToggleTopology}
          aria-pressed={topologyActive}
        >
          Topologie
        </Button>
      </div>
      <div className={styles.canvas}>{children ?? <SvgFallback live={live} />}</div>
    </Card>
  );
}