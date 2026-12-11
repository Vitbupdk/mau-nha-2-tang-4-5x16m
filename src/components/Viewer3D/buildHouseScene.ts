import * as THREE from 'three';
import {
  DOOR_OPENINGS,
  ELEVATIONS,
  SHARED_GEOMETRY,
  SKYLIGHT,
  SLAB_CUTOUTS,
  STAIRS,
  WALL_SEGMENTS,
  WINDOW_OPENINGS,
  type DoorOpeningSpec,
  type FloorFinishKind,
  type FloorId,
  type StairFlightSpec,
  type WallSegmentSpec,
  type WindowOpeningSpec,
} from '../../data/houseSpec';
import { buildFurniture } from './buildFurniture';

export interface HouseSceneParts {
  rootGroup: THREE.Group;
  floor1Group: THREE.Group;
  floor2Group: THREE.Group;
  floor3Group: THREE.Group;
  roofGroup: THREE.Group;
  neighborsGroup: THREE.Group;
  furnitureGroup: THREE.Group;
  furnitureByFloor: Record<FloorId, THREE.Group>;
  windGroup: THREE.Group;
  updateWind: (elapsedSec: number) => void;
  updateTheme: (theme: 'light' | 'dark') => void;
  dispose: () => void;
}

interface WindFollower {
  mesh: THREE.Object3D;
  curve: THREE.CatmullRomCurve3;
  offset: number;
  speed: number;
}

interface Rect2D {
  x0: number;
  x1: number;
  z0: number;
  z1: number;
}

interface WallOpeningSpan {
  oStart: number;
  oEnd: number;
  openY0: number;
  openY1: number;
  door?: DoorOpeningSpec;
  win?: WindowOpeningSpec;
}

interface SceneMaterials {
  exteriorStucco: THREE.MeshStandardMaterial;
  interiorWall: THREE.MeshStandardMaterial;
  warmTrim: THREE.MeshStandardMaterial;
  slabConcrete: THREE.MeshStandardMaterial;
  sidewalk: THREE.MeshStandardMaterial;
  porchTile: THREE.MeshStandardMaterial;
  marbleFloor: THREE.MeshStandardMaterial;
  woodFloor: THREE.MeshStandardMaterial;
  terraceTile: THREE.MeshStandardMaterial;
  wetTile: THREE.MeshStandardMaterial;
  courtyardGround: THREE.MeshStandardMaterial;
  oakTread: THREE.MeshStandardMaterial;
  stairSteel: THREE.MeshStandardMaterial;
  aluDark: THREE.MeshStandardMaterial;
  sunLouver: THREE.MeshStandardMaterial;
  breezeblock: THREE.MeshStandardMaterial;
  glassClear: THREE.MeshStandardMaterial;
  glassRailing: THREE.MeshStandardMaterial;
  polycarbonate: THREE.MeshStandardMaterial;
  neighbor: THREE.MeshStandardMaterial;
  street: THREE.MeshStandardMaterial;
  groundBase: THREE.MeshStandardMaterial;
}

function makeMat(
  hex: string,
  opts?: {
    roughness?: number;
    metalness?: number;
    transparent?: boolean;
    opacity?: number;
    depthWrite?: boolean;
    emissive?: string;
    emissiveIntensity?: number;
    doubleSide?: boolean;
  },
): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color: new THREE.Color(hex),
    roughness: opts?.roughness ?? 0.72,
    metalness: opts?.metalness ?? 0.05,
    transparent: opts?.transparent ?? false,
    opacity: opts?.opacity ?? 1,
    depthWrite: opts?.depthWrite ?? true,
    emissive: opts?.emissive ? new THREE.Color(opts.emissive) : new THREE.Color(0x000000),
    emissiveIntensity: opts?.emissiveIntensity ?? 0,
    side: opts?.doubleSide === false ? THREE.FrontSide : THREE.DoubleSide,
  });
}

function addBox(
  parent: THREE.Object3D,
  w: number,
  h: number,
  d: number,
  x: number,
  y: number,
  z: number,
  mat: THREE.Material,
  castShadow = true,
  receiveShadow = true,
): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = castShadow;
  mesh.receiveShadow = receiveShadow;
  parent.add(mesh);
  return mesh;
}

function addBounds(
  parent: THREE.Object3D,
  x0: number,
  x1: number,
  y0: number,
  y1: number,
  z0: number,
  z1: number,
  mat: THREE.Material,
  castShadow = true,
  receiveShadow = true,
): THREE.Mesh {
  const w = Math.max(0.004, x1 - x0);
  const h = Math.max(0.004, y1 - y0);
  const d = Math.max(0.004, z1 - z0);
  return addBox(
    parent,
    w,
    h,
    d,
    (x0 + x1) / 2,
    (y0 + y1) / 2,
    (z0 + z1) / 2,
    mat,
    castShadow,
    receiveShadow,
  );
}

function subtractRects(base: Rect2D, cutouts: readonly Rect2D[]): Rect2D[] {
  let rects: Rect2D[] = [base];
  for (const cut of cutouts) {
    const next: Rect2D[] = [];
    for (const r of rects) {
      const ix0 = Math.max(r.x0, cut.x0);
      const ix1 = Math.min(r.x1, cut.x1);
      const iz0 = Math.max(r.z0, cut.z0);
      const iz1 = Math.min(r.z1, cut.z1);

      if (ix0 >= ix1 - 0.004 || iz0 >= iz1 - 0.004) {
        next.push(r);
        continue;
      }

      if (ix0 > r.x0 + 0.004) next.push({ x0: r.x0, x1: ix0, z0: r.z0, z1: r.z1 });
      if (r.x1 > ix1 + 0.004) next.push({ x0: ix1, x1: r.x1, z0: r.z0, z1: r.z1 });
      if (iz0 > r.z0 + 0.004) next.push({ x0: ix0, x1: ix1, z0: r.z0, z1: iz0 });
      if (r.z1 > iz1 + 0.004) next.push({ x0: ix0, x1: ix1, z0: iz1, z1: r.z1 });
    }
    rects = next;
  }
  return rects;
}

function emitWallBox(
  parent: THREE.Object3D,
  isXWall: boolean,
  u0: number,
  u1: number,
  t0: number,
  t1: number,
  y0: number,
  y1: number,
  mat: THREE.Material,
  castShadow = true,
  receiveShadow = true,
): THREE.Mesh {
  if (isXWall) {
    return addBounds(parent, u0, u1, y0, y1, t0, t1, mat, castShadow, receiveShadow);
  }
  return addBounds(parent, t0, t1, y0, y1, u0, u1, mat, castShadow, receiveShadow);
}

