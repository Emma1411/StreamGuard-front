import { Download } from "lucide-react";
import { useMemo, useState } from "react";

import { Button } from "@/components/Button";
import { ErrorBanner } from "@/components/ErrorBanner";
import { PageHeader } from "@/components/PageHeader";
import { Skeleton } from "@/components/Skeleton";
import { useRecentAlerts } from "@/hooks/useRecentAlerts";
import { useReports } from "@/hooks/useReports";
import type { RuleFilter } from "@/slices/uiSlice";
import { alertsToCsv, downloadText } from "@/utils/csv";
import { journalStats } from "@/utils/reports";
import { DailyReportsSection } from "@/widgets/rapports/DailyReportsSection";
import { ForensicInspector } from "@/widgets/rapports/ForensicInspector";
import { JournalFilters } from "@/widgets/rapports/JournalFilters";
import { JournalKpis } from "@/widgets/rapports/JournalKpis";
import { JournalTable } from "@/widgets/rapports/JournalTable";
import { LatencyHistogram } from "@/widgets/rapports/LatencyHistogram";
import { RuleWeightBar } from "@/widgets/rapports/RuleWeightBar";
import styles from "@/widgets/rapports/reports.module.css";

export default function RapportsPage() {
  const journal = useRecentAlerts(500);
  const daily = useReports(30);
  const [query, setQuery] = useState("");
  const [rule, setRule] = useState<RuleFilter>("ALL");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const counts = useMemo(() => {
    const result: Record<string, number> = { ALL: journal.alerts.length };
    for (const alert of journal.alerts) result[alert.rule] = (result[alert.rule] ?? 0) + 1;
    return result;
  }, [journal.alerts]);

  const filtered = useMemo(() => {
    const text = query.trim().toLowerCase();
    return journal.alerts.filter(
      (alert) =>
        (rule === "ALL" || alert.rule === rule) &&
        (text === "" ||
          [alert.alert_id, alert.account_id, alert.transaction_id, alert.reason].some((field) =>
            field.toLowerCase().includes(text),
          )),
    );
  }, [journal.alerts, rule, query]);

  const stats = useMemo(() => journalStats(filtered), [filtered]);
  const selected = journal.alerts.find((alert) => alert.alert_id === selectedId) ?? null;
  const loadingFirst = journal.status === "loading" && journal.alerts.length === 0;

  const exportCsv = () => {
    const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-");
    downloadText(`streamguard-alertes-${stamp}.csv`, alertsToCsv(filtered));
  };

  return (
    <>
      <PageHeader
        eyebrow="Audit & rapports"
        title="Rapports d'alerte"
        subtitle="Journal des alertes en mémoire de l'API (500 maximum, depuis son démarrage) et rapports quotidiens du DAG Airflow."
        actions={
          <Button variant="primary" icon={<Download size={16} />} onClick={exportCsv} disabled={filtered.length === 0}>
            Exporter le journal (CSV)
          </Button>
        }
      />

      {journal.status === "error" && (
        <ErrorBanner message="Impossible de charger les alertes." detail={journal.error ?? undefined} onRetry={journal.reload} />
      )}

      {loadingFirst ? (
        <>
          <Skeleton height={124} />
          <Skeleton height={300} />
        </>
      ) : (
        <>
          <JournalKpis stats={stats} loaded={journal.alerts.length} />
          <JournalFilters
            query={query}
            onQuery={setQuery}
            rule={rule}
            onRule={setRule}
            counts={counts}
            loading={journal.status === "loading"}
            onRefresh={journal.reload}
          />
          <div className={styles.layout}>
            <JournalTable
              key={`${rule}|${query}`}
              alerts={filtered}
              selectedId={selectedId}
              onSelect={setSelectedId}
            />
            <ForensicInspector alert={selected} onClose={() => setSelectedId(null)} />
          </div>
          <div className={styles.charts}>
            <LatencyHistogram stats={stats} />
            <RuleWeightBar byRule={stats.byRule} />
          </div>
        </>
      )}

      <DailyReportsSection reports={daily.reports} status={daily.status} error={daily.error} onReload={daily.reload} />
    </>
  );
}