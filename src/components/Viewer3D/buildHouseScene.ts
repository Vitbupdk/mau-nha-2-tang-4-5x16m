import * as THREE from 'three';
import {
  DOOR_OPENINGS,
  ELEVATIONS,
  HOUSE_SPEC,
  SKYLIGHT,
  SLAB_CUTOUTS,
  STAIRS,
  WALL_SEGMENTS,
  WINDOW_OPENINGS,
  type DoorOpeningSpec,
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
  solarCell: THREE.MeshStandardMaterial;
  solarFrame: THREE.MeshStandardMaterial;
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

/**
 * Helper to place an axis-aligned box by exact min/max bounds [x0..x1, y0..y1, z0..z1].
 */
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

/**
 * Subtracts a list of 2D axis-aligned cutouts from a base rectangle without creating overlaps.
 */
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

/**
 * Emits a wall sub-box expressed in (uStart..uEnd along primary axis, tStart..tEnd thickness, y0..y1 vertical).
 */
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

    const panels = Math.max(2, door.panels ?? 2);
    const innerSpan = Math.max(0.2, door.widthM - fThick * 2);
    const panelW = innerSpan / panels;
    for (let i = 0; i < panels; i++) {
      const pu0 = u0 + fThick + i * panelW;
      const pu1 = pu0 + panelW;
      const trackOffset = i % 2 === 0 ? -0.012 : 0.012;
      const ptMid = tMid + trackOffset;
      // Glass leaf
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
      // Perimeter stiles & rails
      emitWallBox(parent, isXWall, pu0, pu0 + 0.025, ptMid - 0.012, ptMid + 0.012, y0 + 0.02, y1 - fThick, frameMat);
      emitWallBox(parent, isXWall, pu1 - 0.025, pu1, ptMid - 0.012, ptMid + 0.012, y0 + 0.02, y1 - fThick, frameMat);
      emitWallBox(parent, isXWall, pu0, pu1, ptMid - 0.012, ptMid + 0.012, y0 + 0.02, y0 + 0.05, frameMat);
      emitWallBox(parent, isXWall, pu0, pu1, ptMid - 0.012, ptMid + 0.012, y1 - fThick - 0.03, y1 - fThick, frameMat);
    }
    return;
  }

  // Swing door frame
  const frameMat = mats.warmTrim;
  emitWallBox(parent, isXWall, u0, u0 + fThick, tMid - 0.045, tMid + 0.045, y0, y1, frameMat);
  emitWallBox(parent, isXWall, u1 - fThick, u1, tMid - 0.045, tMid + 0.045, y0, y1, frameMat);
  emitWallBox(parent, isXWall, u0, u1, tMid - 0.045, tMid + 0.045, y1 - fThick, y1, frameMat);

  // Subtle ajar door leaf rotated ~26 deg toward openDirDeg around (hingeX, hingeZ)
  if (
    door.hingeX !== undefined &&
    door.hingeZ !== undefined &&
    door.closedDirDeg !== undefined &&
    door.openDirDeg !== undefined
  ) {
    let deltaDeg = ((door.openDirDeg - door.closedDirDeg + 540) % 360) - 180;
    const leafDeg = door.closedDirDeg + deltaDeg * 0.28;
    const leafRad = (leafDeg * Math.PI) / 180;
    const leafLen = Math.max(0.45, door.widthM - fThick * 2);
    const leafH = door.heightM - fThick;

    const pivot = new THREE.Group();
    pivot.position.set(door.hingeX, y0, door.hingeZ);
    // In Three.js XZ plane: +X is 0 deg, +Z is +90 deg -> rotation.y = -rad
    pivot.rotation.y = -leafRad;

    addBox(pivot, leafLen, leafH, 0.04, leafLen / 2, leafH / 2, 0, frameMat);
    // Slim dark lever handle near latch edge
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
    // Perimeter trim frame
    emitWallBox(parent, isXWall, u0, u0 + 0.03, t0, t1, y0, y1, mats.breezeblock);
    emitWallBox(parent, isXWall, u1 - 0.03, u1, t0, t1, y0, y1, mats.breezeblock);
    emitWallBox(parent, isXWall, u0, u1, t0, t1, y0, y0 + 0.03, mats.breezeblock);
    emitWallBox(parent, isXWall, u0, u1, t0, t1, y1 - 0.03, y1, mats.breezeblock);

    // Perforated breeze-block grid allowing air & light through Bay 3 East corridor wall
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
    // Inner perforated cross-diamond detail inside each cell
    for (let c = 0; c < cols; c++) {
      const cu0 = u0 + 0.03 + c * cellU;
      const cuMid = cu0 + cellU / 2;
      for (let r = 0; r < rows; r++) {
        const cy0 = y0 + 0.03 + r * cellY;
        const cyMid = cy0 + cellY / 2;
        emitWallBox(
          parent,
          isXWall,
          cuMid - 0.012,
          cuMid + 0.012,
          tMid - 0.035,
          tMid + 0.035,
          cy0 + cellY * 0.25,
          cy0 + cellY * 0.75,
          mats.breezeblock,
        );
        emitWallBox(
          parent,
          isXWall,
          cu0 + cellU * 0.25,
          cu0 + cellU * 0.75,
          tMid - 0.035,
          tMid + 0.035,
          cyMid - 0.012,
          cyMid + 0.012,
          mats.breezeblock,
        );
      }
    }
    return;
  }

  // Aluminum outer frame for sliding / fixed / louver windows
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

  // Sliding or fixed glass window + center mullion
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
 * Generic 2D -> 3D wall & opening extruder driven directly by WALL_SEGMENTS,
 * DOOR_OPENINGS, and WINDOW_OPENINGS in houseSpec.ts.
 */