function buildDoorAssembly(
  parent: THREE.Object3D,
  isXWall: boolean,
  t0: number,
  t1: number,
  yBase: number,
  door: DoorOpeningSpec,
  mats: SceneMaterials,
): void {
  const u0 = isXWall ? door.x : door.z;
  const u1 = u0 + door.widthM;
  const y0 = yBase;
  const y1 = yBase + door.heightM;
  const tMid = (t0 + t1) / 2;
  const fThick = 0.04;

  if (door.kind === 'sliding') {
    const frameMat = mats.aluDark;
    emitWallBox(parent, isXWall, u0, u0 + fThick, tMid - 0.032, tMid + 0.032, y0, y1, frameMat);
    emitWallBox(parent, isXWall, u1 - fThick, u1, tMid - 0.032, tMid + 0.032, y0, y1, frameMat);
    emitWallBox(parent, isXWall, u0, u1, tMid - 0.032, tMid + 0.032, y1 - fThick, y1, frameMat);
    emitWallBox(parent, isXWall, u0, u1, tMid - 0.032, tMid + 0.032, y0, y0 + 0.02, frameMat);

    const panels = Math.max(1, door.panels ?? 2);
    const innerSpan = Math.max(0.2, door.widthM - fThick * 2);
    const panelW = innerSpan / panels;
    for (let i = 0; i < panels; i++) {
      const pu0 = u0 + fThick + i * panelW;
      const pu1 = pu0 + panelW;
      const trackOffset = panels === 1 ? 0 : i % 2 === 0 ? -0.012 : 0.012;
      const ptMid = tMid + trackOffset;
      emitWallBox(
        parent,
        isXWall,
        pu0 + 0.02,
        pu1 - 0.02,
        ptMid - 0.006,
        ptMid + 0.006,
        y0 + 0.03,
        y1 - fThick - 0.02,
        mats.glassClear,
        false,
        false,
      );
      emitWallBox(parent, isXWall, pu0, pu0 + 0.025, ptMid - 0.012, ptMid + 0.012, y0 + 0.02, y1 - fThick, frameMat);
      emitWallBox(parent, isXWall, pu1 - 0.025, pu1, ptMid - 0.012, ptMid + 0.012, y0 + 0.02, y1 - fThick, frameMat);
      emitWallBox(parent, isXWall, pu0, pu1, ptMid - 0.012, ptMid + 0.012, y0 + 0.02, y0 + 0.05, frameMat);
      emitWallBox(parent, isXWall, pu0, pu1, ptMid - 0.012, ptMid + 0.012, y1 - fThick - 0.03, y1 - fThick, frameMat);
    }
    return;
  }

  const frameMat = mats.warmTrim;
  emitWallBox(parent, isXWall, u0, u0 + fThick, tMid - 0.045, tMid + 0.045, y0, y1, frameMat);
  emitWallBox(parent, isXWall, u1 - fThick, u1, tMid - 0.045, tMid + 0.045, y0, y1, frameMat);
  emitWallBox(parent, isXWall, u0, u1, tMid - 0.045, tMid + 0.045, y1 - fThick, y1, frameMat);

  if (
    door.hingeX !== undefined &&
    door.hingeZ !== undefined &&
    door.closedDirDeg !== undefined &&
    door.openDirDeg !== undefined
  ) {
    const deltaDeg = ((door.openDirDeg - door.closedDirDeg + 540) % 360) - 180;
    const leafDeg = door.closedDirDeg + deltaDeg * 0.28;
    const leafRad = (leafDeg * Math.PI) / 180;
    const leafLen = Math.max(0.45, door.widthM - fThick * 2);
    const leafH = door.heightM - fThick;

    const pivot = new THREE.Group();
    pivot.position.set(door.hingeX, y0, door.hingeZ);
    pivot.rotation.y = -leafRad;

    addBox(pivot, leafLen, leafH, 0.04, leafLen / 2, leafH / 2, 0, frameMat);
    addBox(pivot, 0.11, 0.025, 0.08, leafLen - 0.09, 1.0, 0, mats.aluDark, false, false);
    parent.add(pivot);
  }
}

function buildWindowAssembly(
  parent: THREE.Object3D,
  isXWall: boolean,
  t0: number,
  t1: number,
  yBase: number,
  win: WindowOpeningSpec,
  mats: SceneMaterials,
): void {
  const u0 = isXWall ? win.x : win.z;
  const u1 = u0 + win.widthM;
  const y0 = yBase + win.sillY;
  const y1 = yBase + win.headY;
  const tMid = (t0 + t1) / 2;
  const winH = Math.max(0.15, y1 - y0);

  if (win.kind === 'breezeblock') {
    emitWallBox(parent, isXWall, u0, u0 + 0.03, t0, t1, y0, y1, mats.breezeblock);
    emitWallBox(parent, isXWall, u1 - 0.03, u1, t0, t1, y0, y1, mats.breezeblock);
    emitWallBox(parent, isXWall, u0, u1, t0, t1, y0, y0 + 0.03, mats.breezeblock);
    emitWallBox(parent, isXWall, u0, u1, t0, t1, y1 - 0.03, y1, mats.breezeblock);

    const spanU = Math.max(0.2, win.widthM - 0.06);
    const spanY = Math.max(0.15, winH - 0.06);
    const cols = Math.max(2, Math.round(spanU / 0.21));
    const rows = Math.max(2, Math.round(spanY / 0.21));
    const cellU = spanU / cols;
    const cellY = spanY / rows;
    const rib = 0.026;

    for (let c = 0; c <= cols; c++) {
      const cu = u0 + 0.03 + c * cellU;
      emitWallBox(parent, isXWall, cu - rib / 2, cu + rib / 2, t0 + 0.005, t1 - 0.005, y0 + 0.03, y1 - 0.03, mats.breezeblock);
    }
    for (let r = 0; r <= rows; r++) {
      const cy = y0 + 0.03 + r * cellY;
      emitWallBox(parent, isXWall, u0 + 0.03, u1 - 0.03, t0 + 0.005, t1 - 0.005, cy - rib / 2, cy + rib / 2, mats.breezeblock);
    }
    return;
  }

  const fThick = 0.04;
  const frameMat = mats.aluDark;
  emitWallBox(parent, isXWall, u0, u0 + fThick, tMid - 0.032, tMid + 0.032, y0, y1, frameMat);
  emitWallBox(parent, isXWall, u1 - fThick, u1, tMid - 0.032, tMid + 0.032, y0, y1, frameMat);
  emitWallBox(parent, isXWall, u0, u1, tMid - 0.032, tMid + 0.032, y0, y0 + fThick, frameMat);
  emitWallBox(parent, isXWall, u0, u1, tMid - 0.032, tMid + 0.032, y1 - fThick, y1, frameMat);

  if (win.kind === 'louver') {
    const bladePitch = 0.11;
    const count = Math.max(3, Math.floor((winH - fThick * 2) / bladePitch));
    const span = win.widthM - fThick * 2;
    const numBays = span > 1.3 ? 2 : 1;
    if (numBays === 2) {
      const uMid = (u0 + u1) / 2;
      emitWallBox(parent, isXWall, uMid - 0.02, uMid + 0.02, tMid - 0.03, tMid + 0.03, y0 + fThick, y1 - fThick, frameMat);
    }
    for (let i = 0; i < count; i++) {
      const by = y0 + fThick + (i + 0.5) * ((winH - fThick * 2) / count);
      const bladeW = isXWall ? span - 0.02 : 0.12;
      const bladeD = isXWall ? 0.12 : span - 0.02;
      const bx = isXWall ? (u0 + u1) / 2 : tMid;
      const bz = isXWall ? tMid : (u0 + u1) / 2;
      const blade = new THREE.Mesh(new THREE.BoxGeometry(bladeW, 0.018, bladeD), frameMat);
      blade.position.set(bx, by, bz);
      if (isXWall) blade.rotation.x = 0.45;
      else blade.rotation.z = -0.45;
      blade.castShadow = true;
      blade.receiveShadow = true;
      parent.add(blade);
    }
    return;
  }

  emitWallBox(
    parent,
    isXWall,
    u0 + fThick,
    u1 - fThick,
    tMid - 0.007,
    tMid + 0.007,
    y0 + fThick,
    y1 - fThick,
    mats.glassClear,
    false,
    false,
  );
  if (win.widthM >= 1.1) {
    const uMid = (u0 + u1) / 2;
    emitWallBox(parent, isXWall, uMid - 0.018, uMid + 0.018, tMid - 0.02, tMid + 0.02, y0 + fThick, y1 - fThick, frameMat);
  }
}

