import { Activity, Layers, Timer, Users } from "lucide-react";

import { MetricCard } from "@/components/MetricCard";
import { RULE_LABEL } from "@/data/rules";
import type { JournalStats } from "@/utils/reports";
import { fmtInt, fmtMs, fmtPct, shortId } from "@/utils/format";

import styles from "./reports.module.css";

interface Props {
  stats: JournalStats;
  loaded: number;
}

export function JournalKpis({ stats, loaded }: Props) {
  return (
    <div className={styles.kpis}>
      <MetricCard
        label="Alertes dans le journal"
        value={fmtInt(stats.total)}
        unit="alertes"
        icon={<Activity size={18} />}
        detail={`${fmtInt(loaded)} chargées depuis l'API`}
        note="500 maximum"
      />
      <MetricCard
        label="Comptes distincts"
        value={fmtInt(stats.accounts)}
        icon={<Users size={18} />}
        detail={stats.topAccount ? `plus touché : ${shortId(stats.topAccount.id)} (${stats.topAccount.count})` : "—"}
      />
      <MetricCard
        label="Latence p99 des alertes"
        value={stats.p99 === null ? "—" : fmtInt(stats.p99)}
        unit="ms"
        icon={<Timer size={18} />}
        detail={`p50 ${fmtMs(stats.p50)} · p95 ${fmtMs(stats.p95)}`}
      />
      <MetricCard
        label="Règle dominante"
        size="sm"
        value={stats.topRule ? RULE_LABEL[stats.topRule.rule] : "—"}
        icon={<Layers size={18} />}
        detail={stats.topRule ? `${fmtInt(stats.topRule.count)} alertes · ${fmtPct(stats.topRule.share * 100, 0)}` : undefined}
      />
    </div>
  );
}