function buildWallFromSpec(
  parent: THREE.Object3D,
  wall: WallSegmentSpec,
  doors: readonly DoorOpeningSpec[],
  windows: readonly WindowOpeningSpec[],
  mats: SceneMaterials,
): void {
  let wx0 = wall.x;
  let wx1 = wall.x + wall.w;
  let wz0 = wall.z;
  let wz1 = wall.z + wall.d;

  // Avoid Z-fighting with T2 arched balcony portal piers (Z=0..0.22) and T3 exterior corner walls
  if (wall.id === 'w-t2-west' || wall.id === 'w-t2-east') {
    wz0 = Math.max(wz0, 0.22);
  } else if (wall.id === 'w-t2-balcony-parapet') {
    wx0 = Math.max(wx0, 0.28);
    wx1 = Math.min(wx1, 4.22);
    wz0 = 0.04;
    wz1 = 0.11;
  } else if (wall.id === 'w-t3-front-parapet') {
    wx0 = Math.max(wx0, 0.2);
    wx1 = Math.min(wx1, 4.3);
  }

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

    // Waterproof curb
    emitWallBox(parent, isXWall, u0, u1, t0, t1, yBase, yBase + curbH, curbMat);
    // Crisp 10mm tempered glass guardrail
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
    // Top aluminum handrail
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

  spans.sort((a, b) => a.oStart - b.oStart);

  let cursor = uStart;
  for (const sp of spans) {
    if (sp.oStart > cursor + 0.005) {
      emitWallBox(parent, isXWall, cursor, sp.oStart, tStart, tEnd, yBase, yTop, wallMat);
    }
    if (sp.openY0 > 0.005) {
      emitWallBox(parent, isXWall, sp.oStart, sp.oEnd, tStart, tEnd, yBase, yBase + sp.openY0, wallMat);
    }
    if (sp.openY1 < wall.heightM - 0.005) {
      emitWallBox(parent, isXWall, sp.oStart, sp.oEnd, tStart, tEnd, yBase + sp.openY1, yTop, wallMat);
    }

    if (sp.door) {
      buildDoorAssembly(parent, isXWall, tStart, tEnd, yBase, sp.door, mats);
    } else if (sp.win) {
      buildWindowAssembly(parent, isXWall, tStart, tEnd, yBase, sp.win, mats);
    }
    cursor = Math.max(cursor, sp.oEnd);
  }

  if (uEnd > cursor + 0.005) {
    emitWallBox(parent, isXWall, cursor, uEnd, tStart, tEnd, yBase, yTop, wallMat);
  }
}

/**
 * Builds an open-riser floating stair (0 winders) with oak treads on slim dark-steel
 * twin stringers so zenith daylight pours straight down onto the Bay 2 green atrium.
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
  // Flight 1 has 8 treads + 1 step onto West mid-landing = 9h
  const westLandingTopY = baseY + (treadsPerFlight + 1) * riserHeightM;
  // 1 straight mid-step between West (9h) and East (10h) mid-landing
  const eastLandingTopY = baseY + (treadsPerFlight + (hasMidStep ? 2 : 1)) * riserHeightM;

  // Helper to place a slim angled dark-steel stringer beam underneath floating treads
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

  // Flight 1 (West X=0.20..1.10): floating oak treads rising North (Z=7.90) -> South (Z=5.90)
  for (let i = 0; i < treadsPerFlight; i++) {
    const stepTopY = baseY + (i + 1) * riserHeightM;
    const stepZ1 = flightZEnd - i * treadDepthM;
    const stepZ0 = stepZ1 - treadDepthM;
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
  }
  addSlopedStringer(westX0 + 0.18, flightZEnd - 0.1, baseY + riserHeightM - 0.075, flightZStart + 0.1, westLandingTopY - 0.075);
  addSlopedStringer(westX1 - 0.18, flightZEnd - 0.1, baseY + riserHeightM - 0.075, flightZStart + 0.1, westLandingTopY - 0.075);

  // South Mid-Landing (Z=5.00..5.90): West half (9h) + 1 straight step (X=1.10..1.15) + East half (10h)
  addBounds(parent, westX0, westX1, westLandingTopY - 0.09, westLandingTopY - treadThick, midLandingZStart, midLandingZStart + 0.05, steelStringerMat);
  addBounds(parent, westX0, westX1, westLandingTopY - 0.09, westLandingTopY - treadThick, midLandingZEnd - 0.05, midLandingZEnd, steelStringerMat);
  addBounds(parent, westX0, westX0 + 0.05, westLandingTopY - 0.09, westLandingTopY - treadThick, midLandingZStart, midLandingZEnd, steelStringerMat);
  addBounds(parent, westX0, westX1, westLandingTopY - treadThick, westLandingTopY, midLandingZStart, midLandingZEnd, treadMat);

  if (hasMidStep) {
    // Straight center step bridging West (9h) -> East (10h) across X=1.10..1.15 (0 winders!)
    addBounds(parent, westX1, eastX0, westLandingTopY - 0.09, eastLandingTopY - treadThick, midLandingZStart, midLandingZEnd, steelStringerMat);
    addBounds(parent, westX1, eastX0, eastLandingTopY - treadThick, eastLandingTopY, midLandingZStart, midLandingZEnd, treadMat);
  }

  addBounds(parent, eastX0, eastX1, eastLandingTopY - 0.09, eastLandingTopY - treadThick, midLandingZStart, midLandingZStart + 0.05, steelStringerMat);
  addBounds(parent, eastX0, eastX1, eastLandingTopY - 0.09, eastLandingTopY - treadThick, midLandingZEnd - 0.05, midLandingZEnd, steelStringerMat);
  addBounds(parent, eastX1 - 0.05, eastX1, eastLandingTopY - 0.09, eastLandingTopY - treadThick, midLandingZStart, midLandingZEnd, steelStringerMat);
  addBounds(parent, eastX0, eastX1, eastLandingTopY - treadThick, eastLandingTopY, midLandingZStart, midLandingZEnd, treadMat);

  // Flight 2 (East X=1.15..2.05): floating oak treads rising South (Z=5.90) -> North (Z=7.90) onto concrete top landing
  const flight2StartStep = treadsPerFlight + (hasMidStep ? 3 : 2); // 11h
  for (let i = 0; i < treadsPerFlight; i++) {
    const stepIndex = flight2StartStep + i;
    const stepTopY = baseY + stepIndex * riserHeightM;
    const stepZ0 = flightZStart + i * treadDepthM;
    const stepZ1 = stepZ0 + treadDepthM;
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
  }
  addSlopedStringer(
    eastX0 + 0.18,
    flightZStart + 0.1,
    eastLandingTopY + riserHeightM - 0.075,
    flightZEnd - 0.05,
    baseY + spec.risers * riserHeightM - 0.075,
  );
  addSlopedStringer(
    eastX1 - 0.18,
    flightZStart + 0.1,
    eastLandingTopY + riserHeightM - 0.075,
    flightZEnd - 0.05,
    baseY + spec.risers * riserHeightM - 0.075,
  );

  // 10mm glass balustrades + slim oak handrails (confined to Z=5.90..7.90, leaving mid-landing & Z=7.90..8.80 top landing open!)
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

  addSlopedRailing(gapMidX, flightZEnd, baseY + riserHeightM, flightZStart, westLandingTopY);
  addSlopedRailing(
    eastX0 - 0.012,
    flightZStart,
    eastLandingTopY + riserHeightM,
    flightZEnd,
    baseY + spec.risers * riserHeightM,
  );
  // Outer glass guardrail along East edge of Flight 2 overlooking atrium garden (ends cleanly at Z=7.90)
  addSlopedRailing(
    eastX1 - 0.01,
    flightZStart,
    eastLandingTopY + riserHeightM,
    flightZEnd,
    baseY + spec.risers * riserHeightM,
  );
}

/**
 * Builds the signature arched cream balcony portal at Z = 0.00..0.22 for T2 South facade.
 */