/**
 * Generic 2D -> 3D wall & opening extruder driven 100% by WALL_SEGMENTS,
 * DOOR_OPENINGS, and WINDOW_OPENINGS (handles stacked vertical openings cleanly).
 */
function buildWallFromSpec(
  parent: THREE.Object3D,
  wall: WallSegmentSpec,
  doors: readonly DoorOpeningSpec[],
  windows: readonly WindowOpeningSpec[],
  mats: SceneMaterials,
): void {
  const wx0 = wall.x;
  const wx1 = wall.x + wall.w;
  const wz0 = wall.z;
  const wz1 = wall.z + wall.d;

  const effW = wx1 - wx0;
  const effD = wz1 - wz0;
  if (effW <= 0.004 || effD <= 0.004) return;

  const isXWall = effW >= effD;
  const yBase = wall.yBase;
  const yTop = yBase + wall.heightM;

  if (wall.kind === 'parapet') {
    const u0 = isXWall ? wx0 : wz0;
    const u1 = isXWall ? wx1 : wz1;
    const t0 = isXWall ? wz0 : wx0;
    const t1 = isXWall ? wz1 : wx1;
    const tMid = (t0 + t1) / 2;

    const isOpenGuardrail = wall.id.includes('rail');
    const curbH = isOpenGuardrail ? 0.1 : Math.min(0.38, wall.heightM * 0.4);
    const curbMat = isOpenGuardrail ? mats.aluDark : mats.exteriorStucco;

    emitWallBox(parent, isXWall, u0, u1, t0, t1, yBase, yBase + curbH, curbMat);
    if (wall.heightM > curbH + 0.08) {
      emitWallBox(
        parent,
        isXWall,
        u0,
        u1,
        tMid - 0.01,
        tMid + 0.01,
        yBase + curbH,
        yTop - 0.04,
        mats.glassRailing,
        false,
        false,
      );
    }
    emitWallBox(parent, isXWall, u0, u1, tMid - 0.025, tMid + 0.025, yTop - 0.04, yTop, mats.aluDark);
    return;
  }

  const wallMat = wall.kind === 'exterior' ? mats.exteriorStucco : mats.interiorWall;
  const uStart = isXWall ? wx0 : wz0;
  const uEnd = isXWall ? wx1 : wz1;
  const tStart = isXWall ? wz0 : wx0;
  const tEnd = isXWall ? wz1 : wx1;

  const spans: WallOpeningSpan[] = [];
  for (const d of doors) {
    if (d.wallId !== wall.id) continue;
    const raw0 = isXWall ? d.x : d.z;
    const oStart = Math.max(uStart, raw0);
    const oEnd = Math.min(uEnd, raw0 + d.widthM);
    if (oEnd <= oStart + 0.01) continue;
    spans.push({
      oStart,
      oEnd,
      openY0: 0,
      openY1: Math.min(wall.heightM, d.heightM),
      door: d,
    });
  }
  for (const w of windows) {
    if (w.wallId !== wall.id) continue;
    const raw0 = isXWall ? w.x : w.z;
    const oStart = Math.max(uStart, raw0);
    const oEnd = Math.min(uEnd, raw0 + w.widthM);
    if (oEnd <= oStart + 0.01) continue;
    spans.push({
      oStart,
      oEnd,
      openY0: Math.max(0, w.sillY),
      openY1: Math.min(wall.heightM, w.headY),
      win: w,
    });
  }

  if (spans.length === 0) {
    emitWallBox(parent, isXWall, uStart, uEnd, tStart, tEnd, yBase, yTop, wallMat);
    return;
  }

  // Partition U axis into disjoint breakpoints so stacked vertical openings (door + clerestory) never overlap
  const uPoints = new Set<number>([uStart, uEnd]);
  for (const sp of spans) {
    uPoints.add(sp.oStart);
    uPoints.add(sp.oEnd);
  }
  const sortedU = Array.from(uPoints).sort((a, b) => a - b);

  for (let i = 0; i < sortedU.length - 1; i++) {
    const seg0 = sortedU[i];
    const seg1 = sortedU[i + 1];
    if (seg1 - seg0 <= 0.005) continue;

    const mid = (seg0 + seg1) / 2;
    const active = spans
      .filter((sp) => sp.oStart <= mid && sp.oEnd >= mid)
      .sort((a, b) => a.openY0 - b.openY0);

    let yCursor = 0;
    for (const sp of active) {
      if (sp.openY0 > yCursor + 0.005) {
        emitWallBox(parent, isXWall, seg0, seg1, tStart, tEnd, yBase + yCursor, yBase + sp.openY0, wallMat);
      }
      yCursor = Math.max(yCursor, sp.openY1);
    }
    if (wall.heightM > yCursor + 0.005) {
      emitWallBox(parent, isXWall, seg0, seg1, tStart, tEnd, yBase + yCursor, yTop, wallMat);
    }
  }

  for (const sp of spans) {
    if (sp.door) {
      buildDoorAssembly(parent, isXWall, tStart, tEnd, yBase, sp.door, mats);
    } else if (sp.win) {
      buildWindowAssembly(parent, isXWall, tStart, tEnd, yBase, sp.win, mats);
    }
  }
}

