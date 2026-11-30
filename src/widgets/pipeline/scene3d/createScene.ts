import {
  Color,
  Group,
  Object3D,
  PerspectiveCamera,
  Raycaster,
  Scene,
  Vector2,
  Vector3,
  WebGLRenderer,
  type Mesh,
} from "three";

import { PIPELINE_FACTS, TOPICS } from "@/data/pipelineTopology";
import type { Alert, PipelineLive } from "@/interfaces";
import { fmtInt, fmtRate } from "@/utils/format";

import {
  CAMERA,
  COLORS,
  LAYOUT,
  RULE_HEX,
  RULE_ORDER,
  type NodeId,
} from "./constants";
import { disposeObject } from "./dispose";
import { ShockRings } from "./effects";
import { LabelLayer } from "./labels";
import {
  buildDetector,
  buildDlq,
  buildFloor,
  buildGate,
  buildLanes,
  type Detector,
  type Dlq,
  type EdgeStyle,
  type Gate,
  type LaneBundle,
} from "./nodes";
import { ParticleSystem } from "./particles";

export type { NodeId } from "./constants";

export interface HoverInfo {
  id: NodeId;
  x: number;
  y: number;
  width: number;
}

export interface SceneCallbacks {
  onHover: (hover: HoverInfo | null) => void;
  onFps: (fps: number) => void;
}

interface Emphasis {
  style: EdgeStyle;
  value: number;
}

const MAX_ALERT_SPAWN = 8; // étincelles maximum par lot d'alertes
const FRESH_ALERT_MS = 15_000; // au-delà, une alerte est de l'historique : pas d'animation

const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));

// pression de lag : part du lag au-dessus de son plancher (débit × intervalle de commit)
const pressure = (lag: number | null, rate: number): number =>
  clamp01(
    ((lag ?? 0) - rate * PIPELINE_FACTS.commitSeconds) /
      Math.max(2000, rate * 3),
  );

function fitDistance(aspect: number): number {
  const t = Math.tan((CAMERA.fov * Math.PI) / 360);
  const forWidth = LAYOUT.fitWidth / 2 / (t * aspect);
  const forHeight = LAYOUT.fitHeight / 2 / t;
  return Math.max(forWidth, forHeight);
}

function hashLane(id: string, lanes: number): number {
  let h = 0;
  for (let i = 0; i < Math.min(8, id.length); i += 1)
    h = (h * 31 + id.charCodeAt(i)) | 0;
  return Math.abs(h) % lanes;
}

export class SceneController {
  private readonly host: HTMLElement;
  private readonly overlay: HTMLElement;
  private readonly callbacks: SceneCallbacks;
  private readonly renderer: WebGLRenderer;
  private readonly scene = new Scene();
  private readonly camera = new PerspectiveCamera(CAMERA.fov, 1, 0.1, 200);
  private readonly world = new Group();
  private readonly raycaster = new Raycaster();
  private readonly pointer = new Vector2(2, 2);
  private readonly parallaxTarget = new Vector2();
  private readonly parallax = new Vector2();
  private readonly target = new Vector3(0, -0.8, 0);
  private readonly desired = new Vector3();
  private readonly cHot = new Color(COLORS.cyan);

  private readonly particles: ParticleSystem;
  private readonly rings: ShockRings;
  private readonly labels: LabelLayer;
  private readonly floor: ReturnType<typeof buildFloor>;
  private readonly rawLanes: LaneBundle;
  private readonly validLanes: LaneBundle;
  private readonly alertLanes: LaneBundle;
  private readonly gate: Gate;
  private readonly detector: Detector;
  private readonly dlq: Dlq;
  private readonly anchors: Record<NodeId, Object3D>;
  private readonly picks: Mesh[];
  private readonly emphasis: Map<NodeId, Emphasis>;

  private readonly flow = {
    rate: 0,
    detectorRate: 0,
    qValidator: 0,
    qDetector: 0,
  };
  private spawnRate = 0;
  private spawnDebt = 0;
  private rejectsPending = 0;
  private rejectTimer = 0;
  private lastDlq: number | null = null;

  private zoom = 1;
  private fitDist = 18;
  private focusId: NodeId | null = null;
  private hoverId: NodeId | null = null;
  private topology = false;

  private width = 1;
  private height = 1;
  private t = 0;
  private last = 0;
  private frames = 0;
  private fpsStart = 0;
  private running = false;
  private inView = true;

  private readonly seen = new Set<string>();
  private alertsPrimed = false;

  private readonly resizeObserver: ResizeObserver;
  private readonly intersection: IntersectionObserver;

