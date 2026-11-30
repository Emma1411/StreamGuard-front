import { Bug, FileJson, Gauge, History, Zap } from "lucide-react";

import { RULE_LABEL } from "@/data/rules";
import type { ChaosFile, RuleName } from "@/interfaces";
import { killSummary, reportsOf, runIdFromFile } from "@/utils/chaos";
import { fmtDateTime, fmtInt } from "@/utils/format";

import styles from "./fiabilite.module.css";
import { ScenarioCard } from "./ScenarioCard";

const pretty = (data: unknown): string => JSON.stringify(data, null, 2);
// la chronologie de la rafale compte une centaine de points : on la retire de l'aperçu
const withoutTimeline = (data: unknown): string =>
  JSON.stringify(data, (key, value) => (key === "timeline" ? undefined : value), 2);

const NO_REPORT = (command: string) => `Aucun rapport. Lance : ${command}`;

export function ScenarioGrid({ chaos }: { chaos: ChaosFile[] }) {
  const kills = reportsOf(chaos, "kill-detector");
  const poison = reportsOf(chaos, "poison-message").at(-1);
  const schema = reportsOf(chaos, "schema-evolution").at(-1);
  const burst = reportsOf(chaos, "burst").at(-1);
  const conservation = reportsOf(chaos, "conservation").at(-1);
  const replay = reportsOf(chaos, "replay-rules-v2").at(-1);

  const killStats = killSummary(kills.map((entry) => entry.data));
  const lastKill = kills.at(-1);

  const replayRules = replay
    ? (Object.keys(replay.data.by_rule_v2) as RuleName[]).filter(
        (rule) => (replay.data.by_rule_v1[rule] ?? 0) !== replay.data.by_rule_v2[rule],
      )
    : [];

  return (
    <div className={styles.grid}>
      <ScenarioCard
        span={2}
        id="Scénario 01"
        icon={<Zap size={16} />}
        title="Kill du detector en pleine transaction"
        description="Arrêt brutal (docker kill) du detector pendant sa lecture, état local détruit puis reconstruit depuis le topic changelog. Comparaison avec une exécution sans panne."
        verdict={kills.length === 0 ? null : killStats.passed === killStats.runs ? "pass" : "fail"}
        empty={kills.length === 0 ? NO_REPORT("make chaos-kill-detector") : undefined}
        facts={[
          { label: "Exécutions réussies", value: `${killStats.passed} / ${killStats.runs}` },
          { label: "Doublons / pertes", value: `${killStats.duplicates} / ${killStats.missing + killStats.extra}`, tone: killStats.duplicates + killStats.missing + killStats.extra === 0 ? "ok" : "danger" },
          { label: "Écritures annulées isolées", value: killStats.abortedMin === null ? "—" : `${killStats.abortedMin} à ${killStats.abortedMax}` },
          { label: "Reprise observée", value: killStats.recoveryMin === null ? "—" : `${fmtInt(killStats.recoveryMin)} s à ${fmtInt(killStats.recoveryMax)} s` },
        ]}
        note="Le délai de reprise est observé ; sa cause n'est pas établie."
        json={lastKill ? pretty(lastKill.data) : undefined}
        jsonTitle={lastKill ? `Dernière exécution · ${runIdFromFile(lastKill.file)}` : undefined}
      />

      <ScenarioCard
        span={2}
        id="Scénario 02"
        icon={<Bug size={16} />}
        title="Message empoisonné"
        description="Messages corrompus injectés au milieu de messages valides, sur la même partition. Ils doivent finir en DLQ sans bloquer la lecture."
        verdict={poison ? (poison.data.passed ? "pass" : "fail") : null}
        empty={poison ? undefined : NO_REPORT("make chaos-poison")}
        facts={
          poison
            ? [
                { label: "Routés en DLQ", value: fmtInt(poison.data.dlq) },
                { label: "Messages valides traités", value: fmtInt(poison.data.valid_unique) },
                { label: "Raison de rejet", value: poison.data.dlq_reasons.join(", ") },
                { label: "Payload inchangé", value: poison.data.dlq_payload_unchanged ? "Oui" : "Non", tone: poison.data.dlq_payload_unchanged ? "ok" : "danger" },
              ]
            : []
        }
        json={poison ? pretty(poison.data) : undefined}
        jsonTitle={poison ? `Rapport · ${fmtDateTime(poison.data.at)}` : undefined}
      />

      <ScenarioCard
        span={2}
        id="Scénario 03"
        icon={<FileJson size={16} />}
        title="Évolution de schéma Avro"
        description="Une v2 (champ nullable avec valeur par défaut) est publiée pendant que le validator v1 tourne. Un schéma cassant doit être refusé par le registre."
        verdict={schema ? (schema.data.passed ? "pass" : "fail") : null}
        empty={schema ? undefined : NO_REPORT("make chaos-schema")}
        facts={
          schema
            ? [
                { label: "Schéma v2", value: schema.data.v2_compatible ? "Compatible" : "Incompatible", tone: schema.data.v2_compatible ? "ok" : "danger" },
                { label: "Schéma cassant", value: schema.data.breaking_rejected ? "Refusé" : "Accepté", tone: schema.data.breaking_rejected ? "ok" : "danger" },
                { label: "Messages v2 lus par le validator v1", value: `${fmtInt(schema.data.valid)} / ${fmtInt(schema.data.sent_v2)}` },
                { label: "Versions du sujet", value: schema.data.subject_versions.join(", ") },
              ]
            : []
        }
        json={schema ? pretty(schema.data) : undefined}
        jsonTitle={schema ? `Rapport · ${fmtDateTime(schema.data.at)}` : undefined}
      />

      <ScenarioCard
        span={3}
        id="Scénario 04"
        icon={<Gauge size={16} />}
        title="Rafale ×10"
        description="Le débit est multiplié par dix pendant une trentaine de secondes. On observe le lag des deux étages, puis la conservation des messages."
        verdict={conservation ? (conservation.data.passed ? "pass" : "fail") : null}
        empty={burst ? undefined : NO_REPORT("make chaos-burst")}
        facts={
          burst
            ? [
                { label: "Débit", value: `${fmtInt(burst.data.base_rate)} → ${fmtInt(burst.data.burst_rate)} msg/s` },
                { label: "Pic de lag (validator / detector)", value: `${fmtInt(burst.data.peak_lag_validator)} / ${fmtInt(burst.data.peak_lag_detector)}` },
                {
                  label: "Conservation des messages",
                  value: conservation ? `raw = valid + dlq (${fmtInt(conservation.data.raw)})` : "non vérifiée",
                  tone: conservation ? (conservation.data.passed ? "ok" : "danger") : undefined,
                },
                { label: "Messages en DLQ", value: conservation ? fmtInt(conservation.data.dlq) : "—" },
              ]
            : []
        }
        note={
          conservation
            ? `Conservation vérifiée le ${fmtDateTime(conservation.data.at)}, sur l'état des topics à ce moment-là.`
            : "Pas de rapport de conservation : lance make check-conservation juste après la rafale."
        }
        json={burst ? withoutTimeline(burst.data) : undefined}
        jsonTitle={burst ? `Rapport (sans la chronologie) · ${fmtDateTime(burst.data.at)}` : undefined}
      />

      <ScenarioCard
        span={3}
        id="Scénario 05"
        icon={<History size={16} />}
        title="Rejeu avec règles corrigées"
        description="Un nouveau groupe de consommateurs relit transactions.valid depuis le début avec des règles modifiées. Les deux jeux d'alertes sont comparés."
        verdict={replay ? "demo" : null}
        empty={replay ? undefined : NO_REPORT("make chaos-replay-v2")}
        facts={
          replay
            ? [
                { label: "Alertes v1 → v2", value: `${fmtInt(replay.data.alerts_v1)} → ${fmtInt(replay.data.alerts_v2)}` },
                { label: "Règles modifiées", value: replay.data.rules_changed },
                ...replayRules.map((rule) => ({
                  label: RULE_LABEL[rule],
                  value: `${fmtInt(replay.data.by_rule_v1[rule] ?? 0)} → ${fmtInt(replay.data.by_rule_v2[rule])}`,
                })),
              ]
            : []
        }
        note="Les alert_id coïncident rarement quand une règle déplace la transaction déclenchante : le nombre d'alertes « seulement v1 » ou « seulement v2 » surestime alors les écarts réels."
        json={replay ? pretty(replay.data) : undefined}
        jsonTitle={replay ? `Rapport · ${fmtDateTime(replay.data.at)}` : undefined}
      />
    </div>
  );
}