/**
 * Builds V3 Open-Riser U-Stair (0 winders):
 * - Flight 1 (West): rises NORTH from flightZStart (5.90) -> flightZEnd (7.90)
 * - North Mid-Landing: midLandingZStart (7.90) .. midLandingZEnd (8.80), West 9h + center step + East 10h
 * - Flight 2 (East): rises SOUTH from flightZEnd (7.90) -> flightZStart (5.90) onto South Top Landing (5.00..5.90)
 */
function buildStairFlight(
  parent: THREE.Object3D,
  spec: StairFlightSpec,
  baseY: number,
  treadMat: THREE.Material,
  steelStringerMat: THREE.Material,
  glassMat: THREE.Material,
  handrailMat: THREE.Material,
): void {
  const {
    riserHeightM,
    treadDepthM,
    treadsPerFlight,
    xStart,
    xEnd,
    westFlightWidthM,
    railingGapM,
    eastFlightWidthM,
    midLandingZStart,
    midLandingZEnd,
    flightZStart,
    flightZEnd,
    hasMidStep,
  } = spec;

  const westX0 = xStart;
  const westX1 = xStart + westFlightWidthM;
  const gapMidX = westX1 + railingGapM / 2;
  const eastX0 = westX1 + railingGapM;
  const eastX1 = Math.min(xEnd, eastX0 + eastFlightWidthM);

  const treadThick = 0.04;
  const westLandingTopY = baseY + (treadsPerFlight + 1) * riserHeightM;
  const eastLandingTopY = baseY + (treadsPerFlight + (hasMidStep ? 2 : 1)) * riserHeightM;

  const addSlopedStringer = (xCenter: number, zA: number, yA: number, zB: number, yB: number) => {
    const dz = zB - zA;
    const dy = yB - yA;
    const len = Math.hypot(dz, dy);
    const angle = Math.atan2(dy, dz);
    const beam = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.1, len), steelStringerMat);
    beam.position.set(xCenter, (yA + yB) / 2, (zA + zB) / 2);
    beam.rotation.x = -angle;
    beam.castShadow = true;
    beam.receiveShadow = true;
    parent.add(beam);
  };

  // Flight 1 (West): rises SOUTH (flightZStart = 5.90) -> NORTH (flightZEnd = 7.90)
  for (let i = 0; i < treadsPerFlight; i++) {
    const stepTopY = baseY + (i + 1) * riserHeightM;
    const stepZ0 = flightZStart + i * treadDepthM;
    const stepZ1 = stepZ0 + treadDepthM;
    addBounds(
      parent,
      westX0 + 0.015,
      westX1 - 0.015,
      stepTopY - treadThick,
      stepTopY,
      stepZ0 - 0.01,
      stepZ1 + 0.01,
      treadMat,
    );
    if (!spec.openRiser) {
      addBounds(
        parent,
        westX0 + 0.015,
        westX1 - 0.015,
        stepTopY - riserHeightM,
        stepTopY - treadThick,
        stepZ0,
        stepZ0 + treadDepthM * 0.85,
        steelStringerMat,
      );
    }
  }
  addSlopedStringer(westX0 + 0.18, flightZStart + 0.1, baseY + riserHeightM - 0.075, flightZEnd - 0.1, westLandingTopY - 0.075);
  addSlopedStringer(westX1 - 0.18, flightZStart + 0.1, baseY + riserHeightM - 0.075, flightZEnd - 0.1, westLandingTopY - 0.075);

  // North Mid-Landing (Z = 7.90..8.80)
  addBounds(parent, westX0, westX1, westLandingTopY - 0.09, westLandingTopY - treadThick, midLandingZStart, midLandingZStart + 0.05, steelStringerMat);
  addBounds(parent, westX0, westX1, westLandingTopY - 0.09, westLandingTopY - treadThick, midLandingZEnd - 0.05, midLandingZEnd, steelStringerMat);
  addBounds(parent, westX0, westX0 + 0.05, westLandingTopY - 0.09, westLandingTopY - treadThick, midLandingZStart, midLandingZEnd, steelStringerMat);
  addBounds(parent, westX0, westX1, westLandingTopY - treadThick, westLandingTopY, midLandingZStart, midLandingZEnd, treadMat);

  if (hasMidStep) {
    addBounds(parent, westX1, eastX0, westLandingTopY - 0.09, eastLandingTopY - treadThick, midLandingZStart, midLandingZEnd, steelStringerMat);
    addBounds(parent, westX1, eastX0, eastLandingTopY - treadThick, eastLandingTopY, midLandingZStart, midLandingZEnd, treadMat);
  }

  addBounds(parent, eastX0, eastX1, eastLandingTopY - 0.09, eastLandingTopY - treadThick, midLandingZStart, midLandingZStart + 0.05, steelStringerMat);
  addBounds(parent, eastX0, eastX1, eastLandingTopY - 0.09, eastLandingTopY - treadThick, midLandingZEnd - 0.05, midLandingZEnd, steelStringerMat);
  addBounds(parent, eastX1 - 0.05, eastX1, eastLandingTopY - 0.09, eastLandingTopY - treadThick, midLandingZStart, midLandingZEnd, steelStringerMat);
  addBounds(parent, eastX0, eastX1, eastLandingTopY - treadThick, eastLandingTopY, midLandingZStart, midLandingZEnd, treadMat);

  // Flight 2 (East): rises NORTH (flightZEnd = 7.90) -> SOUTH (flightZStart = 5.90) onto South Top Landing
  const flight2StartStep = treadsPerFlight + (hasMidStep ? 3 : 2);
  for (let i = 0; i < treadsPerFlight; i++) {
    const stepIndex = flight2StartStep + i;
    const stepTopY = baseY + stepIndex * riserHeightM;
    const stepZ1 = flightZEnd - i * treadDepthM;
    const stepZ0 = stepZ1 - treadDepthM;
    addBounds(
      parent,
      eastX0 + 0.015,
      eastX1 - 0.015,
      stepTopY - treadThick,
      stepTopY,
      stepZ0 - 0.01,
      stepZ1 + 0.01,
      treadMat,
    );
    if (!spec.openRiser) {
      addBounds(
        parent,
        eastX0 + 0.015,
        eastX1 - 0.015,
        stepTopY - riserHeightM,
        stepTopY - treadThick,
        stepZ0 + treadDepthM * 0.15,
        stepZ1,
        steelStringerMat,
      );
    }
  }
  addSlopedStringer(
    eastX0 + 0.18,
    flightZEnd - 0.1,
    eastLandingTopY + riserHeightM - 0.075,
    flightZStart + 0.05,
    baseY + spec.risers * riserHeightM - 0.075,
  );
  addSlopedStringer(
    eastX1 - 0.18,
    flightZEnd - 0.1,
    eastLandingTopY + riserHeightM - 0.075,
    flightZStart + 0.05,
    baseY + spec.risers * riserHeightM - 0.075,
  );

  const railH = 0.9;
  const glassThick = spec.railingGlassThicknessMm / 1000;
  const addSlopedRailing = (xCenter: number, zA: number, yA: number, zB: number, yB: number) => {
    const dz = zB - zA;
    const dy = yB - yA;
    const len = Math.hypot(dz, dy);
    const angle = Math.atan2(dy, dz);
    const midZ = (zA + zB) / 2;
    const midY = (yA + yB) / 2;

    const glass = new THREE.Mesh(new THREE.BoxGeometry(glassThick, railH, len), glassMat);
    glass.position.set(xCenter, midY + railH / 2, midZ);
    glass.rotation.x = -angle;
    glass.castShadow = false;
    glass.receiveShadow = false;
    parent.add(glass);

    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.04, len + 0.04), handrailMat);
    rail.position.set(xCenter, midY + railH + 0.02, midZ);
    rail.rotation.x = -angle;
    rail.castShadow = true;
    parent.add(rail);
  };

  addSlopedRailing(gapMidX, flightZStart, baseY + riserHeightM, flightZEnd, westLandingTopY);
  addSlopedRailing(
    eastX0 - 0.012,
    flightZEnd,
    eastLandingTopY + riserHeightM,
    flightZStart,
    baseY + spec.risers * riserHeightM,
  );
  addSlopedRailing(
    eastX1 - 0.01,
    flightZEnd,
    eastLandingTopY + riserHeightM,
    flightZStart,
    baseY + spec.risers * riserHeightM,
  );
}

