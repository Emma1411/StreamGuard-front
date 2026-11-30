import { Search } from "lucide-react";
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";

import { EmptyState } from "@/components/EmptyState";
import { ErrorBanner } from "@/components/ErrorBanner";
import { Skeleton } from "@/components/Skeleton";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import { accountCleared } from "@/slices/accountSlice";
import { loadAccount } from "@/thunks/accountThunks";
import { AccountAlertsTable } from "@/widgets/compte/AccountAlertsTable";
import { AccountIdentityHeader } from "@/widgets/compte/AccountIdentityHeader";
import { AccountSearchBar } from "@/widgets/compte/AccountSearchBar";
import { DispersionChart } from "@/widgets/compte/DispersionChart";
import { ProfileDiagnostic } from "@/widgets/compte/ProfileDiagnostic";
import { ProfileStatCards } from "@/widgets/compte/ProfileStatCards";
import { StateJsonPanel } from "@/widgets/compte/StateJsonPanel";
import styles from "@/widgets/compte/compte.module.css";

export default function ComptePage() {
  const dispatch = useAppDispatch();
  const [params, setParams] = useSearchParams();
  const id = params.get("id") ?? "";
  const [tick, setTick] = useState(0);
  const { profile, alerts, status, error } = useAppSelector((state) => state.account);

  useEffect(() => {
    if (!id) {
      dispatch(accountCleared());
      return;
    }
    const request = dispatch(loadAccount(id));
    return () => request.abort();
  }, [id, tick, dispatch]);

  const loading = status === "loading";
  const refresh = () => setTick((value) => value + 1);

  return (
    <>
      <AccountSearchBar
        accountId={id}
        loading={loading}
        onSubmit={(value) => setParams(value ? { id: value } : {})}
        onRefresh={refresh}
      />

      {!id && (
        <EmptyState
          icon={<Search size={22} />}
          title="Aucun compte sélectionné"
          description="Saisis un identifiant de compte haché, ou clique sur un compte dans le flux de la page Direct."
        />
      )}

      {id && status === "failed" && (
        <ErrorBanner message="Impossible de charger ce compte." detail={error ?? undefined} onRetry={refresh} />
      )}

      {id && loading && (
        <>
          <Skeleton height={120} />
          <Skeleton height={110} />
          <Skeleton height={300} />
        </>
      )}

      {id && status === "succeeded" && (
        <>
          <AccountIdentityHeader
            accountId={id}
            profile={profile}
            alertCount={profile?.alerts_count ?? alerts.length}
            loading={loading}
            onRefresh={refresh}
          />
          <ProfileStatCards profile={profile} alerts={alerts} />
          <div className={styles.columns}>
            {profile ? (
              <DispersionChart profile={profile} alerts={alerts} />
            ) : (
              <EmptyState
                title="Profil pas encore publié"
                description="Le profil d'un compte est publié toutes les 20 transactions, ou à chaque alerte. Si l'identifiant est correct, réessaie après quelques transactions."
              />
            )}
            <ProfileDiagnostic alerts={alerts} />
          </div>
          <AccountAlertsTable alerts={alerts} />
          {profile && <StateJsonPanel profile={profile} />}
        </>
      )}
    </>
  );
}