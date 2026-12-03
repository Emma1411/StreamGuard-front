import { Card } from "@/components/Card";
import { RULE_COLOR, RULE_LABEL } from "@/data/rules";
import type { RuleName } from "@/interfaces";
import { fmtInt, fmtPct } from "@/utils/format";

import styles from "./reports.module.css";

export function RuleWeightBar({ byRule }: { byRule: Array<{ rule: RuleName; count: number }> }) {
  const total = byRule.reduce((sum, entry) => sum + entry.count, 0);

  return (
    <Card>
      <div className={styles.chartHead}>
        <div>
          <h3 className={styles.chartTitle}>Poids par règle</h3>
          <p className={styles.chartSub}>Répartition des alertes affichées, en nombre d'alertes</p>
        </div>
        <strong className="mono">{fmtInt(total)} alertes</strong>
      </div>
      {total === 0 ? (
        <p className={styles.muted}>Aucune alerte.</p>
      ) : (
        <>
          <div className={styles.weightBar}>
            {byRule.map((entry) => (
              <span
                key={entry.rule}
                className={styles.weightSeg}
                style={{ width: `${(entry.count / total) * 100}%`, background: RULE_COLOR[entry.rule].fg }}
                title={`${RULE_LABEL[entry.rule]} : ${entry.count}`}
              />
            ))}
          </div>
          <ul className={styles.legend}>
            {byRule.map((entry) => (
              <li key={entry.rule}>
                <span className={styles.swatch} style={{ background: RULE_COLOR[entry.rule].fg }} />
                {RULE_LABEL[entry.rule]}
                <strong>
                  {fmtInt(entry.count)} · {fmtPct((entry.count / total) * 100, 0)}
                </strong>
              </li>
            ))}
          </ul>
        </>
      )}
    </Card>
  );
}