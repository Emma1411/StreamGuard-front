import { RefreshCw } from "lucide-react";

import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { SearchField } from "@/components/SearchField";
import { RULE_LABEL, RULES } from "@/data/rules";
import type { RuleFilter } from "@/slices/uiSlice";
import { cn } from "@/utils/cn";

import styles from "./reports.module.css";

const CHIPS: Array<{ key: RuleFilter; label: string }> = [
  { key: "ALL", label: "Toutes" },
  ...RULES.map((rule) => ({ key: rule as RuleFilter, label: RULE_LABEL[rule] })),
];

interface Props {
  query: string;
  onQuery: (value: string) => void;
  rule: RuleFilter;
  onRule: (value: RuleFilter) => void;
  counts: Record<string, number>;
  loading: boolean;
  onRefresh: () => void;
}

export function JournalFilters({ query, onQuery, rule, onRule, counts, loading, onRefresh }: Props) {
  return (
    <Card>
      <div className={styles.searchRow}>
        <SearchField
          value={query}
          onChange={(event) => onQuery(event.target.value)}
          placeholder="Filtrer par référence, compte, transaction ou raison…"
          spellCheck={false}
          autoComplete="off"
          aria-label="Filtrer le journal"
        />
        <Button icon={<RefreshCw size={16} />} onClick={onRefresh} disabled={loading}>
          Rafraîchir
        </Button>
      </div>
      <div className={styles.chips}>
        {CHIPS.map((chip) => (
          <button
            key={chip.key}
            type="button"
            className={cn(styles.ruleChip, rule === chip.key && styles.ruleChipActive)}
            aria-pressed={rule === chip.key}
            onClick={() => onRule(chip.key)}
          >
            {chip.label}
            <span className={styles.chipCount}>{counts[chip.key] ?? 0}</span>
          </button>
        ))}
      </div>
    </Card>
  );
}