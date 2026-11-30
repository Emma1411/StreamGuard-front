import { useState, type ReactNode } from "react";

import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { CodeBlock } from "@/components/CodeBlock";
import { VerdictBadge, type Verdict } from "@/components/VerdictBadge";
import { cn } from "@/utils/cn";

import styles from "./fiabilite.module.css";

export interface Fact {
  label: string;
  value: ReactNode;
  tone?: "ok" | "danger";
}

interface Props {
  id: string;
  icon: ReactNode;
  title: string;
  description: string;
  verdict?: Verdict | null;
  facts: Fact[];
  note?: string;
  json?: string;
  jsonTitle?: string;
  empty?: string; // affiché à la place des chiffres quand aucun rapport n'existe
  span: 2 | 3;
}

export function ScenarioCard({ id, icon, title, description, verdict, facts, note, json, jsonTitle, empty, span }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <Card className={cn(styles.scenario, span === 2 ? styles.span2 : styles.span3)}>
      <div className={styles.scenHead}>
        <span className={styles.scenId}>
          <span className={styles.scenIcon}>{icon}</span>
          {id}
        </span>
        {verdict && <VerdictBadge verdict={verdict} />}
      </div>
      <h3 className={styles.scenTitle}>{title}</h3>
      <p className={styles.scenDesc}>{description}</p>

      {empty ? (
        <p className={styles.scenEmpty}>{empty}</p>
      ) : (
        <dl className={styles.facts}>
          {facts.map((fact) => (
            <div
              key={fact.label}
              className={cn(styles.fact, fact.tone === "ok" && styles.factOk, fact.tone === "danger" && styles.factDanger)}
            >
              <dt>{fact.label}</dt>
              <dd>{fact.value}</dd>
            </div>
          ))}
        </dl>
      )}

      {note && <p className={styles.scenNote}>{note}</p>}

      {json && (
        <div className={styles.scenFoot}>
          <Button size="sm" onClick={() => setOpen((value) => !value)}>
            {open ? "Masquer le rapport JSON" : "Voir le rapport JSON"}
          </Button>
          {open && (
            <div style={{ marginTop: "var(--space-3)" }}>
              <CodeBlock compact title={jsonTitle ?? "Rapport"} code={json} />
            </div>
          )}
        </div>
      )}
    </Card>
  );
}