import { Download } from "lucide-react";
import { useMemo } from "react";

import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { EmptyState } from "@/components/EmptyState";
import { ErrorBanner } from "@/components/ErrorBanner";
import { Skeleton } from "@/components/Skeleton";
import { useBenchmarksData } from "@/hooks/useBenchmarksData";
import { analyzeBurst, parseChaosFiles, reportsOf } from "@/utils/chaos";
import { downloadJson } from "@/utils/download";
import { BurstLagChart } from "@/widgets/fiabilite/BurstLagChart";
import { KillRunsTable } from "@/widgets/fiabilite/KillRunsTable";
import { ReliabilityHeader } from "@/widgets/fiabilite/ReliabilityHeader";
import { ResilienceNotes } from "@/widgets/fiabilite/ResilienceNotes";
import { ScenarioGrid } from "@/widgets/fiabilite/ScenarioGrid";
import styles from "@/widgets/fiabilite/fiabilite.module.css";

const VERDICT_TESTS = ["kill-detector", "poison-message", "schema-evolution", "conservation"];

export default function FiabilitePage() {
  const { files, status, error, reload } = useBenchmarksData();
  const chaos = useMemo(() => parseChaosFiles(files), [files]);

  const verdicts = chaos.filter((f) => VERDICT_TESTS.includes(f.data.test));
  const passed = verdicts.filter((f) => f.data.passed === true).length;
  const kills = reportsOf(chaos, "kill-detector");
  const bursts = reportsOf(chaos, "burst");
  const conservation = reportsOf(chaos, "conservation").at(-1);
  const lastBurst = bursts.at(-1);
  const analysis = useMemo(() => (lastBurst ? analyzeBurst(lastBurst.data) : null), [lastBurst]);

  return (
    <>
      <ReliabilityHeader passed={passed} total={verdicts.length} />

      {status === "failed" && <ErrorBanner message="Impossible de charger les rapports." detail={error ?? undefined} onRetry={reload} />}
      {(status === "idle" || status === "loading") && files.length === 0 && (
        <>
          <Skeleton height={220} />
          <Skeleton height={260} />
        </>
      )}
      {status === "succeeded" && chaos.length === 0 && (
        <EmptyState title="Aucun rapport de panne" description="Les tests de panne écrivent leurs rapports dans benchmarks/results/. Lance par exemple make chaos-kill-detector." />
      )}

      {chaos.length > 0 && (
        <>
          <ScenarioGrid chaos={chaos} />
          <KillRunsTable entries={kills} />
          {bursts.length > 0 && <BurstLagChart reports={bursts} />}
          <ResilienceNotes analysis={analysis} conservation={conservation?.data} />
          <Card tone="tinted">
            <div className={styles.cert}>
              <p>
                Ces rapports sont produits par les scripts du dossier chaos/ du dépôt et lus tels quels. Rien n'est lancé depuis cet écran.
              </p>
              <Button variant="primary" icon={<Download size={16} />} onClick={() => downloadJson("streamguard-rapports-chaos.json", chaos.map((f) => f.data))}>
                Télécharger les rapports (JSON)
              </Button>
            </div>
          </Card>
        </>
      )}
    </>
  );
}