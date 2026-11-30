import {
  BoxGeometry,
  Color,
  CylinderGeometry,
  DoubleSide,
  EdgesGeometry,
  GridHelper,
  Group,
  IcosahedronGeometry,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  OctahedronGeometry,
  RingGeometry,
  SphereGeometry,
  type BufferGeometry,
} from "three";

import { COLORS, LAYOUT, RULE_HEX, RULE_ORDER, laneZ } from "./constants";

/** Contours d'un élément : le contrôleur les éclaire au survol. */
export interface EdgeStyle {
  material: LineBasicMaterial;
  base: number;
  color: Color;
}

function glass(color: number, opacity: number): MeshBasicMaterial {
  return new MeshBasicMaterial({ color, transparent: true, opacity, side: DoubleSide, depthWrite: false });
}

function outline(
  geometry: BufferGeometry,
  color: number,
  opacity: number,
): { lines: LineSegments; style: EdgeStyle } {
  const material = new LineBasicMaterial({ color, transparent: true, opacity, depthWrite: false });
  return {
    lines: new LineSegments(new EdgesGeometry(geometry), material),
    style: { material, base: opacity, color: new Color(color) },
  };
}

/* ----------------------------------------------------------------- couloirs (topics) */

export interface LaneBundle {
  group: Group;
  zs: number[];
  tubes: Mesh[];
  pick: Mesh;
  style: EdgeStyle;
}

interface LaneOptions {
  tone: number;
  capEnd?: boolean;
}

export function buildLanes(
  x0: number,
  x1: number,
  lanes: number,
  spacing: number,
  options: LaneOptions,
): LaneBundle {
  const group = new Group();
  const length = x1 - x0;
  const cx = (x0 + x1) / 2;
  const zs: number[] = [];
  const tubes: Mesh[] = [];

  const tubeGeometry = new CylinderGeometry(0.045, 0.045, length, 8, 1, true);
  tubeGeometry.rotateZ(Math.PI / 2);
  const tubeMaterial = glass(options.tone, 0.55);
  const capGeometry = new RingGeometry(0.16, 0.24, 24);
  capGeometry.rotateY(Math.PI / 2);
  const capMaterial = glass(COLORS.primary, 0.9);

  for (let i = 0; i < lanes; i += 1) {
    const z = laneZ(i, lanes, spacing);
    zs.push(z);
    const tube = new Mesh(tubeGeometry, tubeMaterial);
    tube.position.set(cx, 0, z);
    group.add(tube);
    tubes.push(tube);
    if (options.capEnd) {
      const cap = new Mesh(capGeometry, capMaterial);
      cap.position.set(x1, 0, z);
      group.add(cap);
    }
  }

  const span = (lanes - 1) * spacing + 1.1;
  const volume = new BoxGeometry(length, 0.9, span);
  const pick = new Mesh(volume, glass(COLORS.soft, 0.1));
  pick.position.set(cx, 0, 0);
  const { lines, style } = outline(volume, COLORS.primary, 0.35);
  lines.position.set(cx, 0, 0);
  group.add(pick, lines);

  return { group, zs, tubes, pick, style };
}

/* ----------------------------------------------------------------- validator */

export interface Gate {
  group: Group;
  pick: Mesh;
  style: EdgeStyle;
  update: (t: number, q: number) => void;
}

export function buildGate(): Gate {
  const { x, depth, radius } = LAYOUT.validator;
  const group = new Group();
  group.position.set(x, 0, 0);

  const prism = new CylinderGeometry(radius, radius, depth, 6, 1, false);
  prism.rotateZ(Math.PI / 2); // l'axe du prisme devient celui du flux
  const pick = new Mesh(prism, glass(COLORS.soft, 0.2));
  const outer = outline(prism, COLORS.primary, 0.95);

  const innerPrism = new CylinderGeometry(radius * 0.62, radius * 0.62, depth * 0.55, 6, 1, false);
  innerPrism.rotateZ(Math.PI / 2);
  const inner = outline(innerPrism, COLORS.cyan, 0.75);

  const sheetGeometry = new CylinderGeometry(radius * 0.97, radius * 0.97, 0.03, 6, 1, false);
  sheetGeometry.rotateZ(Math.PI / 2);
  const sheetMaterial = glass(COLORS.cyan, 0.16);
  const sheet = new Mesh(sheetGeometry, sheetMaterial);

  group.add(pick, outer.lines, inner.lines, sheet);

  const ok = new Color(COLORS.cyan);
  const hot = new Color(COLORS.danger);

  return {
    group,
    pick,
    style: outer.style,
    update(t, q) {
      // la nappe de validation balaie la porte ; elle rougit sous pression
      sheet.position.x = Math.sin(t * 1.6) * depth * 0.42;
      sheetMaterial.opacity = 0.12 + 0.12 * Math.abs(Math.sin(t * 1.6));
      sheetMaterial.color.copy(ok).lerp(hot, q * 0.8);
    },
  };
}

