import { DoubleSide, Group, Mesh, MeshBasicMaterial, RingGeometry } from "three";

import { LAYOUT } from "./constants";

interface Ring {
  mesh: Mesh<RingGeometry, MeshBasicMaterial>;
  age: number;
  active: boolean;
}

const DURATION = 0.9;

/** Ondes de choc émises par le detector à chaque alerte (anneaux qui s'élargissent). */
export class ShockRings {
  readonly group = new Group();
  private readonly rings: Ring[] = [];
  private readonly geometry = new RingGeometry(0.5, 0.58, 48);

  constructor(count = 6) {
    this.geometry.rotateY(Math.PI / 2); // l'anneau est perpendiculaire au flux
    for (let i = 0; i < count; i += 1) {
      const material = new MeshBasicMaterial({
        transparent: true,
        opacity: 0,
        depthWrite: false,
        side: DoubleSide,
      });
      const mesh = new Mesh(this.geometry, material);
      mesh.visible = false;
      mesh.position.set(LAYOUT.detector.x + LAYOUT.detector.width / 2 + 0.05, 0, 0);
      this.group.add(mesh);
      this.rings.push({ mesh, age: 0, active: false });
    }
  }

  spawn(hex: number): void {
    const ring = this.rings.find((r) => !r.active) ?? this.rings.reduce((a, b) => (a.age > b.age ? a : b));
    ring.active = true;
    ring.age = 0;
    ring.mesh.visible = true;
    ring.mesh.material.color.setHex(hex);
  }

  update(dt: number): void {
    for (const ring of this.rings) {
      if (!ring.active) continue;
      ring.age += dt;
      const t = ring.age / DURATION;
      if (t >= 1) {
        ring.active = false;
        ring.mesh.visible = false;
        continue;
      }
      ring.mesh.scale.setScalar(1 + t * 5);
      ring.mesh.material.opacity = 0.75 * (1 - t) * (1 - t);
    }
  }
}