  constructor(
    host: HTMLElement,
    overlay: HTMLElement,
    callbacks: SceneCallbacks,
  ) {
    this.host = host;
    this.overlay = overlay;
    this.callbacks = callbacks;

    // lève une exception si WebGL est indisponible : l'appelant bascule alors sur le schéma 2D
    this.renderer = new WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    const canvas = this.renderer.domElement;
    canvas.style.display = "block";
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    host.appendChild(canvas);

    this.scene.add(this.world);
    this.world.rotation.y = CAMERA.baseYaw;

    // ---- éléments
    this.floor = buildFloor();
    this.rawLanes = buildLanes(
      LAYOUT.raw.x0,
      LAYOUT.raw.x1,
      LAYOUT.raw.lanes,
      LAYOUT.raw.spacing,
      { tone: COLORS.lane },
    );
    this.validLanes = buildLanes(
      LAYOUT.valid.x0,
      LAYOUT.valid.x1,
      LAYOUT.valid.lanes,
      LAYOUT.valid.spacing,
      { tone: COLORS.lane },
    );
    this.alertLanes = buildLanes(
      LAYOUT.alerts.x0,
      LAYOUT.alerts.x1,
      LAYOUT.alerts.lanes,
      LAYOUT.alerts.spacing,
      {
        tone: COLORS.lane,
        capEnd: true,
      },
    );
    this.gate = buildGate();
    this.detector = buildDetector();
    this.dlq = buildDlq();
    this.particles = new ParticleSystem(2600);
    this.rings = new ShockRings();
    this.world.add(
      this.floor,
      this.rawLanes.group,
      this.validLanes.group,
      this.alertLanes.group,
      this.gate.group,
      this.detector.group,
      this.dlq.group,
      this.rings.group,
      this.particles.points,
    );

    // ---- ancres : centres des étages (zoom) et étiquettes
    const anchor = (x: number, y: number, z = 0): Object3D => {
      const point = new Object3D();
      point.position.set(x, y, z);
      this.world.add(point);
      return point;
    };
    this.anchors = {
      raw: anchor(-9.6, 0),
      validator: anchor(LAYOUT.validator.x, 0),
      valid: anchor(-0.8, 0),
      detector: anchor(LAYOUT.detector.x, 0),
      alerts: anchor(9.2, 0),
      dlq: anchor(LAYOUT.dlq.x, -4.2),
    };

    this.labels = new LabelLayer(overlay);
    this.labels.add("raw", TOPICS.raw.name, anchor(-9.6, 1.5), "node");
    this.labels.add(
      "validator",
      "Validator",
      anchor(LAYOUT.validator.x, 3.3),
      "node",
    );
    this.labels.add("valid", TOPICS.valid.name, anchor(-0.8, 1.5), "node");
    this.labels.add(
      "detector",
      "Detector",
      anchor(LAYOUT.detector.x, 2.5),
      "node",
    );
    this.labels.add("alerts", TOPICS.alerts.name, anchor(9.2, 1.5), "node");
    this.labels.add(
      "dlq",
      TOPICS.dlq.name,
      anchor(LAYOUT.dlq.x + 2.4, -3.9),
      "node",
    );
    this.rawLanes.zs.forEach((z, i) =>
      this.labels.add(
        `raw-p${i}`,
        `P${i}`,
        anchor(LAYOUT.raw.x0 - 0.3, 0.25, z),
        "partition",
      ),
    );
    this.alertLanes.zs.forEach((z, i) =>
      this.labels.add(
        `alerts-p${i}`,
        `P${i}`,
        anchor(LAYOUT.alerts.x1 + 0.3, 0.25, z),
        "partition",
      ),
    );

    // ---- éléments survolables
    const pickable: Array<[NodeId, Mesh, EdgeStyle]> = [
      ["raw", this.rawLanes.pick, this.rawLanes.style],
      ["validator", this.gate.pick, this.gate.style],
      ["valid", this.validLanes.pick, this.validLanes.style],
      ["detector", this.detector.pick, this.detector.style],
      ["alerts", this.alertLanes.pick, this.alertLanes.style],
      ["dlq", this.dlq.pick, this.dlq.style],
    ];
    this.picks = pickable.map(([id, mesh]) => {
      mesh.userData.nodeId = id;
      return mesh;
    });
    this.emphasis = new Map(
      pickable.map(([id, , style]) => [id, { style, value: 0 }]),
    );

    // ---- événements et observateurs
    canvas.addEventListener("pointermove", this.onPointerMove);
    canvas.addEventListener("pointerleave", this.onPointerLeave);
    canvas.addEventListener("click", this.onClick);
    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(host);
    this.intersection = new IntersectionObserver((entries) => {
      this.inView = entries[0]?.isIntersecting ?? true;
      this.syncRunning();
    });
    this.intersection.observe(host);
    document.addEventListener("visibilitychange", this.syncRunning);

    this.overlay.dataset.topology = "off";
    this.resize();
    this.syncRunning();
  }

  /* ------------------------------------------------------------ API publique */

