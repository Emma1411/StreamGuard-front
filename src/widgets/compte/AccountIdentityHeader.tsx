import { AlertTriangle, Check, Copy, RefreshCw, ShieldCheck } from "lucide-react";

import { Badge } from "@/components/Badge";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { useClock } from "@/hooks/useClock";
import { useCopy } from "@/hooks/useCopy";
import type { Profile } from "@/interfaces";
import { fmtInt, fmtRelative } from "@/utils/format";

import styles from "./compte.module.css";

interface Props {
  accountId: string;
  profile: Profile | null;
  alertCount: number;
  loading: boolean;
  onRefresh: () => void;
}

export function AccountIdentityHeader({ accountId, profile, alertCount, loading, onRefresh }: Props) {
  const now = useClock(1000);
  const { copied, copy } = useCopy();

  return (
    <Card>
      <div className={styles.identityTop}>
        <div className={styles.identityIds}>
          <span className="eyebrow">Identifiant du compte haché</span>
          <div className={styles.idRow}>
            <strong className={styles.accountId}>{accountId}</strong>
            <Button size="sm" icon={copied ? <Check size={14} /> : <Copy size={14} />} onClick={() => void copy(accountId)}>
              {copied ? "Copié" : "Copier"}
            </Button>
          </div>
        </div>
        <div className={styles.exposure}>
          <span className={styles.exposureLabel}>Exposition</span>
          {alertCount > 0 ? (
            <Badge tone="danger">
              <AlertTriangle size={14} aria-hidden="true" />
              {fmtInt(alertCount)} {alertCount > 1 ? "alertes enregistrées" : "alerte enregistrée"}
            </Badge>
          ) : (
            <Badge tone="ok">
              <ShieldCheck size={14} aria-hidden="true" />
              Aucune alerte
            </Badge>
          )}
        </div>
      </div>

      <div className={styles.syncRow}>
        <span className={styles.syncText}>
          <span className={styles.liveDot} aria-hidden="true" />
          {profile
            ? `Profil mis à jour ${fmtRelative(profile.updated_at, now)}`
            : "Profil pas encore publié pour ce compte"}
        </span>
        <Button size="sm" icon={<RefreshCw size={14} />} onClick={onRefresh} disabled={loading}>
          Rafraîchir les métriques d'état
        </Button>
      </div>
    </Card>
  );
}