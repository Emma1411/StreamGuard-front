import { Download, MousePointerClick, X } from "lucide-react";

import { Button, ButtonLink } from "@/components/Button";
import { Card } from "@/components/Card";
import { CodeBlock } from "@/components/CodeBlock";
import { EmptyState } from "@/components/EmptyState";
import { RuleBadge } from "@/components/RuleBadge";
import { Skeleton } from "@/components/Skeleton";
import { RULE_DOCS, RULE_DOCS_SOURCE } from "@/data/ruleDocs";
import { useProfile } from "@/hooks/useProfile";
import type { Alert } from "@/interfaces";
import { comptePath } from "@/routes/paths";
import { alertLatencyMs, parseAmountReason, scoreHint } from "@/utils/alerts";
import { downloadJson } from "@/utils/download";
import { fmtDec, fmtDelta, fmtInt, fmtMoney, fmtMs, fmtUtcMs, shortId } from "@/utils/format";

import styles from "./reports.module.css";

interface Props {
  alert: Alert | null;
  onClose: () => void;
}

export function ForensicInspector({ alert, onClose }: Props) {
  const { profile, status } = useProfile(alert?.account_id ?? null);

  if (!alert) {
    return (
      <Card className={styles.inspector}>
        <EmptyState
          icon={<MousePointerClick size={22} />}
          title="Inspecteur d'alerte"
          description="Sélectionne une alerte du journal : chronologie, règle, profil du compte et message brut."
        />
      </Card>
    );
  }

  const eventAt = Date.parse(alert.event_time);
  const producedAt = Date.parse(alert.produced_at);
  const detectedAt = Date.parse(alert.detected_at);
  const steps = [
    { label: "Transaction", detail: "event_time : instant de la transaction", at: alert.event_time, delta: null as string | null },
    { label: "Entrée dans Kafka", detail: "produced_at : horodatage du producteur", at: alert.produced_at, delta: fmtDelta(producedAt - eventAt) },
    { label: "Alerte émise", detail: "detected_at : écrite par le detector", at: alert.detected_at, delta: fmtDelta(detectedAt - producedAt) },
  ];

  const doc = RULE_DOCS[alert.rule];
  const amount = alert.rule === "AMOUNT_OUTLIER" ? parseAmountReason(alert.reason) : null;

  return (
    <Card className={styles.inspector} padded={false}>
      <div className={styles.inspectorHead}>
        <span className={styles.inspectorEyebrow}>Alerte sélectionnée</span>
        <button type="button" className={styles.closeButton} aria-label="Fermer l'inspecteur" onClick={onClose}>
          <X size={18} />
        </button>
      </div>

      <div className={styles.inspectorBody}>
        <div>
          <h2 className={styles.inspectorTitle}>{alert.alert_id.slice(0, 12)}</h2>
          <div style={{ marginTop: "var(--space-2)" }}>
            <RuleBadge rule={alert.rule} />
          </div>
        </div>

        <section className={styles.section}>
          <div className={styles.scoreRow}>
            <strong>{fmtDec(alert.score, 2)}</strong>
            <span className={styles.muted}>{scoreHint(alert)}</span>
          </div>
          <p className={styles.reason}>{alert.reason}</p>
          {amount && (
            <p className={styles.muted}>
              Montant {fmtMoney(amount.amount)}, montant typique du compte ≈ {fmtMoney(amount.typical)}.
            </p>
          )}
        </section>

        <section className={styles.section}>
          <h3>Chronologie des événements du pipeline</h3>
          <ol className={styles.timeline}>
            {steps.map((step) => (
              <li key={step.label} className={styles.step}>
                <span className={styles.stepDot} aria-hidden="true" />
                <div className={styles.stepBody}>
                  <div className={styles.stepTop}>
                    <strong>{step.label}</strong>
                    <span className={styles.stepTime}>{fmtUtcMs(step.at)}</span>
                  </div>
                  <div className={styles.stepDetail}>{step.detail}</div>
                  {step.delta && <div className={styles.stepDelta}>{step.delta} depuis l'étape précédente</div>}
                </div>
              </li>
            ))}
          </ol>
          <p className={styles.muted}>Latence de bout en bout (produced_at → detected_at) : {fmtMs(alertLatencyMs(alert))}</p>
        </section>

        <section className={styles.section}>
          <h3>Lecture de la règle</h3>
          <div className={styles.docBox}>
            {doc.summary}
            <ul>
              {doc.params.map((param) => (
                <li key={param}>{param}</li>
              ))}
              <li>score : {doc.score}</li>
            </ul>
            <div className={styles.docSource}>Paramètres de {RULE_DOCS_SOURCE}</div>
          </div>
        </section>

        <section className={styles.section}>
          <h3>Compte {shortId(alert.account_id)}</h3>
          {status === "loading" && <Skeleton height={64} />}
          {status === "error" && <p className={styles.muted}>Profil indisponible.</p>}
          {status === "ready" && !profile && <p className={styles.muted}>Profil pas encore publié pour ce compte.</p>}
          {profile && (
            <dl className={styles.kvGrid}>
              <div>
                <dt>Transactions vues</dt>
                <dd>{fmtInt(profile.n)}</dd>
              </div>
              <div>
                <dt>Montant moyen</dt>
                <dd>{fmtMoney(profile.mean)}</dd>
              </div>
              <div>
                <dt>Écart-type</dt>
                <dd>{fmtMoney(profile.std)}</dd>
              </div>
              <div>
                <dt>Alertes</dt>
                <dd>{fmtInt(profile.alerts_count)}</dd>
              </div>
            </dl>
          )}
        </section>

        <CodeBlock compact title="Alerte (topic : alerts)" subtitle="Message tel que servi par l'API" code={JSON.stringify(alert, null, 2)} />

        <div className={styles.inspectorActions}>
          <ButtonLink variant="primary" to={comptePath(alert.account_id)}>
            Voir le compte
          </ButtonLink>
          <Button icon={<Download size={16} />} onClick={() => downloadJson(`alerte-${alert.alert_id.slice(0, 8)}.json`, alert)}>
            Télécharger (JSON)
          </Button>
        </div>
      </div>
    </Card>
  );
}