  setLive(live: PipelineLive): void {
    const rateV = live.validatorRate ?? 0;
    const rateD = live.detectorRate ?? 0;
    this.flow.rate = rateV;
    this.flow.detectorRate = rateD;
    this.flow.qValidator = pressure(live.validatorLag, rateV);
    this.flow.qDetector = pressure(live.detectorLag, rateD);

    if (live.dlqOffsets !== null) {
      if (this.lastDlq !== null && live.dlqOffsets > this.lastDlq) {
        this.rejectsPending += Math.min(12, live.dlqOffsets - this.lastDlq);
      }
      this.lastDlq = live.dlqOffsets;
    }

    this.labels.setValue("raw", fmtRate(rateV));
    this.labels.setValue("validator", `lag ${fmtInt(live.validatorLag)}`);
    this.labels.setValue("valid", `${fmtInt(rateD)} offsets/s`);
    this.labels.setValue("detector", `lag ${fmtInt(live.detectorLag)}`);
    this.labels.setValue("alerts", `${fmtInt(live.alertsPerMinute)} / min`);
    this.labels.setValue("dlq", `${fmtInt(live.dlqOffsets)} offsets`);
  }

  /** `alerts` : les plus récentes en premier. Les alertes déjà vues ou anciennes ne déclenchent aucune animation. */
  pushAlerts(alerts: Alert[]): void {
    let spawned = 0;
    for (const alert of alerts) {
      if (this.seen.has(alert.alert_id)) continue;
      this.seen.add(alert.alert_id);
      if (!this.alertsPrimed) continue;
      if (Date.now() - Date.parse(alert.detected_at) > FRESH_ALERT_MS) continue;
      if (spawned >= MAX_ALERT_SPAWN) continue;
      this.emitAlert(alert);
      spawned += 1;
    }
    this.alertsPrimed = true;
    if (this.seen.size > 4000) {
      this.seen.clear();
      for (const alert of alerts) this.seen.add(alert.alert_id);
    }
  }

  setTopology(on: boolean): void {
    if (this.topology === on) return;
    this.topology = on;
    this.overlay.dataset.topology = on ? "on" : "off";
    for (const bundle of [this.rawLanes, this.validLanes, this.alertLanes]) {
      for (const tube of bundle.tubes)
        tube.scale.set(1, on ? 2.2 : 1, on ? 2.2 : 1);
    }
    const materials = Array.isArray(this.floor.material)
      ? this.floor.material
      : [this.floor.material];
    for (const material of materials) material.opacity = on ? 0.9 : 0.55;
  }

  recenter(): void {
    this.focusId = null;
    this.parallaxTarget.set(0, 0);
  }

  dispose(): void {
    this.renderer.setAnimationLoop(null);
    this.resizeObserver.disconnect();
    this.intersection.disconnect();
    document.removeEventListener("visibilitychange", this.syncRunning);
    const canvas = this.renderer.domElement;
    canvas.removeEventListener("pointermove", this.onPointerMove);
    canvas.removeEventListener("pointerleave", this.onPointerLeave);
    canvas.removeEventListener("click", this.onClick);
    this.labels.dispose();
    this.particles.dispose();
    disposeObject(this.world);
    this.renderer.dispose();
    this.renderer.forceContextLoss();
    canvas.remove();
  }

  /* ------------------------------------------------------------ interne */

  private emitAlert(alert: Alert): void {
    const lane = hashLane(alert.account_id, this.alertLanes.zs.length);
    const z = this.alertLanes.zs[lane];
    const hex = RULE_HEX[alert.rule];
    const faceX = LAYOUT.detector.x + LAYOUT.detector.width / 2;

    this.particles.spawnAlert(z, hex);
    for (let i = 0; i < 6; i += 1) {
      this.particles.spawnSpark(
        faceX,
        (Math.random() - 0.5) * 1.2,
        z * 0.6,
        hex,
      );
    }
    this.rings.spawn(hex);
    this.detector.flash(RULE_ORDER.indexOf(alert.rule));
  }

