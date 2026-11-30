import type { ApiState } from "@/components/StatusPill";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import { selectPendingCount } from "@/slices/alertsSlice";
import { toggleFreeze } from "@/thunks/alertsThunks";
import { AlertFeedTable } from "@/widgets/direct/AlertFeedTable";
import { EventInspector } from "@/widgets/direct/EventInspector";
import { LiveHeader } from "@/widgets/direct/LiveHeader";
import { MetricsRow } from "@/widgets/direct/MetricsRow";
import { RuleFilterBar } from "@/widgets/direct/RuleFilterBar";
import styles from "@/widgets/direct/direct.module.css";

export default function DirectPage() {
  const dispatch = useAppDispatch();
  const status = useAppSelector((state) => state.alerts.status);
  const health = useAppSelector((state) => state.stats.health);
  const apiError = useAppSelector((state) => state.stats.error);
  const frozen = useAppSelector((state) => state.ui.frozen !== null);
  const pending = useAppSelector(selectPendingCount);

  const api: ApiState = apiError ? "down" : health ? (health.status === "ok" ? "ok" : "degraded") : "unknown";

  return (
    <>
      <LiveHeader
        status={status}
        api={api}
        frozen={frozen}
        pending={pending}
        onToggleFreeze={() => dispatch(toggleFreeze())}
      />
      <MetricsRow />
      <RuleFilterBar />
      <div className={styles.layout}>
        <AlertFeedTable />
        <EventInspector />
      </div>
    </>
  );
}