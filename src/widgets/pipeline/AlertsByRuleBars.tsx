import { Badge } from "@/components/Badge";
import { Card } from "@/components/Card";
import { RuleBadge } from "@/components/RuleBadge";
import { SectionHeader } from "@/components/SectionHeader";
import { RULE_COLOR, RULES } from "@/data/rules";
import { useAppSelector } from "@/hooks/redux";
import { fmtInt, fmtPct } from "@/utils/format";

import styles from "./pipeline.module.css";

export function AlertsByRuleBars() {
  const stats = useAppSelector((state) => state.stats.stats);
  const counts = stats?.alerts_by_rule ?? {};
  const entries = RULES.map((rule) => ({ rule, count: counts[rule] ?? 0 }))
    .filter((entry) => entry.count > 0)
    .sort((a, b) => b.count - a.count);
  const total = entries.reduce((sum, entry) => sum + entry.count, 0);
  const max = Math.max(1, ...entries.map((entry) => entry.count));

  return (
    <Card>
      <SectionHeader
        title="Répartition des alertes par règle"
        subtitle={`Depuis le démarrage de l'API · total : ${fmtInt(total)} alertes`}
        right={<Badge tone="danger">{fmtInt(stats?.alerts_per_minute)} alertes / min</Badge>}
      />
      <div className={styles.rules} style={{ marginTop: "var(--space-4)" }}>
        {entries.map(({ rule, count }) => (
          <div key={rule} className={styles.ruleRow}>
            <RuleBadge rule={rule} />
            <div className={styles.ruleTrack}>
              <div className={styles.ruleFill} style={{ width: `${(count / max) * 100}%`, background: RULE_COLOR[rule].fg }} />
            </div>
            <span className={styles.ruleCount}>
              {fmtInt(count)} alertes · {fmtPct((count / total) * 100, 1)}
            </span>
          </div>
        ))}
        {entries.length === 0 && <p className={styles.chartSub}>Aucune alerte depuis le démarrage de l'API.</p>}
      </div>
    </Card>
  );
}