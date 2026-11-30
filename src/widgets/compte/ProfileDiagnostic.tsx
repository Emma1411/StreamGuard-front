import { Card } from "@/components/Card";
import { GaussianDeviationChart } from "@/components/GaussianDeviationChart";
import { RuleBadge } from "@/components/RuleBadge";
import { RULE_LABEL, RULES } from "@/data/rules";
import type { Alert } from "@/interfaces";
import { parseAmountReason, scoreHint } from "@/utils/alerts";
import { fmtDec, fmtRelative } from "@/utils/format";

import styles from "./compte.module.css";

export function ProfileDiagnostic({ alerts }: { alerts: Alert[] }) {
  const latest = alerts[0];
  const deviation = latest?.rule === "AMOUNT_OUTLIER" ? parseAmountReason(latest.reason) : null;
  const byRule = RULES.map((rule) => ({ rule, count: alerts.filter((a) => a.rule === rule).length })).filter(
    (entry) => entry.count > 0,
  );

  return (
    <Card>
      <h2 className={styles.cardTitle}>Diagnostic du profil</h2>
      <p className={styles.cardSub}>Dernière alerte du compte et répartition par règle.</p>

      {!latest && <p className={styles.muted}>Aucune alerte sur ce compte depuis le démarrage de l'API.</p>}

      {latest && (
        <div className={styles.diagBlock}>
          <div className={styles.diagHead}>
            <RuleBadge rule={latest.rule} />
            <span className={styles.muted}>{fmtRelative(latest.detected_at)}</span>
          </div>
          <div className={styles.diagScore}>
            <strong>{fmtDec(latest.score, 2)}</strong>
            <span>{scoreHint(latest)}</span>
          </div>
          <p className={styles.reason}>{latest.reason}</p>
          {deviation && <GaussianDeviationChart z={deviation.z} typical={deviation.typical} amount={deviation.amount} />}
        </div>
      )}

      {byRule.length > 0 && (
        <ul className={styles.ruleList}>
          {byRule.map(({ rule, count }) => (
            <li key={rule}>
              <span>{RULE_LABEL[rule]}</span>
              <strong>{count}</strong>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}