function buildArchedBalconyPortal(
  parent: THREE.Object3D,
  yBase: number,
  height: number,
  wallMat: THREE.Material,
  accentMat: THREE.Material,
): void {
  const width = HOUSE_SPEC.lot.widthM; // 4.50
  const archSpanLeft = 0.28;
  const archSpanRight = 4.22;
  const archSpringY = 2.0;
  const archRadiusX = (archSpanRight - archSpanLeft) / 2; // 1.97
  const archCenterX = (archSpanLeft + archSpanRight) / 2; // 2.25
  const archRadiusY = 0.98;

  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.lineTo(width, 0);
  shape.lineTo(width, height);
  shape.lineTo(0, height);
  shape.closePath();

  const hole = new THREE.Path();
  hole.moveTo(archSpanLeft, 0);
  hole.lineTo(archSpanLeft, archSpringY);
  hole.absellipse(
    archCenterX,
    archSpringY,
    archRadiusX,
    archRadiusY,
    Math.PI,
    0,
    true,
    0,
  );
  hole.lineTo(archSpanRight, 0);
  hole.closePath();
  shape.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.22,
    bevelEnabled: false,
    curveSegments: 28,
  });
  const portal = new THREE.Mesh(geo, wallMat);
  portal.position.set(0, yBase, 0);
  portal.castShadow = true;
  portal.receiveShadow = true;
  parent.add(portal);

  // Decorative arch trim ring on South face
  const trimShape = new THREE.Shape();
  trimShape.absellipse(archCenterX, archSpringY, archRadiusX + 0.06, archRadiusY + 0.06, 0, Math.PI, false, 0);
  trimShape.absellipse(archCenterX, archSpringY, archRadiusX, archRadiusY, Math.PI, 0, true, 0);
  const trimGeo = new THREE.ExtrudeGeometry(trimShape, {
    depth: 0.03,
    bevelEnabled: false,
    curveSegments: 28,
  });
  const trim = new THREE.Mesh(trimGeo, accentMat);
  trim.position.set(0, yBase, -0.02);
  trim.castShadow = true;
  parent.add(trim);
}