/**
 * Minimalist Modern Rectangular Balcony Frame + Steel Box Louvers driven by SHARED_GEOMETRY.facade.
 */
function buildMinimalistFacade(
  floor2Group: THREE.Group,
  yT2: number,
  hT2: number,
  mats: SceneMaterials,
): void {
  const { louvers } = SHARED_GEOMETRY.facade;
  const topY = yT2 + hT2;

  // Clean rectangular framing piers & eyebrow beam (no costly arch)
  addBounds(floor2Group, 0.0, 0.2, yT2, topY, 0.0, 0.22, mats.exteriorStucco);
  addBounds(floor2Group, 4.3, 4.5, yT2, topY, 0.0, 0.22, mats.exteriorStucco);
  addBounds(floor2Group, 0.0, 4.5, topY - 0.24, topY, 0.0, 0.24, mats.exteriorStucco);
  addBounds(floor2Group, 0.2, 4.3, topY - 0.25, topY - 0.23, 0.02, 0.22, mats.aluDark);

  // Minimalist SW Steel-Box Vertical Sun Louvers
  for (let i = 0; i < louvers.count; i++) {
    const lx = louvers.xStart + i * louvers.stepX;
    addBounds(
      floor2Group,
      lx,
      lx + louvers.widthM,
      louvers.yStart,
      louvers.yStart + louvers.heightM,
      louvers.z,
      louvers.z + louvers.depthM,
      mats.sunLouver,
    );
  }
}

