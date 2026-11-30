import { Card } from "@/components/Card";
import { RULE_LABEL, RULES } from "@/data/rules";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import { selectRuleCounts, selectVisibleAlerts } from "@/slices/alertsSlice";
import { minScoreSet, ruleFilterSet, type RuleFilter } from "@/slices/uiSlice";
import { cn } from "@/utils/cn";
import { fmtDec } from "@/utils/format";

import styles from "./direct.module.css";

const CHIPS: Array<{ key: RuleFilter; label: string }> = [
  { key: "ALL", label: "Toutes" },
  ...RULES.map((rule) => ({ key: rule as RuleFilter, label: RULE_LABEL[rule] })),
];

export function RuleFilterBar() {
  const dispatch = useAppDispatch();
  const counts = useAppSelector(selectRuleCounts);
  const visible = useAppSelector(selectVisibleAlerts).length;
  const filterRule = useAppSelector((state) => state.ui.filterRule);
  const minScore = useAppSelector((state) => state.ui.minScore);

  return (
    <Card>
      <div className={styles.filters}>
        <span className={styles.filterLabel}>Règles :</span>
        <div className={styles.chips}>
          {CHIPS.map((chip) => (
            <button
              key={chip.key}
              type="button"
              className={cn(styles.ruleChip, filterRule === chip.key && styles.ruleChipActive)}
              aria-pressed={filterRule === chip.key}
              onClick={() => dispatch(ruleFilterSet(chip.key))}
            >
              {chip.label}
              <span className={styles.chipCount}>{counts[chip.key] ?? 0}</span>
            </button>
          ))}
        </div>
        <label className={styles.scoreBox}>
          Score min : <strong className="mono">{fmtDec(minScore, 2)}</strong>
          <input
            type="range"
            min={0}
            max={30}
            step={0.5}
            value={minScore}
            onChange={(event) => dispatch(minScoreSet(Number(event.target.value)))}
          />
        </label>
        <span className={styles.counter}>
          <strong>{visible}</strong> alertes affichées / {counts.ALL ?? 0} en mémoire
        </span>
      </div>
    </Card>
  );
}