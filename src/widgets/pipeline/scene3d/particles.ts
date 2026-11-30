import {
  BufferAttribute,
  BufferGeometry,
  Color,
  DynamicDrawUsage,
  Points,
  ShaderMaterial,
  Sphere,
  Vector3,
} from "three";

import { COLORS, LAYOUT, QUEUE_ZONES } from "./constants";

export const KIND = { message: 0, alert: 1, reject: 2, spark: 3 } as const;

const VERTEX = /* glsl */ `
  attribute vec3 aColor;
  attribute float aSize;
  attribute float aAlpha;
  uniform float uScale;
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    vColor = aColor;
    vAlpha = aAlpha;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = aSize * uScale / -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`;

// point rond au bord adouci, sans mélange additif (le fond de la page est clair)
const FRAGMENT = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    float core = smoothstep(0.5, 0.0, d);
    gl_FragColor = vec4(vColor, vAlpha * (0.25 + 0.75 * core * core));
    #include <colorspace_fragment>
  }
`;

export interface FlowContext {
  speed: number; // unités / seconde
  qValidator: number; // 0..1 : pression de lag devant le validator
  qDetector: number; // 0..1 : pression de lag devant le detector
}

const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));

const smoothstep = (a: number, b: number, x: number): number => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

// 1 = vitesse normale ; tend vers 0,12 au fond de la zone quand la pression q vaut 1
function queueFactor(x: number, zone: { from: number; to: number }, q: number): number {
  if (q <= 0 || x < zone.from || x > zone.to) return 1;
  const t = (x - zone.from) / (zone.to - zone.from);
  return 1 - 0.88 * q * t * Math.sqrt(t);
}

export class ParticleSystem {
  readonly points: Points;
  private readonly capacity: number;
  private readonly geometry: BufferGeometry;
  private readonly material: ShaderMaterial;
  private readonly pos: Float32Array;
  private readonly col: Float32Array;
  private readonly size: Float32Array;
  private readonly alpha: Float32Array;
  private readonly vel: Float32Array;
  private readonly kind: Uint8Array;
  private readonly alive: Uint8Array;
  private readonly age: Float32Array;
  private readonly life: Float32Array;
  private readonly tint: Float32Array;
  private readonly baseSize: Float32Array;
  private readonly free: Int32Array;
  private freeCount: number;
  private readonly attributes: BufferAttribute[];
  private readonly cBlue = new Color(COLORS.primary);
  private readonly cTeal = new Color(COLORS.validated);
  private readonly cCyan = new Color(COLORS.cyan);
  private readonly cWarn = new Color(COLORS.warn);
  private readonly tmp = new Color();

  constructor(capacity: number) {
    this.capacity = capacity;
    this.pos = new Float32Array(capacity * 3);
    this.col = new Float32Array(capacity * 3);
    this.vel = new Float32Array(capacity * 3);
    this.size = new Float32Array(capacity);
    this.alpha = new Float32Array(capacity);
    this.kind = new Uint8Array(capacity);
    this.alive = new Uint8Array(capacity);
    this.age = new Float32Array(capacity);
    this.life = new Float32Array(capacity);
    this.tint = new Float32Array(capacity);
    this.baseSize = new Float32Array(capacity);
    this.free = new Int32Array(capacity);
    for (let i = 0; i < capacity; i += 1) this.free[i] = capacity - 1 - i;
    this.freeCount = capacity;

    const positionAttr = new BufferAttribute(this.pos, 3);
    const colorAttr = new BufferAttribute(this.col, 3);
    const sizeAttr = new BufferAttribute(this.size, 1);
    const alphaAttr = new BufferAttribute(this.alpha, 1);
    this.attributes = [positionAttr, colorAttr, sizeAttr, alphaAttr];
    for (const attribute of this.attributes) attribute.setUsage(DynamicDrawUsage);

    this.geometry = new BufferGeometry();
    this.geometry.setAttribute("position", positionAttr);
    this.geometry.setAttribute("aColor", colorAttr);
    this.geometry.setAttribute("aSize", sizeAttr);
    this.geometry.setAttribute("aAlpha", alphaAttr);
    this.geometry.boundingSphere = new Sphere(new Vector3(), 100);

    this.material = new ShaderMaterial({
      uniforms: { uScale: { value: 300 } },
      vertexShader: VERTEX,
      fragmentShader: FRAGMENT,
      transparent: true,
      depthWrite: false,
    });
    this.points = new Points(this.geometry, this.material);
    this.points.frustumCulled = false;
  }

  /** pixels de l'image de rendu : hauteur CSS × densité de pixels / 2 */
  setScale(pixels: number): void {
    this.material.uniforms.uScale.value = pixels;
  }

  private take(): number {
    return this.freeCount > 0 ? this.free[--this.freeCount] : -1;
  }

  private release(i: number): void {
    if (this.alive[i] === 0) return;
    this.alive[i] = 0;
    this.size[i] = 0;
    this.alpha[i] = 0;
    this.free[this.freeCount++] = i;
  }

  private setColor(i: number, color: Color): void {
    const i3 = i * 3;
    this.col[i3] = color.r;
    this.col[i3 + 1] = color.g;
    this.col[i3 + 2] = color.b;
  }

  spawnMessage(z: number): boolean {
    const i = this.take();
    if (i < 0) return false;
    const i3 = i * 3;
    this.pos[i3] = LAYOUT.raw.x0;
    this.pos[i3 + 1] = (Math.random() - 0.5) * 0.14;
    this.pos[i3 + 2] = z;
    this.kind[i] = KIND.message;
    this.age[i] = 0;
    this.tint[i] = Math.random();
    this.baseSize[i] = 0.42 + Math.random() * 0.16;
    this.size[i] = this.baseSize[i];
    this.alpha[i] = 0;
    this.alive[i] = 1;
    return true;
  }

  spawnAlert(z: number, hex: number): void {
    const i = this.take();
    if (i < 0) return;
    const i3 = i * 3;
    this.pos[i3] = LAYOUT.detector.x + LAYOUT.detector.width / 2 - 0.2;
    this.pos[i3 + 1] = 0;
    this.pos[i3 + 2] = z;
    this.kind[i] = KIND.alert;
    this.age[i] = 0;
    this.baseSize[i] = 1.05;
    this.size[i] = this.baseSize[i];
    this.alpha[i] = 0;
    this.setColor(i, this.tmp.setHex(hex));
    this.alive[i] = 1;
  }

  spawnReject(z: number): void {
    const i = this.take();
    if (i < 0) return;
    const i3 = i * 3;
    this.pos[i3] = LAYOUT.validator.x + (Math.random() - 0.5) * 0.14;
    this.pos[i3 + 1] = 0;
    this.pos[i3 + 2] = z;
    this.vel[i3 + 1] = -0.6;
    this.kind[i] = KIND.reject;
    this.age[i] = 0;
    this.baseSize[i] = 0.55;
    this.size[i] = this.baseSize[i];
    this.alpha[i] = 0;
    this.setColor(i, this.cWarn);
    this.alive[i] = 1;
  }

  spawnSpark(x: number, y: number, z: number, hex: number): void {
    const i = this.take();
    if (i < 0) return;
    const i3 = i * 3;
    this.pos[i3] = x;
    this.pos[i3 + 1] = y;
    this.pos[i3 + 2] = z;
    this.vel[i3] = 0.4 + Math.random() * 2.6;
    this.vel[i3 + 1] = (Math.random() - 0.5) * 3.2;
    this.vel[i3 + 2] = (Math.random() - 0.5) * 3.2;
    this.kind[i] = KIND.spark;
    this.age[i] = 0;
    this.life[i] = 0.5 + Math.random() * 0.3;
    this.baseSize[i] = 0.4;
    this.size[i] = this.baseSize[i];
    this.alpha[i] = 1;
    this.setColor(i, this.tmp.setHex(hex));
    this.alive[i] = 1;
  }

  update(dt: number, ctx: FlowContext): void {
    for (let i = 0; i < this.capacity; i += 1) {
      if (this.alive[i] === 0) continue;
      this.age[i] += dt;
      switch (this.kind[i]) {
        case KIND.message:
          this.stepMessage(i, dt, ctx);
          break;
        case KIND.alert:
          this.stepAlert(i, dt);
          break;
        case KIND.reject:
          this.stepReject(i, dt);
          break;
        default:
          this.stepSpark(i, dt);
      }
    }
    for (const attribute of this.attributes) attribute.needsUpdate = true;
  }

  private stepMessage(i: number, dt: number, ctx: FlowContext): void {
    const i3 = i * 3;
    const speed =
      ctx.speed *
      queueFactor(this.pos[i3], QUEUE_ZONES.validator, ctx.qValidator) *
      queueFactor(this.pos[i3], QUEUE_ZONES.detector, ctx.qDetector);
    const x = this.pos[i3] + speed * dt;
    this.pos[i3] = x;

    const face = LAYOUT.detector.x - LAYOUT.detector.width / 2;
    if (x >= face) {
      this.release(i); // la transaction est « consommée » par le detector
      return;
    }
    this.alpha[i] = 0.9 * clamp01(this.age[i] / 0.4) * clamp01((face - x) / 0.7);

    // bleu avant la porte de validation, turquoise après
    const k = smoothstep(LAYOUT.raw.x1 - 0.3, LAYOUT.valid.x0 + 0.2, x);
    this.tmp.copy(this.cBlue).lerp(this.cTeal, k).lerp(this.cCyan, this.tint[i] * 0.22);
    this.setColor(i, this.tmp);
  }

  private stepAlert(i: number, dt: number): void {
    const i3 = i * 3;
    const x = this.pos[i3] + 4.2 * dt;
    this.pos[i3] = x;
    this.pos[i3 + 1] = Math.sin(this.age[i] * 7) * 0.06;
    const end = LAYOUT.alerts.x1 + 0.4;
    if (x > end) {
      this.release(i);
      return;
    }
    this.alpha[i] = 0.95 * clamp01(this.age[i] / 0.15) * clamp01((end - x) / 1.2);
  }

  private stepReject(i: number, dt: number): void {
    const i3 = i * 3;
    this.vel[i3 + 1] -= 5.5 * dt; // gravité
    this.pos[i3 + 1] += this.vel[i3 + 1] * dt;
    this.pos[i3 + 2] *= Math.max(0, 1 - 2.5 * dt); // la goutte est guidée vers le tuyau
    if (this.pos[i3 + 1] <= LAYOUT.dlq.yBottom) {
      this.release(i);
      return;
    }
    this.alpha[i] = 0.95 * clamp01(this.age[i] / 0.1);
  }

  private stepSpark(i: number, dt: number): void {
    const i3 = i * 3;
    const drag = Math.max(0, 1 - 3 * dt);
    for (let c = 0; c < 3; c += 1) {
      this.vel[i3 + c] *= drag;
      this.pos[i3 + c] += this.vel[i3 + c] * dt;
    }
    const t = this.age[i] / this.life[i];
    if (t >= 1) {
      this.release(i);
      return;
    }
    this.alpha[i] = 1 - t;
    this.size[i] = this.baseSize[i] * (1 - 0.6 * t);
  }

  dispose(): void {
    this.geometry.dispose();
    this.material.dispose();
  }
}