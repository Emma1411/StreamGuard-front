import { useMemo } from "react";

import { EmptyState } from "@/components/EmptyState";
import { ErrorBanner } from "@/components/ErrorBanner";
import { PageHeader } from "@/components/PageHeader";
import { Skeleton } from "@/components/Skeleton";
import { useBenchmarksData } from "@/hooks/useBenchmarksData";
import { aggregateBench, benchKpis } from "@/utils/benchmarks";
import { BenchBanner } from "@/widgets/benchmarks/BenchBanner";
import { ConfigTable } from "@/widgets/benchmarks/ConfigTable";
import { InfoCards } from "@/widgets/benchmarks/InfoCards";
import { KpiCards } from "@/widgets/benchmarks/KpiCards";
import { LatencyCurveChart } from "@/widgets/benchmarks/LatencyCurveChart";
import { SaturationNote } from "@/widgets/benchmarks/SaturationNote";
import { TargetVsSustainedChart } from "@/widgets/benchmarks/TargetVsSustainedChart";
import styles from "@/widgets/benchmarks/benchmarks.module.css";

export default function BenchmarksPage() {
  const { files, status, error, reload } = useBenchmarksData();
  const { rows, machine, sample } = useMemo(() => aggregateBench(files), [files]);
  const kpis = useMemo(() => benchKpis(rows), [rows]);

  return (
    <>
      <PageHeader
        eyebrow="Capacité mesurée"
        title="Benchmarks"
        subtitle="Débit soutenu et latence des alertes par configuration. Lecture des fichiers bench-*.json."
      />
      <BenchBanner machine={machine} />

      {status === "failed" && <ErrorBanner message="Impossible de charger les mesures." detail={error ?? undefined} onRetry={reload} />}
      {(status === "idle" || status === "loading") && files.length === 0 && (
        <>
          <Skeleton height={110} />
          <Skeleton height={260} />
        </>
      )}
      {status === "succeeded" && rows.length === 0 && (
        <EmptyState title="Aucun résultat de benchmark" description="Lance make bench-quick (ou python -m benchmarks.scripts.run_matrix), puis recharge cette page." />
      )}

      {rows.length > 0 && (
        <>
          <KpiCards kpis={kpis} />
          <ConfigTable rows={rows} />
          <div className={styles.charts}>
            <TargetVsSustainedChart rows={rows} />
            <LatencyCurveChart rows={rows} />
          </div>
          <SaturationNote kpis={kpis} />
          {sample && <InfoCards sample={sample} />}
        </>
      )}
    </>
  );
}