  private step(dt: number): void {
    // 1. émission des messages : densité = débit (plafonnée à 140 particules par seconde)
    const targetRate =
      this.flow.rate > 0
        ? Math.min(140, Math.max(3, this.flow.rate * 0.04))
        : 0;
    this.spawnRate += (targetRate - this.spawnRate) * Math.min(1, dt * 2);
    this.spawnDebt += this.spawnRate * dt;
    const whole = Math.floor(this.spawnDebt);
    this.spawnDebt -= whole;
    for (let k = 0; k < Math.min(12, whole); k += 1) {
      const zs = this.rawLanes.zs;
      this.particles.spawnMessage(zs[Math.floor(Math.random() * zs.length)]);
    }

    // 2. rejets : une goutte ambrée tous les 0,12 s au plus
    if (this.rejectsPending > 0) {
      this.rejectTimer += dt;
      if (this.rejectTimer > 0.12) {
        this.rejectTimer = 0;
        this.rejectsPending -= 1;
        this.particles.spawnReject((Math.random() - 0.5) * 2);
      }
    }

    // 3. mouvement
    const speed = 2.4 + 2.2 * clamp01(this.flow.rate / 5000);
    this.particles.update(dt, {
      speed,
      qValidator: this.flow.qValidator,
      qDetector: this.flow.qDetector,
    });
    this.gate.update(this.t, this.flow.qValidator);
    this.detector.update(
      this.t,
      dt,
      0.6 + 3 * clamp01(this.flow.detectorRate / 4000),
      this.flow.qDetector,
    );
    this.rings.update(dt);

    // 4. éclairage des contours au survol ou au zoom
    for (const [id, item] of this.emphasis) {
      const wanted = id === this.hoverId || id === this.focusId ? 1 : 0;
      item.value += (wanted - item.value) * Math.min(1, dt * 8);
      const { material, base, color } = item.style;
      material.opacity = base + (1 - base) * 0.85 * item.value;
      material.color.copy(color).lerp(this.cHot, item.value);
    }

    this.updateCamera(dt);
  }

  private updateCamera(dt: number): void {
    const k = Math.min(1, dt * 3);
    this.parallax.x += (this.parallaxTarget.x - this.parallax.x) * k;
    this.parallax.y += (this.parallaxTarget.y - this.parallax.y) * k;
    const drift = Math.sin(this.t * 0.25) * 0.03;
    this.world.rotation.y =
      CAMERA.baseYaw + this.parallax.x * CAMERA.parallaxYaw + drift;
    this.world.rotation.x = -this.parallax.y * CAMERA.parallaxPitch;

    if (this.focusId) this.anchors[this.focusId].getWorldPosition(this.desired);
    else this.desired.set(0, -0.8, 0);
    this.target.lerp(this.desired, Math.min(1, dt * 3.2));
    this.zoom +=
      ((this.focusId ? 0.55 : 1) - this.zoom) * Math.min(1, dt * 3.2);

    const distance = this.fitDist * this.zoom;
    this.camera.position.set(
      this.target.x,
      this.target.y + Math.sin(CAMERA.elevation) * distance,
      this.target.z + Math.cos(CAMERA.elevation) * distance,
    );
    this.camera.lookAt(this.target);
  }

  private resize(): void {
    this.width = Math.max(1, this.host.clientWidth);
    this.height = Math.max(1, this.host.clientHeight);
    this.renderer.setSize(this.width, this.height, false);
    this.camera.aspect = this.width / this.height;
    this.camera.updateProjectionMatrix();
    this.fitDist = fitDistance(this.camera.aspect);
    this.particles.setScale(this.height * 0.5 * this.renderer.getPixelRatio());
  }

  private readonly syncRunning = (): void => {
    const shouldRun = this.inView && !document.hidden;
    if (shouldRun && !this.running) {
      this.running = true;
      this.last = performance.now();
      this.fpsStart = this.last;
      this.frames = 0;
      this.renderer.setAnimationLoop(this.frame);
    } else if (!shouldRun && this.running) {
      this.running = false;
      this.renderer.setAnimationLoop(null);
    }
  };

  private readonly frame = (): void => {
    const now = performance.now();
    const dt = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    this.t += dt;
    this.step(dt);
    this.renderer.render(this.scene, this.camera);
    this.labels.update(this.camera, this.width, this.height);

    this.frames += 1;
    if (now - this.fpsStart >= 1000) {
      this.callbacks.onFps((this.frames * 1000) / (now - this.fpsStart));
      this.frames = 0;
      this.fpsStart = now;
    }
  };

  private readonly onPointerMove = (event: PointerEvent): void => {
    const rect = this.host.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const nx = (x / rect.width) * 2 - 1;
    const ny = -((y / rect.height) * 2 - 1);
    this.pointer.set(nx, ny);
    this.parallaxTarget.set(nx, ny);

    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hit = this.raycaster.intersectObjects(this.picks, false)[0];
    const id = hit ? (hit.object.userData.nodeId as NodeId) : null;
    const hadHover = this.hoverId !== null;
    this.hoverId = id;
    this.renderer.domElement.style.cursor = id ? "pointer" : "default";
    if (id !== null || hadHover) {
      this.callbacks.onHover(id ? { id, x, y, width: this.width } : null);
    }
  };

  private readonly onPointerLeave = (): void => {
    this.parallaxTarget.set(0, 0);
    if (this.hoverId !== null) {
      this.hoverId = null;
      this.callbacks.onHover(null);
    }
  };

  private readonly onClick = (): void => {
    if (this.hoverId)
      this.focusId = this.focusId === this.hoverId ? null : this.hoverId;
  };

  
}