export function buildHouseScene(): HouseSceneParts {
  const rootGroup = new THREE.Group();
  rootGroup.name = 'houseRoot';

  const floor1Group = new THREE.Group();
  floor1Group.name = 'floor1Group';

  const floor2Group = new THREE.Group();
  floor2Group.name = 'floor2Group';

  const floor3Group = new THREE.Group();
  floor3Group.name = 'floor3Group';

  const roofGroup = new THREE.Group();
  roofGroup.name = 'roofGroup';

  const neighborsGroup = new THREE.Group();
  neighborsGroup.name = 'neighborsGroup';

  const windGroup = new THREE.Group();
  windGroup.name = 'windGroup';

  const furnitureResult = buildFurniture();
  const furnitureGroup = furnitureResult.root;

  rootGroup.add(
    floor1Group,
    floor2Group,
    floor3Group,
    roofGroup,
    neighborsGroup,
    furnitureGroup,
    windGroup,
  );

  const mats: SceneMaterials = {
    exteriorStucco: makeMat('#f1ece1', { roughness: 0.78 }),
    interiorWall: makeMat('#ece5d8', { roughness: 0.76 }),
    warmTrim: makeMat('#dfd5c3', { roughness: 0.65 }),
    slabConcrete: makeMat('#9ca3af', { roughness: 0.88 }),
    sidewalk: makeMat('#94a3b8', { roughness: 0.9 }),
    porchTile: makeMat('#8d99a6', { roughness: 0.82 }),
    marbleFloor: makeMat('#b8bec5', { roughness: 0.35, metalness: 0.05 }),
    woodFloor: makeMat('#c7c2b8', { roughness: 0.58 }),
    terraceTile: makeMat('#a8a29e', { roughness: 0.75 }),
    wetTile: makeMat('#94a3b8', { roughness: 0.45 }),
    courtyardGround: makeMat('#7f8a7d', { roughness: 0.92 }),
    oakTread: makeMat('#b48a60', { roughness: 0.52 }),
    stairSteel: makeMat('#27303f', { roughness: 0.42, metalness: 0.65 }),
    aluDark: makeMat('#27303f', { roughness: 0.38, metalness: 0.65 }),
    sunLouver: makeMat('#334155', { roughness: 0.45, metalness: 0.6 }),
    breezeblock: makeMat('#e5dec9', { roughness: 0.78 }),
    glassClear: makeMat('#bae6fd', {
      roughness: 0.08,
      metalness: 0.15,
      transparent: true,
      opacity: 0.3,
      depthWrite: false,
    }),
    glassRailing: makeMat('#cbd5e1', {
      roughness: 0.1,
      metalness: 0.15,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
    }),
    polycarbonate: makeMat('#bae6fd', {
      roughness: 0.22,
      metalness: 0.06,
      transparent: true,
      opacity: 0.32,
      depthWrite: false,
    }),
    neighbor: makeMat('#cbd5e1', {
      roughness: 0.85,
      metalness: 0.05,
      transparent: true,
      opacity: 0.26,
      depthWrite: false,
    }),
    street: makeMat('#64748b', { roughness: 0.95 }),
    groundBase: makeMat('#d6d3cd', { roughness: 0.95 }),
  };

  const finishMatMap: Record<FloorFinishKind, THREE.Material> = {
    porchTile: mats.porchTile,
    marbleFloor: mats.marbleFloor,
    woodFloor: mats.woodFloor,
    wetTile: mats.wetTile,
    terraceTile: mats.terraceTile,
    courtyardGround: mats.courtyardGround,
  };

  const floorGroupMap: Record<FloorId, THREE.Group> = {
    T1: floor1Group,
    T2: floor2Group,
    T3: floor3Group,
  };

  const slabThick = SHARED_GEOMETRY.slabThicknessM;
  const roofThick = SHARED_GEOMETRY.roofThicknessM;

  // ============================================================================
  // 1. FLOOR 1 GROUP (Y = 0.00)
  // ============================================================================
  const yT1 = ELEVATIONS.t1.y;
  addBounds(floor1Group, 0.0, 4.5, ELEVATIONS.sidewalk.y, -0.05, -2.2, 0.0, mats.sidewalk);
  addBounds(floor1Group, 0.2, 4.3, -0.1, 0.0, -0.35, 0.0, mats.porchTile);
  addBounds(floor1Group, 0.02, 4.48, -0.2, -0.02, 0.02, 15.98, mats.slabConcrete);

  for (const wall of WALL_SEGMENTS) {
    if (wall.floor === 'T1') buildWallFromSpec(floor1Group, wall, DOOR_OPENINGS, WINDOW_OPENINGS, mats);
  }
  buildStairFlight(floor1Group, STAIRS.t1ToT2, yT1, mats.oakTread, mats.stairSteel, mats.glassRailing, mats.oakTread);

  // ============================================================================
  // 2. FLOOR 2 GROUP (Y = 3.40)
  // ============================================================================
  const yT2 = ELEVATIONS.t2.y;
  const hT2 = ELEVATIONS.t2.floorToFloorHeight ?? 3.2;

  const t2Cutouts: Rect2D[] = SLAB_CUTOUTS.filter(
    (c) => c.floor === 'T2' && c.level === 'floor',
  ).map((c) => ({ x0: c.x, x1: c.x + c.w, z0: c.z, z1: c.z + c.d }));

  for (const r of subtractRects({ x0: 0.02, x1: 4.48, z0: 0.02, z1: 15.98 }, t2Cutouts)) {
    addBounds(floor2Group, r.x0, r.x1, yT2 - slabThick, yT2 - 0.02, r.z0, r.z1, mats.slabConcrete);
  }

  buildMinimalistFacade(floor2Group, yT2, hT2, mats);

  for (const wall of WALL_SEGMENTS) {
    if (wall.floor === 'T2') buildWallFromSpec(floor2Group, wall, DOOR_OPENINGS, WINDOW_OPENINGS, mats);
  }
  buildStairFlight(floor2Group, STAIRS.t2ToT3, yT2, mats.oakTread, mats.stairSteel, mats.glassRailing, mats.oakTread);

  // ============================================================================
  // 3. FLOOR 3 GROUP (Y = 6.60, Minimalist Tum ONLY Z=0.02..11.40)
  // ============================================================================
  const yT3 = ELEVATIONS.t3.y;
  const t3Ext = SHARED_GEOMETRY.t3FloorExtent;
  const t3Cutouts: Rect2D[] = SLAB_CUTOUTS.filter(
    (c) => c.floor === 'T3' && c.level === 'floor',
  ).map((c) => ({ x0: c.x, x1: c.x + c.w, z0: c.z, z1: c.z + c.d }));

  for (const r of subtractRects(
    { x0: t3Ext.xStart, x1: t3Ext.xEnd, z0: t3Ext.zStart, z1: t3Ext.zEnd },
    t3Cutouts,
  )) {
    addBounds(floor3Group, r.x0, r.x1, yT3 - slabThick, yT3 - 0.02, r.z0, r.z1, mats.slabConcrete);
  }

  for (const wall of WALL_SEGMENTS) {
    if (wall.floor === 'T3') buildWallFromSpec(floor3Group, wall, DOOR_OPENINGS, WINDOW_OPENINGS, mats);
  }

  // Floor finishes & Guardrails from SHARED_GEOMETRY
  const floorYMap: Record<FloorId, number> = { T1: yT1, T2: yT2, T3: yT3 };
  for (const fin of SHARED_GEOMETRY.floorFinishes) {
    const fy = floorYMap[fin.floor];
    const yBot = fin.kind === 'courtyardGround' ? fy - 0.02 : fy - 0.02;
    const yTop = fin.kind === 'courtyardGround' ? fy - 0.005 : fy;
    addBounds(floorGroupMap[fin.floor], fin.x0, fin.x1, yBot, yTop, fin.z0, fin.z1, finishMatMap[fin.kind]);
  }

  for (const rail of SHARED_GEOMETRY.guardrails) {
    const ry = floorYMap[rail.floor];
    const gMat = rail.kind === 'glass' ? mats.glassRailing : mats.aluDark;
    addBounds(floorGroupMap[rail.floor], rail.x0, rail.x1, ry, ry + rail.heightM - 0.04, rail.z0, rail.z1, gMat, false, false);
    addBounds(floorGroupMap[rail.floor], rail.x0 - 0.015, rail.x1 + 0.015, ry + rail.heightM - 0.04, ry + rail.heightM, rail.z0, rail.z1, mats.aluDark);
  }

  // Polycarbonate skylights over T2 East Corridor (Bay 2-3), Bay 3 extension, & T2 Rear Drying Loggia
  const cs = SHARED_GEOMETRY.corridorSkylight;
  addBounds(roofGroup, cs.xStart, cs.xEnd, cs.y, cs.y + 0.03, cs.zStart, cs.zEnd, mats.polycarbonate, false, true);
  for (const cz of [cs.zStart + 0.04, (cs.zStart + cs.zEnd) / 2, cs.zEnd - 0.04]) {
    addBounds(roofGroup, cs.xStart, cs.xEnd, cs.y - 0.05, cs.y, cz - 0.025, cz + 0.025, mats.aluDark);
  }
  const ces = SHARED_GEOMETRY.coreEastSkylight;
  addBounds(roofGroup, ces.xStart, ces.xEnd, ces.y, ces.y + 0.03, ces.zStart, ces.zEnd, mats.polycarbonate, false, true);
  for (const cz of [ces.zStart + 0.04, (ces.zStart + ces.zEnd) / 2, ces.zEnd - 0.04]) {
    addBounds(roofGroup, ces.xStart, ces.xEnd, ces.y - 0.05, ces.y, cz - 0.025, cz + 0.025, mats.aluDark);
  }
  addBounds(roofGroup, cs.xStart, cs.xEnd, ces.y - 0.07, ces.y + 0.04, ces.gutterZ - 0.06, ces.gutterZ + 0.04, mats.aluDark);

  const rlc = SHARED_GEOMETRY.rearLoggiaCanopy;
  addBounds(roofGroup, rlc.xStart, rlc.xEnd, rlc.y, rlc.y + 0.03, rlc.zStart, rlc.zEnd, mats.polycarbonate, false, true);
  for (const rx of rlc.purlinXs) {
    addBounds(roofGroup, rx - 0.025, rx + 0.025, rlc.y - 0.05, rlc.y, rlc.zStart, rlc.zEnd, mats.aluDark);
  }

  // ============================================================================
  // 4. ROOF GROUP (Tum Roof +9.50 over Core X=0.20..3.40 & Worship ONLY, Skylight +9.85, Tank Pad)
  // ============================================================================
  const yRoof = ELEVATIONS.tumRoof.y;
  const skylightRect: Rect2D = {
    x0: SKYLIGHT.xStart,
    x1: SKYLIGHT.xEnd,
    z0: SKYLIGHT.zStart,
    z1: SKYLIGHT.zEnd,
  };

  for (const slab of SHARED_GEOMETRY.tumRoofSlabs) {
    for (const r of subtractRects(
      { x0: slab.xStart, x1: slab.xEnd, z0: slab.zStart, z1: slab.zEnd },
      [skylightRect],
    )) {
      addBounds(roofGroup, r.x0, r.x1, yRoof - roofThick, yRoof, r.z0, r.z1, mats.exteriorStucco);
    }
  }

  // Low roof perimeter parapets driven from SHARED_GEOMETRY.tumRoofParapets
  for (const p of SHARED_GEOMETRY.tumRoofParapets) {
    addBounds(roofGroup, p.x0, p.x1, yRoof, yRoof + p.heightM, p.z0, p.z1, mats.exteriorStucco);
  }

  // Stairwell Skylight (+9.85 m) with Hot-Air Exhaust Louvers
  const curbTopY = yRoof + SKYLIGHT.curbHeightM;
  const curbLowerH = 0.16;
  addBounds(roofGroup, SKYLIGHT.xStart - 0.1, SKYLIGHT.xEnd + 0.1, yRoof, yRoof + curbLowerH, SKYLIGHT.zStart - 0.1, SKYLIGHT.zStart, mats.exteriorStucco);
  addBounds(roofGroup, SKYLIGHT.xStart - 0.1, SKYLIGHT.xEnd + 0.1, yRoof, yRoof + curbLowerH, SKYLIGHT.zEnd, SKYLIGHT.zEnd + 0.1, mats.exteriorStucco);
  addBounds(roofGroup, SKYLIGHT.xStart - 0.1, SKYLIGHT.xStart, yRoof, yRoof + curbLowerH, SKYLIGHT.zStart, SKYLIGHT.zEnd, mats.exteriorStucco);
  addBounds(roofGroup, SKYLIGHT.xEnd, SKYLIGHT.xEnd + 0.1, yRoof, yRoof + curbLowerH, SKYLIGHT.zStart, SKYLIGHT.zEnd, mats.exteriorStucco);

  for (const cx of [SKYLIGHT.xStart - 0.08, SKYLIGHT.xEnd]) {
    for (const cz of [SKYLIGHT.zStart - 0.08, SKYLIGHT.zEnd]) {
      addBounds(roofGroup, cx, cx + 0.08, yRoof + curbLowerH, curbTopY, cz, cz + 0.08, mats.aluDark);
    }
  }
  addBounds(roofGroup, SKYLIGHT.xStart - 0.12, SKYLIGHT.xEnd + 0.12, curbTopY - 0.02, curbTopY + 0.02, SKYLIGHT.zStart - 0.12, SKYLIGHT.zEnd + 0.12, mats.glassClear, false, false);
  addBounds(roofGroup, SKYLIGHT.xStart - 0.14, SKYLIGHT.xEnd + 0.14, curbTopY - 0.03, curbTopY + 0.02, SKYLIGHT.zStart - 0.14, SKYLIGHT.zStart - 0.1, mats.aluDark);
  addBounds(roofGroup, SKYLIGHT.xStart - 0.14, SKYLIGHT.xEnd + 0.14, curbTopY - 0.03, curbTopY + 0.02, SKYLIGHT.zEnd + 0.1, SKYLIGHT.zEnd + 0.14, mats.aluDark);
  addBounds(roofGroup, SKYLIGHT.xStart - 0.14, SKYLIGHT.xStart - 0.1, curbTopY - 0.03, curbTopY + 0.02, SKYLIGHT.zStart - 0.1, SKYLIGHT.zEnd + 0.1, mats.aluDark);
  addBounds(roofGroup, SKYLIGHT.xEnd + 0.1, SKYLIGHT.xEnd + 0.14, curbTopY - 0.03, curbTopY + 0.02, SKYLIGHT.zStart - 0.1, SKYLIGHT.zEnd + 0.1, mats.aluDark);

  // Tank pad directly on Worship BTCT roof
  const tp = SHARED_GEOMETRY.waterTankPad;
  addBounds(roofGroup, tp.xStart - 0.05, tp.xEnd + 0.05, tp.y, tp.y + 0.05, tp.zStart - 0.05, tp.zEnd + 0.05, mats.slabConcrete);

  // ============================================================================
  // 5. NEIGHBORS GROUP
  // ============================================================================
  const nb = SHARED_GEOMETRY.neighbors;
  const westNeighbor = addBounds(
    neighborsGroup,
    -nb.widthM,
    -0.03,
    -0.2,
    nb.westHeightM,
    0.0,
    nb.depthM,
    mats.neighbor,
    false,
    false,
  );
  const westEdges = new THREE.LineSegments(
    new THREE.EdgesGeometry(westNeighbor.geometry),
    new THREE.LineBasicMaterial({ color: '#94a3b8', transparent: true, opacity: 0.35 }),
  );
  westEdges.position.copy(westNeighbor.position);
  neighborsGroup.add(westEdges);

  const eastNeighbor = addBounds(
    neighborsGroup,
    4.53,
    4.5 + nb.widthM,
    -0.2,
    nb.eastHeightM,
    0.0,
    nb.depthM,
    mats.neighbor,
    false,
    false,
  );
  const eastEdges = new THREE.LineSegments(
    new THREE.EdgesGeometry(eastNeighbor.geometry),
    new THREE.LineBasicMaterial({ color: '#94a3b8', transparent: true, opacity: 0.35 }),
  );
  eastEdges.position.copy(eastNeighbor.position);
  neighborsGroup.add(eastEdges);

  addBounds(neighborsGroup, -4.8, 0.0, -0.22, -0.05, -2.2, 0.0, mats.sidewalk, false, true);
  addBounds(neighborsGroup, 4.5, 9.3, -0.22, -0.05, -2.2, 0.0, mats.sidewalk, false, true);
  addBounds(neighborsGroup, -5.0, 9.5, -0.26, -0.21, -5.5, -2.2, mats.street, false, true);

  const groundPad = addBounds(
    floor1Group,
    -0.5,
    5.0,
    -0.28,
    -0.22,
    -2.5,
    16.6,
    mats.groundBase,
    false,
    true,
  );
  groundPad.name = 'lotGroundPad';

  // ============================================================================
  // 6. WIND GROUP (V3 Natural Cross-Ventilation & Stairwell Stack)
  // ============================================================================
  const windTubeMat = makeMat('#06b6d4', {
    roughness: 0.25,
    transparent: true,
    opacity: 0.32,
    depthWrite: false,
    emissive: '#22d3ee',
    emissiveIntensity: 0.45,
  });
  const windArrowMat = makeMat('#22d3ee', {
    roughness: 0.2,
    transparent: true,
    opacity: 0.9,
    emissive: '#06b6d4',
    emissiveIntensity: 0.8,
  });
  const warmExhaustArrowMat = makeMat('#f59e0b', {
    roughness: 0.2,
    transparent: true,
    opacity: 0.9,
    emissive: '#fbbf24',
    emissiveIntensity: 0.75,
  });

  const windCurves: Array<{ points: THREE.Vector3[]; arrows: number; warm?: boolean }> = [
    // 1. South front yard -> Open Living -> East Spine Passage -> Dining -> Full-Width Rear Garden
    {
      arrows: 6,
      points: [
        new THREE.Vector3(3.1, 1.2, -1.6),
        new THREE.Vector3(3.0, 1.35, 3.0),
        new THREE.Vector3(3.85, 1.4, 7.2),
        new THREE.Vector3(3.85, 1.42, 9.2),
        new THREE.Vector3(2.8, 1.45, 11.4),
        new THREE.Vector3(2.2, 1.65, 14.8),
        new THREE.Vector3(2.2, 4.2, 15.85),
      ],
    },
    // 2. Living -> Open-Riser U-Stair chimney stack -> +9.85 m Skylight exhaust
    {
      arrows: 5,
      warm: true,
      points: [
        new THREE.Vector3(1.4, 1.2, 2.2),
        new THREE.Vector3(1.15, 1.6, 6.4),
        new THREE.Vector3(1.15, 4.8, 7.2),
        new THREE.Vector3(1.15, 8.2, 7.2),
        new THREE.Vector3(1.15, 9.75, 7.2),
        new THREE.Vector3(2.3, 9.85, 7.2),
      ],
    },
    // 3. T2 South Balcony -> PN1 -> Hall -> Stair Skylight stack
    {
      arrows: 4,
      points: [
        new THREE.Vector3(2.4, 4.6, -0.8),
        new THREE.Vector3(2.4, 4.65, 3.2),
        new THREE.Vector3(2.0, 4.75, 5.4),
        new THREE.Vector3(1.15, 7.2, 7.0),
        new THREE.Vector3(1.15, 9.7, 7.2),
      ],
    },
    // 4. T2 Rear Drying Loggia -> PN3 -> East Sunlit Corridor -> Core Stairwell
    {
      arrows: 4,
      points: [
        new THREE.Vector3(2.4, 4.6, 16.3),
        new THREE.Vector3(2.4, 4.65, 13.4),
        new THREE.Vector3(3.8, 4.8, 10.2),
        new THREE.Vector3(3.8, 4.8, 6.8),
        new THREE.Vector3(1.3, 7.0, 6.8),
      ],
    },
  ];

  const windFollowers: WindFollower[] = [];
  const arrowGeo = new THREE.ConeGeometry(0.11, 0.3, 10);
  arrowGeo.rotateX(Math.PI / 2);

  for (const cfg of windCurves) {
    const curve = new THREE.CatmullRomCurve3(cfg.points, false, 'catmullrom', 0.45);
    const tubeGeo = new THREE.TubeGeometry(curve, 44, 0.032, 8, false);
    const tube = new THREE.Mesh(tubeGeo, windTubeMat);
    tube.castShadow = false;
    tube.receiveShadow = false;
    windGroup.add(tube);

    const arrowMat = cfg.warm ? warmExhaustArrowMat : windArrowMat;
    for (let i = 0; i < cfg.arrows; i++) {
      const arrow = new THREE.Mesh(arrowGeo, arrowMat);
      arrow.castShadow = false;
      arrow.receiveShadow = false;
      windGroup.add(arrow);
      windFollowers.push({
        mesh: arrow,
        curve,
        offset: i / cfg.arrows,
        speed: cfg.warm ? 0.16 : 0.14,
      });
    }
  }

  const tmpPos = new THREE.Vector3();
  const tmpTan = new THREE.Vector3();
  const tmpLook = new THREE.Vector3();

  const updateWind = (elapsedSec: number) => {
    for (const f of windFollowers) {
      const t = (((elapsedSec * f.speed + f.offset) % 1) + 1) % 1;
      f.curve.getPointAt(t, tmpPos);
      f.curve.getTangentAt(t, tmpTan);
      f.mesh.position.copy(tmpPos);
      tmpLook.copy(tmpPos).add(tmpTan);
      f.mesh.lookAt(tmpLook);
    }
  };

  updateWind(0);

  const updateTheme = (theme: 'light' | 'dark') => {
    mats.neighbor.opacity = theme === 'dark' ? 0.2 : 0.28;
    mats.groundBase.color.set(theme === 'dark' ? '#1e293b' : '#d6d3cd');
    mats.street.color.set(theme === 'dark' ? '#334155' : '#64748b');
  };

  const dispose = () => {
    const geometries = new Set<THREE.BufferGeometry>();
    const materials = new Set<THREE.Material>();
    rootGroup.traverse((obj) => {
      if (obj instanceof THREE.Mesh || obj instanceof THREE.LineSegments) {
        if (obj.geometry) geometries.add(obj.geometry);
        if (Array.isArray(obj.material)) {
          obj.material.forEach((m) => materials.add(m));
        } else if (obj.material) {
          materials.add(obj.material);
        }
      }
    });
    geometries.forEach((g) => g.dispose());
    materials.forEach((m) => m.dispose());
  };

  return {
    rootGroup,
    floor1Group,
    floor2Group,
    floor3Group,
    roofGroup,
    neighborsGroup,
    furnitureGroup,
    furnitureByFloor: furnitureResult.byFloor,
    windGroup,
    updateWind,
    updateTheme,
    dispose,
  };
}
