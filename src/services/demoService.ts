import type { Alert, DemoSnapshot, Stats } from "@/interfaces";

import { ApiError } from "./apiError";
import type { AlertStream, AlertStreamHandlers } from "./sseService";

/**
 * Mode démonstration : le dashboard rejoue une session enregistrée sur le pipeline réel.
 *  - les premières 40 % des alertes enregistrées servent d'historique (/alerts/recent) ;
 *  - le reste est émis dans le flux au rythme enregistré, en boucle ;
 *  - les horodatages sont ramenés au présent pour que le flux paraisse en direct ;
 *  - /stats rejoue les relevés enregistrés (leurs compteurs cumulés repartent au début à chaque boucle).
 */
const HISTORY_FRACTION = 0.4;
const START_DELAY_MS = 800;
const LOOP_GAP_S = 3;
const POOL_MAX = 500;
const STATS_STEP_MS = 2000;

interface Runtime {
  startedAt: number;
  history: Alert[];
  live: DemoSnapshot["stream"];
  emitted: Alert[];
  seq: number;
}

let snapshotPromise: Promise<DemoSnapshot> | null = null;
let runtimePromise: Promise<Runtime> | null = null;

export function loadSnapshot(): Promise<DemoSnapshot> {
  if (!snapshotPromise) {
    snapshotPromise = import("@/data/demo/snapshot.json").then(
      (module) => module.default as unknown as DemoSnapshot,
    );
  }
  return snapshotPromise;
}

const shiftIso = (iso: string, delta: number): string =>
  new Date(Date.parse(iso) + delta).toISOString().replace("Z", "000Z"); // 6 décimales, comme l'API

function shifted(alert: Alert, delta: number, id: string): Alert {
  return {
    ...alert,
    alert_id: id,
    event_time: shiftIso(alert.event_time, delta),
    produced_at: shiftIso(alert.produced_at, delta),
    detected_at: shiftIso(alert.detected_at, delta),
  };
}

function buildRuntime(snapshot: DemoSnapshot): Runtime {
  const startedAt = Date.now();
  const cut = Math.floor(snapshot.stream.length * HISTORY_FRACTION);
  const past = snapshot.stream.slice(0, cut).map((item) => item.alert);
  const reference = past.length > 0 ? Date.parse(past[past.length - 1].detected_at) : startedAt;
  const delta = startedAt - reference;
  const history = past.map((alert, index) => ({ ...shifted(alert, delta, alert.alert_id), seq: index + 1 }));
  return { startedAt, history, live: snapshot.stream.slice(cut), emitted: [], seq: history.length };
}

function getRuntime(): Promise<Runtime> {
  if (!runtimePromise) runtimePromise = loadSnapshot().then(buildRuntime);
  return runtimePromise;
}

const EMPTY_STATS: Stats = {
  alerts_total: 0,
  alerts_per_minute: 0,
  alerts_by_rule: {},
  alert_latency_ms: { samples: 0 },
  sse_clients: 1,
  sse_dropped: 0,
  profiles: 0,
  pipeline: {},
  dlq_offsets_approx: null,
};

function currentStats(snapshot: DemoSnapshot, runtime: Runtime): Stats {
  const frames = snapshot.stats;
  if (frames.length === 0) return EMPTY_STATS;
  const index = Math.floor((Date.now() - runtime.startedAt) / STATS_STEP_MS) % frames.length;
  return frames[index].stats;
}

const byRecent = (a: Alert, b: Alert): number => b.detected_at.localeCompare(a.detected_at);

async function resolve(path: string): Promise<unknown> {
  const snapshot = await loadSnapshot();
  const runtime = await getRuntime();
  const url = new URL(path, "http://demo.local");
  const limit = Number(url.searchParams.get("limit") ?? 50) || 50;
  const pool = [...runtime.history, ...runtime.emitted];

  switch (url.pathname) {
    case "/health":
      return {
        status: "ok",
        alert_consumer: true,
        profile_table_ready: true,
        profiles: Object.keys(snapshot.profiles).length,
        sse_clients: 1,
      };
    case "/stats":
      return currentStats(snapshot, runtime);
    case "/alerts/recent":
      return pool.sort(byRecent).slice(0, limit);
    case "/benchmarks":
      return snapshot.benchmarks;
    case "/reports": {
      const reports = snapshot.reports.reports.slice(0, limit);
      return { count: reports.length, reports };
    }
  }

  const account = /^\/accounts\/([^/]+)\/(profile|alerts)$/.exec(url.pathname);
  if (account) {
    const id = decodeURIComponent(account[1]);
    if (account[2] === "profile") {
      const profile = snapshot.profiles[id];
      if (!profile) throw new ApiError(404, "404 Not Found");
      return profile;
    }
    return pool.filter((alert) => alert.account_id === id).sort(byRecent).slice(0, limit);
  }
  throw new ApiError(404, "404 Not Found");
}

export async function demoGet<T>(path: string): Promise<T> {
  return (await resolve(path)) as T;
}

export async function loadDemoMeta(): Promise<{ recordedAt: string; durationS: number; alerts: number }> {
  const snapshot = await loadSnapshot();
  return { recordedAt: snapshot.recorded_at, durationS: snapshot.duration_s, alerts: snapshot.stream.length };
}

export function openDemoStream(handlers: AlertStreamHandlers): AlertStream {
  let closed = false;
  let timer: number | undefined;
  handlers.onStatus("connecting");

  void getRuntime().then((runtime) => {
    if (closed) return;
    handlers.onStatus("live");
    handlers.onOpen();

    const live = runtime.live;
    if (live.length === 0) return;

    const origin = live[0].t;
    const loopLength = live[live.length - 1].t - origin + LOOP_GAP_S;
    const streamStart = Date.now() + START_DELAY_MS;
    let index = 0;
    let loop = 0;

    const tick = () => {
      if (closed) return;
      const item = live[index];
      const due = streamStart + (loop * loopLength + (item.t - origin)) * 1000;
      const wait = due - Date.now();
      if (wait > 5) {
        timer = window.setTimeout(tick, wait);
        return;
      }

      const now = Date.now();
      const id = loop === 0 ? item.alert.alert_id : `${item.alert.alert_id}~${loop}`; // ids distincts à chaque boucle
      runtime.seq += 1;
      const alert: Alert = {
        ...shifted(item.alert, now - Date.parse(item.alert.detected_at), id),
        seq: runtime.seq,
      };
      runtime.emitted.push(alert);
      if (runtime.emitted.length > POOL_MAX) runtime.emitted.shift();
      handlers.onAlert(alert);

      index += 1;
      if (index >= live.length) {
        index = 0;
        loop += 1;
      }
      tick();
    };
    tick();
  });

  return {
    close() {
      closed = true;
      window.clearTimeout(timer);
    },
  };
}