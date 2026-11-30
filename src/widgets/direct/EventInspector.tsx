import { MousePointerClick, X } from "lucide-react";

import { ButtonLink } from "@/components/Button";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { CodeBlock } from "@/components/CodeBlock";
import { EmptyState } from "@/components/EmptyState";
import { GaussianDeviationChart } from "@/components/GaussianDeviationChart";
import { RuleBadge } from "@/components/RuleBadge";
import { Skeleton } from "@/components/Skeleton";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import { useProfile } from "@/hooks/useProfile";
import { PATHS } from "@/routes/paths";
import { selectSelectedAlert } from "@/slices/alertsSlice";
import { alertSelected } from "@/slices/uiSlice";
import { alertLatencyMs, parseAmountReason, scoreHint } from "@/utils/alerts";
import { fmtDec, fmtInt, fmtMoney, fmtMs, fmtUtcDateTime, shortId } from "@/utils/format";

import styles from "./direct.module.css";

export function EventInspector() {
  const dispatch = useAppDispatch();
  const alert = useAppSelector(selectSelectedAlert);
  const p50 = useAppSelector((state) => state.stats.stats?.alert_latency_ms.p50);
  const { profile, status } = useProfile(alert?.account_id ?? null);

  if (!alert) {
    return (
      <Card className={styles.inspector}>
        <EmptyState
          icon={<MousePointerClick size={22} />}
          title="Inspecteur d'événement"
          description="Sélectionne une alerte dans le flux pour voir son détail, le profil du compte et le message brut."
        />
      </Card>
    );
  }

  const deviation = alert.rule === "AMOUNT_OUTLIER" ? parseAmountReason(alert.reason) : null;

  return (
    <Card className={styles.inspector} padded={false}>
      <div className={styles.inspectorHead}>
        <div className={styles.inspectorIds}>
          <RuleBadge rule={alert.rule} />
          <span className="mono">{shortId(alert.account_id)}</span>
        </div>
        <button
          type="button"
          className={styles.closeButton}
          aria-label="Fermer l'inspecteur"
          onClick={() => dispatch(alertSelected(null))}
        >
          <X size={18} />
        </button>
      </div>

      <div className={styles.inspectorBody}>
        <h2 className={styles.inspectorTitle}>Inspecteur d'événement</h2>

        <div className={styles.miniGrid}>
          <div className={styles.miniCard}>
            <span>Score calculé</span>
            <strong className={styles.miniDanger}>{fmtDec(alert.score, 2)}</strong>
            <small>{scoreHint(alert)}</small>
          </div>
          <div className={styles.miniCard}>
            <span>Latence totale</span>
            <strong>{fmtMs(alertLatencyMs(alert))}</strong>
            <small>Médiane du pipeline : {fmtMs(p50)}</small>
          </div>
        </div>

        <section className={styles.section}>
          <h3>Raison technique</h3>
          <p className={styles.reason}>{alert.reason}</p>
        </section>

        {deviation && (
          <section className={styles.section}>
            <h3>
              Déviation du montant <span className="mono">σ = {fmtDec(deviation.z, 1)}</span>
            </h3>
            <GaussianDeviationChart z={deviation.z} typical={deviation.typical} amount={deviation.amount} />
          </section>
        )}

        <section className={styles.section}>
          <h3>Horodatages</h3>
          <dl className={styles.kv}>
            <dt>Transaction (event_time)</dt>
            <dd>{fmtUtcDateTime(alert.event_time)}</dd>
            <dt>Production (produced_at)</dt>
            <dd>{fmtUtcDateTime(alert.produced_at)}</dd>
            <dt>Détection (detected_at)</dt>
            <dd>{fmtUtcDateTime(alert.detected_at)}</dd>
          </dl>
        </section>

        <section className={styles.section}>
          <h3>Profil du compte</h3>
          {status === "loading" && <Skeleton height={64} />}
          {status === "error" && <p className={styles.muted}>Profil indisponible.</p>}
          {status === "ready" && !profile && (
            <p className={styles.muted}>Profil pas encore publié (toutes les 20 transactions du compte, ou à chaque alerte).</p>
          )}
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

        <CodeBlock
          compact
          title="Alerte (topic : alerts)"
          subtitle="Message tel que servi par l'API"
          code={JSON.stringify(alert, null, 2)}
        />

        <div className={styles.inspectorActions}>
          <ButtonLink
            variant="primary"
            to={`${PATHS.compte}?id=${encodeURIComponent(alert.account_id)}`}
          >
            Voir le compte
          </ButtonLink>
          <Button onClick={() => dispatch(alertSelected(null))}>Fermer</Button>
        </div>
      </div>
    </Card>
  );
}