/* ----------------------------------------------------------------- detector */

export interface Detector {
  group: Group;
  pick: Mesh;
  style: EdgeStyle;
  update: (t: number, dt: number, spin: number, q: number) => void;
  flash: (ruleIndex: number) => void;
}

export function buildDetector(): Detector {
  const { x, width, height, depth } = LAYOUT.detector;
  const group = new Group();
  group.position.set(x, 0, 0);

  const box = new BoxGeometry(width, height, depth);
  const pick = new Mesh(box, glass(COLORS.soft, 0.2));
  const outer = outline(box, COLORS.primary, 0.95);

  const halo = new Mesh(new SphereGeometry(1.35, 24, 16), glass(COLORS.cyan, 0.08));

  const coreMaterial = new MeshBasicMaterial({
    color: COLORS.primaryDeep,
    wireframe: true,
    transparent: true,
    opacity: 0.9,
  });
  const core = new Mesh(new IcosahedronGeometry(0.85, 1), coreMaterial);
  const inner = new Mesh(new OctahedronGeometry(0.42, 0), new MeshBasicMaterial({ color: COLORS.cyan }));

  const orbGeometry = new SphereGeometry(0.17, 16, 12);
  const orbs = RULE_ORDER.map((rule) => new Mesh(orbGeometry, new MeshBasicMaterial({ color: RULE_HEX[rule] })));
  const pulse: number[] = orbs.map(() => 0);

  group.add(pick, outer.lines, halo, core, inner, ...orbs);

  const calm = new Color(COLORS.primaryDeep);
  const hot = new Color(COLORS.danger);

  return {
    group,
    pick,
    style: outer.style,
    update(t, dt, spin, q) {
      core.rotation.y += dt * spin;
      core.rotation.x += dt * spin * 0.6;
      inner.rotation.y -= dt * spin * 1.4;
      inner.rotation.z += dt * spin;
      coreMaterial.color.copy(calm).lerp(hot, q * 0.8);

      orbs.forEach((orb, i) => {
        const a = t * 0.9 + (i * Math.PI * 2) / orbs.length;
        orb.position.set(Math.cos(a) * 1.15, Math.sin(a) * 1.45, Math.sin(a * 2) * 0.6);
        orb.scale.setScalar(1 + pulse[i] * 1.8);
        pulse[i] = Math.max(0, pulse[i] - dt * 1.8);
      });
    },
    flash(ruleIndex) {
      if (ruleIndex >= 0 && ruleIndex < pulse.length) pulse[ruleIndex] = 1;
    },
  };
}

/* ----------------------------------------------------------------- DLQ */

export interface Dlq {
  group: Group;
  pick: Mesh;
  style: EdgeStyle;
}

export function buildDlq(): Dlq {
  const { x, yTop, yBottom } = LAYOUT.dlq;
  const group = new Group();
  group.position.set(x, 0, 0);

  const pipe = new Mesh(new CylinderGeometry(0.14, 0.14, yTop - yBottom, 12, 1, true), glass(COLORS.warn, 0.45));
  pipe.position.y = (yTop + yBottom) / 2;

  const binGeometry = new BoxGeometry(1.7, 0.9, 1.7);
  const pick = new Mesh(binGeometry, glass(COLORS.warnSoft, 0.28));
  pick.position.y = yBottom - 0.45;
  const outer = outline(binGeometry, COLORS.warn, 0.9);
  outer.lines.position.y = yBottom - 0.45;

  group.add(pipe, pick, outer.lines);
  return { group, pick, style: outer.style };
}

/* ----------------------------------------------------------------- sol */

export function buildFloor(): GridHelper {
  const grid = new GridHelper(40, 40, COLORS.grid, COLORS.gridFine);
  grid.position.y = LAYOUT.floorY;
  const materials = Array.isArray(grid.material) ? grid.material : [grid.material];
  for (const material of materials) {
    material.transparent = true;
    material.opacity = 0.55;
    material.depthWrite = false;
  }
  return grid;
}