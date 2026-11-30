import { Clock, Pause, Play } from "lucide-react";

import { Button } from "@/components/Button";
import { PageHeader } from "@/components/PageHeader";
import { type ApiState } from "@/components/StatusPill";
import { MAX_ALERTS } from "@/data/settings";
import { useClock } from "@/hooks/useClock";
import type { ConnectionStatus } from "@/interfaces";
import { fmtLocalTime, fmtUtcTime } from "@/utils/format";

import styles from "./direct.module.css";

interface Props {
  status: ConnectionStatus;
  api: ApiState;
  frozen: boolean;
  pending: number;
  onToggleFreeze: () => void;
}

export function LiveHeader({  frozen, pending, onToggleFreeze }: Props) {
  const now = useClock(1000);

  return (
    <PageHeader
     
      title=""
      actions={
        <>
          <span className={styles.chip}>
            <Clock size={16} aria-hidden="true" />
            <span>
              UTC <strong>{fmtUtcTime(now)}</strong>
            </span>
            <span className={styles.sep}>/</span>
            <span>
              Local <strong>{fmtLocalTime(now)}</strong>
            </span>
          </span>
          <span className={styles.chip}>
            {frozen ? "Flux figé" : "Flux en direct"}
            <span className={styles.chipTag}>tampon {MAX_ALERTS} alertes</span>
          </span>
          <Button
            variant={frozen ? "primary" : "danger"}
            icon={frozen ? <Play size={16} /> : <Pause size={16} />}
            onClick={onToggleFreeze}
          >
            {frozen ? `Reprendre le flux${pending > 0 ? ` (${pending} nouvelles)` : ""}` : "Figer le flux"}
          </Button>
        </>
      }
    />
  );
}