/**
 * Builds the complete V2-A architectural 3D house scene driven directly by houseSpec.ts SSOT.
 */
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
    sunLouver: makeMat('#92623a', { roughness: 0.5, metalness: 0.2 }),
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
    polycarbonate: makeMat('#e0f2fe', {
      roughness: 0.25,
      metalness: 0.05,
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
    }),
    solarCell: makeMat('#172554', { roughness: 0.22, metalness: 0.55 }),
    solarFrame: makeMat('#cbd5e1', { roughness: 0.32, metalness: 0.75 }),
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

  // ============================================================================
  // 1. FLOOR 1 GROUP (Sidewalk -0.20, T1 Slab 0.00, SSOT Walls, Open-Riser Stair)
  // ============================================================================
  const yT1 = ELEVATIONS.t1.y; // 0.00

  // Sidewalk & entry step (-0.20 .. 0.00)
  addBounds(floor1Group, 0.0, 4.5, ELEVATIONS.sidewalk.y, -0.05, -2.2, 0.0, mats.sidewalk);
  addBounds(floor1Group, 0.2, 4.3, -0.1, 0.0, -0.35, 0.0, mats.porchTile);

  // T1 structural slab base & non-overlapping zone finishes (inset 2 cm on X/Z to prevent coplanar Z-fighting)
  addBounds(floor1Group, 0.02, 4.48, -0.2, -0.03, 0.02, 15.98, mats.slabConcrete);
  addBounds(floor1Group, 0.2, 4.3, -0.03, yT1, 0.0, 1.44, mats.porchTile);
  addBounds(floor1Group, 0.2, 4.3, -0.03, yT1, 1.44, 14.5, mats.marbleFloor);
  addBounds(floor1Group, 0.2, 2.7, -0.03, yT1 - 0.01, 14.5, 15.8, mats.courtyardGround);
  addBounds(floor1Group, 2.7, 4.3, -0.03, yT1, 14.5, 15.8, mats.wetTile);

  // Extrude all T1 walls & openings directly from WALL_SEGMENTS / DOOR_OPENINGS / WINDOW_OPENINGS
  for (const wall of WALL_SEGMENTS) {
    if (wall.floor === 'T1') {
      buildWallFromSpec(floor1Group, wall, DOOR_OPENINGS, WINDOW_OPENINGS, mats);
    }
  }

  // T1 -> T2 Open-Riser Floating Oak Stair on Slim Dark-Steel Stringers (19 risers, Bay 2 Z=5.00..8.80)
  buildStairFlight(
    floor1Group,
    STAIRS.t1ToT2,
    yT1,
    mats.oakTread,
    mats.stairSteel,
    mats.glassRailing,
    mats.oakTread,
  );

  // ============================================================================
  // 2. FLOOR 2 GROUP (T2 Slab +3.50 minus SLAB_CUTOUTS, Portal, Louvers, SSOT Walls)
  // ============================================================================
  const yT2 = ELEVATIONS.t2.y; // 3.50
  const hT2 = ELEVATIONS.t2.floorToFloorHeight ?? 3.3; // 3.30
  const slabT2 = 0.16;

  // T2 structural slab: full 4.50 x 16.00 minus SLAB_CUTOUTS for T2 floor (zero overlaps; keeps Z=7.90..8.80 top landing solid!)
  const t2CutoutRects: Rect2D[] = SLAB_CUTOUTS.filter(
    (c) => c.floor === 'T2' && c.level === 'floor',
  ).map((c) => ({ x0: c.x, x1: c.x + c.w, z0: c.z, z1: c.z + c.d }));

  for (const r of subtractRects({ x0: 0.02, x1: 4.48, z0: 0.02, z1: 15.98 }, t2CutoutRects)) {
    addBounds(floor2Group, r.x0, r.x1, yT2 - slabT2, yT2 - 0.02, r.z0, r.z1, mats.slabConcrete);
  }

  // T2 non-overlapping floor finishes (V2-B boundaries, including real Z=7.90..8.69 top landing)
  addBounds(floor2Group, 0.2, 4.3, yT2 - 0.02, yT2, 0.02, 0.99, mats.terraceTile); // Balcony
  addBounds(floor2Group, 0.2, 2.84, yT2 - 0.02, yT2, 0.99, 4.89, mats.woodFloor); // Master West
  addBounds(floor2Group, 2.84, 4.3, yT2 - 0.02, yT2, 0.99, 3.09, mats.woodFloor); // Master East South
  addBounds(floor2Group, 2.84, 4.3, yT2 - 0.02, yT2, 3.09, 4.89, mats.wetTile); // Master En-suite WC
  addBounds(floor2Group, 0.2, 2.05, yT2 - 0.02, yT2, 7.9, 8.69, mats.woodFloor); // Concrete Top Landing (Sảnh chiếu tới)
  addBounds(floor2Group, 2.05, 3.04, yT2 - 0.02, yT2, 4.89, 8.69, mats.woodFloor); // Bay 2 Center Landing
  addBounds(floor2Group, 3.04, 4.3, yT2 - 0.02, yT2, 4.89, 7.65, mats.wetTile); // Common WC + Dry Lavabo
  addBounds(floor2Group, 3.04, 4.3, yT2 - 0.02, yT2, 7.65, 8.69, mats.woodFloor); // East Corridor Turn
  addBounds(floor2Group, 0.2, 4.3, yT2 - 0.02, yT2, 8.69, 14.39, mats.woodFloor); // PN2 + Corridor + PN3
  addBounds(floor2Group, 2.3, 4.3, yT2 - 0.02, yT2, 14.39, 15.88, mats.terraceTile); // Bay 5 East Loggia (West 0.20..2.30 is OPEN TO SKY!)

  // Signature T2 Arched Front Balcony Portal (Z = 0.00..0.22)
  buildArchedBalconyPortal(floor2Group, yT2, hT2, mats.exteriorStucco, mats.warmTrim);

  // SW Vertical Wood/Alu Sun Louvers on T2 Balcony (X = 0.38..1.66)
  const louverCount = 9;
  for (let i = 0; i < louverCount; i++) {
    const lx = 0.38 + i * 0.16;
    const dx = lx - 2.25;
    const archTopAtX = 2.0 + 0.98 * Math.sqrt(Math.max(0.05, 1 - (dx / 1.97) ** 2));
    const louverH = Math.max(0.6, archTopAtX - 0.15);
    const louver = new THREE.Mesh(new THREE.BoxGeometry(0.04, louverH, 0.12), mats.sunLouver);
    louver.position.set(lx, yT2 + louverH / 2 + 0.05, 0.15);
    louver.rotation.y = 0.28;
    louver.castShadow = true;
    louver.receiveShadow = true;
    floor2Group.add(louver);
  }

  // Extrude all T2 walls, parapets, breezeblock wall & openings from SSOT
  for (const wall of WALL_SEGMENTS) {
    if (wall.floor === 'T2') {
      buildWallFromSpec(floor2Group, wall, DOOR_OPENINGS, WINDOW_OPENINGS, mats);
    }
  }

  // T2 Stairwell glass guardrail along X = 2.05 ONLY spans Z = 5.00..7.90 (NEVER blocks Z = 7.90..8.80 top landing!)
  addBounds(floor2Group, 2.03, 2.05, yT2, yT2 + 0.92, 5.0, 7.9, mats.glassRailing, false, false);
  addBounds(floor2Group, 2.01, 2.07, yT2 + 0.92, yT2 + 0.96, 5.0, 7.9, mats.oakTread);

  // Juliet safety guardrail on PN3 slider half overlooking Bay 5 void (X = 1.35..2.25, Z = 14.51)
  addBounds(floor2Group, 1.35, 2.25, yT2, yT2 + 1.01, 14.51, 14.53, mats.glassRailing, false, false);
  addBounds(floor2Group, 1.35, 2.25, yT2 + 1.01, yT2 + 1.05, 14.5, 14.54, mats.aluDark);

  // T2 -> T3 Open-Riser Floating Stair (19 risers, Bay 2 Z=5.00..8.80)
  buildStairFlight(
    floor2Group,
    STAIRS.t2ToT3,
    yT2,
    mats.oakTread,
    mats.stairSteel,
    mats.glassRailing,
    mats.oakTread,
  );

  // ============================================================================
  // 3. FLOOR 3 GROUP (T3/Tum Slab +6.80, Pergola, SSOT Walls, Open Bay 5 Shaft)
  // ============================================================================
  const yT3 = ELEVATIONS.t3.y; // 6.80
  const slabT3 = 0.16;

  // T3 structural slab covers Z = 0.00..14.50 (Bay 5 Z = 14.50..16.00 is completely unroofed vertical shaft)
  // Cut out stairwell (X=0.20..2.05, Z=5.00..7.90) and skylight lightwell extension (X=2.05..2.65, Z=5.40..7.60)
  // NEVER cuts Z=7.90..8.80 concrete top landing!
  const t3CutoutRects: Rect2D[] = [
    ...SLAB_CUTOUTS.filter((c) => c.floor === 'T3' && c.level === 'floor').map((c) => ({
      x0: c.x,
      x1: c.x + c.w,
      z0: c.z,
      z1: c.z + c.d,
    })),
    { x0: 2.05, x1: SKYLIGHT.xEnd, z0: SKYLIGHT.zStart, z1: SKYLIGHT.zEnd },
  ];

  for (const r of subtractRects({ x0: 0.02, x1: 4.48, z0: 0.22, z1: 14.48 }, t3CutoutRects)) {
    addBounds(floor3Group, r.x0, r.x1, yT3 - slabT3, yT3 - 0.02, r.z0, r.z1, mats.slabConcrete);
  }

  // T3 non-overlapping floor finishes (including Z=7.90..8.69 concrete top landing)
  addBounds(floor3Group, 0.2, 4.3, yT3 - 0.02, yT3, 0.22, 4.89, mats.terraceTile); // Bay 1 Front Terrace
  addBounds(floor3Group, 2.05, 4.3, yT3 - 0.02, yT3, 4.89, SKYLIGHT.zStart, mats.woodFloor); // Tum Hall South
  addBounds(floor3Group, SKYLIGHT.xEnd, 4.3, yT3 - 0.02, yT3, SKYLIGHT.zStart, SKYLIGHT.zEnd, mats.woodFloor); // Tum Hall East
  addBounds(floor3Group, 2.05, 4.3, yT3 - 0.02, yT3, SKYLIGHT.zEnd, 7.9, mats.woodFloor); // Tum Hall NE beside stair
  addBounds(floor3Group, 0.2, 4.3, yT3 - 0.02, yT3, 7.9, 8.69, mats.woodFloor); // T3 Concrete Top Landing (Sảnh chiếu tới)
  addBounds(floor3Group, 0.2, 4.3, yT3 - 0.02, yT3, 8.69, 11.49, mats.woodFloor); // Worship + East Corridor
  addBounds(floor3Group, 0.2, 4.3, yT3 - 0.02, yT3, 11.49, 14.4, mats.terraceTile); // Laundry Terrace

  // T3 Front Terrace Rooftop Pergola matching BAYS[0] (Z = 0.45..4.85, Y = +9.48)
  const pergY = yT3 + 2.68;
  for (const px of [0.22, 4.2]) {
    for (const pz of [0.55, 4.65]) {
      addBounds(floor3Group, px, px + 0.08, yT3, pergY, pz, pz + 0.08, mats.aluDark);
    }
    addBounds(floor3Group, px, px + 0.08, pergY, pergY + 0.12, 0.45, 4.85, mats.aluDark);
  }
  const slatCount = 11;
  for (let i = 0; i < slatCount; i++) {
    const sz = 0.65 + i * 0.39;
    addBounds(floor3Group, 0.2, 4.3, pergY + 0.12, pergY + 0.22, sz, sz + 0.07, mats.sunLouver);
  }

  // Extrude all T3 walls, parapets & openings from SSOT
  for (const wall of WALL_SEGMENTS) {
    if (wall.floor === 'T3') {
      buildWallFromSpec(floor3Group, wall, DOOR_OPENINGS, WINDOW_OPENINGS, mats);
    }
  }

  // T3 Skylight/Stairwell glass guardrail ONLY spans within Z=5.00..7.90 (NEVER blocks Z=7.90..8.80!)
  addBounds(floor3Group, 2.03, 2.05, yT3, yT3 + 0.92, 5.0, SKYLIGHT.zStart, mats.glassRailing, false, false);
  addBounds(floor3Group, 2.01, 2.07, yT3 + 0.92, yT3 + 0.96, 5.0, SKYLIGHT.zStart, mats.oakTread);
  addBounds(floor3Group, SKYLIGHT.xEnd - 0.02, SKYLIGHT.xEnd, yT3, yT3 + 0.92, SKYLIGHT.zStart, SKYLIGHT.zEnd, mats.glassRailing, false, false);
  addBounds(floor3Group, SKYLIGHT.xEnd - 0.04, SKYLIGHT.xEnd + 0.02, yT3 + 0.92, yT3 + 0.96, SKYLIGHT.zStart, SKYLIGHT.zEnd, mats.oakTread);
  addBounds(floor3Group, 2.05, SKYLIGHT.xEnd, yT3, yT3 + 0.92, SKYLIGHT.zStart - 0.02, SKYLIGHT.zStart, mats.glassRailing, false, false);
  addBounds(floor3Group, 2.05, SKYLIGHT.xEnd, yT3 + 0.92, yT3 + 0.96, SKYLIGHT.zStart - 0.03, SKYLIGHT.zStart + 0.03, mats.oakTread);
  addBounds(floor3Group, 2.05, SKYLIGHT.xEnd, yT3, yT3 + 0.92, SKYLIGHT.zEnd, SKYLIGHT.zEnd + 0.02, mats.glassRailing, false, false);
  addBounds(floor3Group, 2.05, SKYLIGHT.xEnd, yT3 + 0.92, yT3 + 0.96, SKYLIGHT.zEnd - 0.03, SKYLIGHT.zEnd + 0.03, mats.oakTread);
  addBounds(floor3Group, 2.03, 2.05, yT3, yT3 + 0.92, SKYLIGHT.zEnd, 7.9, mats.glassRailing, false, false);
  addBounds(floor3Group, 2.01, 2.07, yT3 + 0.92, yT3 + 0.96, SKYLIGHT.zEnd, 7.9, mats.oakTread);

  // Elevated +9.80 m compact technical water-tank pad (X=2.50..4.30, Z=12.80..14.50) in floor3Group
  // so t3-water-tank stays grounded in floor-3 while the Laundry below remains open & visible.
  const yRoof = ELEVATIONS.tumRoof.y; // 9.80
  const roofThick = 0.18;
  const tankPadBottomY = yRoof - roofThick; // 9.62
  addBounds(floor3Group, 2.5, 4.3, tankPadBottomY, yRoof, 12.8, 14.5, mats.exteriorStucco);
  addBounds(floor3Group, 2.5, 2.6, yT3, tankPadBottomY - 0.12, 12.82, 12.92, mats.aluDark);
  addBounds(floor3Group, 2.5, 2.6, yT3, tankPadBottomY - 0.12, 14.28, 14.38, mats.aluDark);
  addBounds(floor3Group, 2.5, 2.6, tankPadBottomY - 0.12, tankPadBottomY, 12.8, 14.5, mats.aluDark);
  addBounds(floor3Group, 2.6, 4.3, tankPadBottomY - 0.12, tankPadBottomY, 12.8, 12.9, mats.aluDark);
  addBounds(floor3Group, 2.6, 4.3, tankPadBottomY - 0.12, tankPadBottomY, 14.38, 14.48, mats.aluDark);

  // ============================================================================
  // 4. ROOF GROUP (Tum Roof +9.80, Enlarged 4.84m2 Skylight +10.15, 12° PV, West Bay 4 Roof)
  // ============================================================================

  // Tum BTCT Roof Slab over Bay 2 & Bay 3 (Z = 4.89..11.60), inset inside exterior walls & subtracting SKYLIGHT cutout
  const skylightRect: Rect2D = {
    x0: SKYLIGHT.xStart,
    x1: SKYLIGHT.xEnd,
    z0: SKYLIGHT.zStart,
    z1: SKYLIGHT.zEnd,
  };
  for (const r of subtractRects({ x0: 0.2, x1: 4.3, z0: 4.89, z1: 11.6 }, [skylightRect])) {
    addBounds(roofGroup, r.x0, r.x1, yRoof - roofThick, yRoof, r.z0, r.z1, mats.exteriorStucco);
  }

  // Low roof perimeter parapets around Bay 2 & Bay 3
  addBounds(roofGroup, 0.0, 4.5, yRoof, yRoof + 0.22, 4.89, 5.05, mats.exteriorStucco);
  addBounds(roofGroup, 0.0, 4.5, yRoof, yRoof + 0.22, 11.44, 11.6, mats.exteriorStucco);
  addBounds(roofGroup, 0.0, 0.16, yRoof, yRoof + 0.22, 5.05, 11.44, mats.exteriorStucco);
  addBounds(roofGroup, 4.34, 4.5, yRoof, yRoof + 0.22, 5.05, 11.44, mats.exteriorStucco);

  // Enlarged Bay 2 Skylight (2.20 x 2.20 m = 4.84 m2 at +10.15 m) + Operable Winter-Seal Dampers
  const skX0 = SKYLIGHT.xStart; // 0.45
  const skX1 = SKYLIGHT.xEnd; // 2.65
  const skZ0 = SKYLIGHT.zStart; // 5.40
  const skZ1 = SKYLIGHT.zEnd; // 7.60
  const curbLowerH = 0.17;
  const curbTopY = yRoof + SKYLIGHT.curbHeightM; // 10.15

  // Lower waterproof curb around skylight opening
  addBounds(roofGroup, skX0 - 0.1, skX1 + 0.1, yRoof, yRoof + curbLowerH, skZ0 - 0.1, skZ0, mats.exteriorStucco);
  addBounds(roofGroup, skX0 - 0.1, skX1 + 0.1, yRoof, yRoof + curbLowerH, skZ1, skZ1 + 0.1, mats.exteriorStucco);
  addBounds(roofGroup, skX0 - 0.1, skX0, yRoof, yRoof + curbLowerH, skZ0, skZ1, mats.exteriorStucco);
  addBounds(roofGroup, skX1, skX1 + 0.1, yRoof, yRoof + curbLowerH, skZ0, skZ1, mats.exteriorStucco);

  // Corner steel posts + insulated operable winter-seal damper frames & storm louvers (10.17..10.33)
  for (const cx of [skX0 - 0.09, skX1 + 0.01]) {
    for (const cz of [skZ0 - 0.09, skZ1 + 0.01]) {
      addBounds(roofGroup, cx, cx + 0.08, yRoof + curbLowerH, curbTopY, cz, cz + 0.08, mats.aluDark);
    }
  }
  // Operable insulated damper inner seals (recessed behind storm louvers)
  addBounds(roofGroup, skX0 - 0.02, skX0, yRoof + curbLowerH, curbTopY - 0.02, skZ0, skZ1, mats.warmTrim);
  addBounds(roofGroup, skX1, skX1 + 0.02, yRoof + curbLowerH, curbTopY - 0.02, skZ0, skZ1, mats.warmTrim);
  for (const ly of [yRoof + 0.2, yRoof + 0.25, yRoof + 0.3]) {
    addBounds(roofGroup, skX0 - 0.08, skX0 - 0.025, ly, ly + 0.02, skZ0, skZ1, mats.aluDark);
    addBounds(roofGroup, skX1 + 0.025, skX1 + 0.08, ly, ly + 0.02, skZ0, skZ1, mats.aluDark);
    addBounds(roofGroup, skX0, skX1, ly, ly + 0.02, skZ0 - 0.08, skZ0 - 0.025, mats.aluDark);
    addBounds(roofGroup, skX0, skX1, ly, ly + 0.02, skZ1 + 0.025, skZ1 + 0.08, mats.aluDark);
  }

  // Skylight UV Safety Glazing (+10.35 m) & structural cross mullions
  addBounds(
    roofGroup,
    skX0 - 0.16,
    skX1 + 0.16,
    curbTopY - 0.02,
    curbTopY + 0.01,
    skZ0 - 0.16,
    skZ1 + 0.16,
    mats.glassClear,
    false,
    false,
  );
  addBounds(roofGroup, skX0 - 0.17, skX1 + 0.17, curbTopY - 0.03, curbTopY + 0.02, skZ0 - 0.17, skZ0 - 0.13, mats.aluDark);
  addBounds(roofGroup, skX0 - 0.17, skX1 + 0.17, curbTopY - 0.03, curbTopY + 0.02, skZ1 + 0.13, skZ1 + 0.17, mats.aluDark);
  addBounds(roofGroup, skX0 - 0.17, skX0 - 0.13, curbTopY - 0.03, curbTopY + 0.02, skZ0 - 0.13, skZ1 + 0.13, mats.aluDark);
  addBounds(roofGroup, skX1 + 0.13, skX1 + 0.17, curbTopY - 0.03, curbTopY + 0.02, skZ0 - 0.13, skZ1 + 0.13, mats.aluDark);
  addBounds(
    roofGroup,
    skX0 - 0.13,
    skX1 + 0.13,
    curbTopY - 0.03,
    curbTopY + 0.02,
    (skZ0 + skZ1) / 2 - 0.02,
    (skZ0 + skZ1) / 2 + 0.02,
    mats.aluDark,
  );
  addBounds(
    roofGroup,
    (skX0 + skX1) / 2 - 0.02,
    (skX0 + skX1) / 2 + 0.02,
    curbTopY - 0.03,
    curbTopY + 0.02,
    skZ0 - 0.13,
    skZ1 + 0.13,
    mats.aluDark,
  );

  // Tilted 12° South Solar PV Array over Bay 3 Worship Roof (Z = 8.80..11.60, Y = 9.95..10.55)
  const pvGroup = new THREE.Group();
  pvGroup.name = 'solarPvArray';
  const tiltRad = (ELEVATIONS.solarPv.tiltDeg * Math.PI) / 180; // 12 deg
  const pvCenterY = (ELEVATIONS.solarPv.yMin + ELEVATIONS.solarPv.yMax) / 2; // 10.25
  pvGroup.position.set(2.25, pvCenterY, 10.2);
  pvGroup.rotation.x = tiltRad; // Tilted toward South (-Z)

  const panelW = 1.1;
  const panelD = 1.05;
  for (let row = 0; row < 2; row++) {
    const pz = (row - 0.5) * (panelD + 0.08);
    for (let col = 0; col < 3; col++) {
      const px = (col - 1) * (panelW + 0.08);
      addBox(pvGroup, panelW, 0.035, panelD, px, 0, pz, mats.solarFrame);
      addBox(pvGroup, panelW - 0.04, 0.04, panelD - 0.04, px, 0.004, pz, mats.solarCell);
    }
  }
  roofGroup.add(pvGroup);

  for (const sx of [0.85, 2.25, 3.65]) {
    addBounds(roofGroup, sx - 0.03, sx + 0.03, yRoof, 10.02, 9.15, 9.22, mats.solarFrame);
    addBounds(roofGroup, sx - 0.03, sx + 0.03, yRoof, 10.46, 11.15, 11.22, mats.solarFrame);
  }

  // Bay 4 Translucent Laundry Canopy (Z = 11.60..12.80, Y ≈ 9.60) + West Bay 4 Roof Slab (+9.80 m, X = 0.20..2.50, Z = 12.80..14.50)
  for (const rx of [0.22, 1.55, 2.9, 4.22]) {
    addBounds(roofGroup, rx, rx + 0.06, yT3 + 2.74, yT3 + 2.83, 11.6, 12.8, mats.aluDark);
  }
  addBounds(
    roofGroup,
    0.16,
    4.34,
    yT3 + 2.83,
    yT3 + 2.87,
    11.6,
    12.8,
    mats.polycarbonate,
    false,
    true,
  );

  // West portion of Bay 4 technical roof at Y = +10.00 m (East X=2.50..4.30 tank pad lives in floor3Group)
  addBounds(roofGroup, 0.2, 2.5, yRoof - roofThick, yRoof, 12.8, 14.5, mats.exteriorStucco);
  addBounds(roofGroup, 0.0, 4.5, yRoof, yRoof + 0.16, 14.36, 14.5, mats.exteriorStucco);
  addBounds(roofGroup, 0.0, 0.16, yRoof, yRoof + 0.16, 12.8, 14.36, mats.exteriorStucco);
  addBounds(roofGroup, 4.34, 4.5, yRoof, yRoof + 0.16, 12.8, 14.36, mats.exteriorStucco);

  // ============================================================================
  // 5. NEIGHBORS GROUP (West X < 0, East X > 4.50, Street Context)
  // ============================================================================
  const westNeighbor = addBounds(
    neighborsGroup,
    -4.5,
    -0.03,
    -0.2,
    10.2,
    0.0,
    16.0,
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
    9.0,
    -0.2,
    9.5,
    0.0,
    15.6,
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
  // 6. WIND GROUP (V2-A SE Intake -> Bay 2 Open-Riser Atrium + North Rear Void)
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
    // 1. Main SE breeze: South porch (Z=0..1.5) -> T1 Living (Z=1.5..5.0) -> Bay 2 Green Atrium (Z=5.4..7.6) -> +10.15 Skylight East exhaust
    {
      arrows: 6,
      points: [
        new THREE.Vector3(3.35, 1.3, -1.6),
        new THREE.Vector3(2.9, 1.35, 2.6),
        new THREE.Vector3(2.4, 1.55, 5.4),
        new THREE.Vector3(1.55, 2.2, 6.5),
        new THREE.Vector3(1.55, 5.1, 6.5),
        new THREE.Vector3(1.55, 8.4, 6.5),
        new THREE.Vector3(1.65, 10.04, 6.5),
        new THREE.Vector3(2.85, 10.16, 6.5),
      ],
    },
    // 2. SE stream rising straight through Bay 2 open-riser stair treads -> +10.15 Skylight West exhaust
    {
      arrows: 5,
      warm: true,
      points: [
        new THREE.Vector3(2.5, 1.25, 0.8),
        new THREE.Vector3(2.2, 1.4, 4.2),
        new THREE.Vector3(1.25, 2.1, 6.4),
        new THREE.Vector3(1.35, 5.2, 6.6),
        new THREE.Vector3(1.35, 8.6, 6.6),
        new THREE.Vector3(1.25, 10.04, 6.6),
        new THREE.Vector3(0.25, 10.16, 6.6),
      ],
    },
    // 3. Dining & Kitchen -> T1 Rear Garden -> T2 Bay 5 Open Void (X=0.20..2.30) -> Open Sky
    {
      arrows: 4,
      warm: true,
      points: [
        new THREE.Vector3(2.35, 1.45, 9.8),
        new THREE.Vector3(1.75, 1.6, 12.8),
        new THREE.Vector3(1.25, 2.2, 15.15),
        new THREE.Vector3(1.25, 5.5, 15.2),
        new THREE.Vector3(1.25, 9.4, 15.2),
      ],
    },
    // 4. North rear storm louvers (Y > 2.20 m) intake -> Kitchen/Dining cooling
    {
      arrows: 3,
      points: [
        new THREE.Vector3(1.4, 2.75, 16.4),
        new THREE.Vector3(1.5, 2.65, 15.1),
        new THREE.Vector3(1.9, 2.15, 12.2),
        new THREE.Vector3(2.3, 1.85, 9.4),
        new THREE.Vector3(1.75, 3.5, 6.8),
      ],
    },
    // 5. T2 South Balcony & Master -> Bay 2 Center Landing -> Skylight Stack
    {
      arrows: 4,
      points: [
        new THREE.Vector3(3.15, 4.75, -0.8),
        new THREE.Vector3(2.85, 4.8, 2.4),
        new THREE.Vector3(2.45, 4.95, 6.0),
        new THREE.Vector3(1.55, 7.2, 6.5),
        new THREE.Vector3(1.55, 10.02, 6.5),
      ],
    },
    // 6. T2 North Loggia -> PN3 -> Bay 3 East Corridor & Breezeblock -> Bay 2 Skylight Stack
    {
      arrows: 4,
      points: [
        new THREE.Vector3(3.2, 4.75, 16.4),
        new THREE.Vector3(3.15, 4.85, 13.0),
        new THREE.Vector3(3.75, 5.85, 10.2),
        new THREE.Vector3(2.55, 5.2, 7.9),
        new THREE.Vector3(1.6, 7.4, 6.6),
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
