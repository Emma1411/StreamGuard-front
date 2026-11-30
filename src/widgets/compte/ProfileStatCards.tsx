import { Bell, Clock, TrendingUp, Wallet } from "lucide-react";

import { MetricCard } from "@/components/MetricCard";
import { RULE_LABEL } from "@/data/rules";
import { PROFILE_CYCLE } from "@/data/settings";
import { useClock } from "@/hooks/useClock";
import type { Alert, Profile } from "@/interfaces";
import { fmtDec, fmtInt, fmtRelative, fmtUtcDateTime } from "@/utils/format";

import styles from "./compte.module.css";

interface Props {
  profile: Profile | null;
  alerts: Alert[];
}

export function ProfileStatCards({ profile, alerts }: Props) {
  const now = useClock(1000);
  const cycle = profile && profile.n > 0 ? ((profile.n - 1) % PROFILE_CYCLE) + 1 : 0;
  const highDispersion = profile ? profile.std > profile.mean : false;
  const alertCount = profile?.alerts_count ?? alerts.length;
  const lastRule = alerts[0]?.rule;

  return (
    <div className={styles.statGrid}>
      <MetricCard
        label="Transactions vues"
        value={fmtInt(profile?.n)}
        unit={`/ ${PROFILE_CYCLE} cycle`}
        progress={cycle / PROFILE_CYCLE}
        detail={`Publication toutes les ${PROFILE_CYCLE} transactions`}
      />
      <MetricCard
        label="Montant moyen"
        value={fmtDec(profile?.mean, 2)}
        unit="$"
        icon={<Wallet size={18} />}
        detail={`Moyenne sur ${fmtInt(profile?.n ?? 0)} transactions`}
      />
      <MetricCard
        label="Écart-type du montant"
        value={fmtDec(profile?.std, 2)}
        unit="$"
        icon={<TrendingUp size={18} />}
        detail={highDispersion ? "Dispersion élevée (écart-type > moyenne)" : "Écart-type ≤ moyenne"}
        emphasis={highDispersion ? "danger" : undefined}
      />
      <MetricCard
        label="Dernière transaction"
        size="sm"
        value={profile?.last_event_time ? fmtUtcDateTime(profile.last_event_time) : "—"}
        icon={<Clock size={18} />}
        detail={profile?.last_event_time ? fmtRelative(profile.last_event_time, now) : undefined}
      />
      <MetricCard
        label="Nombre d'alertes"
        value={fmtInt(alertCount)}
        icon={<Bell size={18} />}
        detail={lastRule ? `Dernière : ${RULE_LABEL[lastRule]}` : "Aucune alerte"}
        emphasis={alertCount > 0 ? "danger" : undefined}
      />
    </div>
  );
}