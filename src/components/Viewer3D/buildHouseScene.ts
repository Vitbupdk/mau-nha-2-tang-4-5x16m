import * as THREE from 'three';
import {
  ELEVATIONS,
  HOUSE_SPEC,
  SKYLIGHT,
  STAIRS,
  type FloorId,
  type StairFlightSpec,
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
 * Helper to place a box by exact min/max bounds [x0..x1, y0..y1, z0..z1].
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
  const w = Math.max(0.005, x1 - x0);
  const h = Math.max(0.005, y1 - y0);
  const d = Math.max(0.005, z1 - z0);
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
 * Builds a wall segment with a rectangular opening (door or window) along X.
 */
function addWallXWithOpening(
  parent: THREE.Object3D,
  x0: number,
  x1: number,
  z0: number,
  z1: number,
  yBase: number,
  wallH: number,
  openX0: number,
  openX1: number,
  openY0: number,
  openY1: number,
  wallMat: THREE.Material,
  frameMat?: THREE.Material,
  glassMat?: THREE.Material,
): void {
  const yTop = yBase + wallH;
  const oy0 = yBase + openY0;
  const oy1 = yBase + openY1;

  // Left solid section
  if (openX0 > x0 + 0.01) {
    addBounds(parent, x0, openX0, yBase, yTop, z0, z1, wallMat);
  }
  // Right solid section
  if (x1 > openX1 + 0.01) {
    addBounds(parent, openX1, x1, yBase, yTop, z0, z1, wallMat);
  }
  // Lintel above opening
  if (yTop > oy1 + 0.01) {
    addBounds(parent, openX0, openX1, oy1, yTop, z0, z1, wallMat);
  }
  // Sill below opening (for windows)
  if (oy0 > yBase + 0.01) {
    addBounds(parent, openX0, openX1, yBase, oy0, z0, z1, wallMat);
  }

  // Optional window/door frame & glazing
  const zMid = (z0 + z1) / 2;
  if (frameMat) {
    const fThick = 0.04;
    addBounds(parent, openX0, openX0 + fThick, oy0, oy1, zMid - 0.03, zMid + 0.03, frameMat);
    addBounds(parent, openX1 - fThick, openX1, oy0, oy1, zMid - 0.03, zMid + 0.03, frameMat);
    addBounds(parent, openX0, openX1, oy1 - fThick, oy1, zMid - 0.03, zMid + 0.03, frameMat);
    if (openY0 > 0.05) {
      addBounds(parent, openX0, openX1, oy0, oy0 + fThick, zMid - 0.03, zMid + 0.03, frameMat);
    }
  }
  if (glassMat) {
    addBounds(
      parent,
      openX0 + 0.04,
      openX1 - 0.04,
      oy0 + 0.02,
      oy1 - 0.04,
      zMid - 0.008,
      zMid + 0.008,
      glassMat,
      false,
      false,
    );
  }
}

/**
 * Builds a wall segment with a rectangular opening (door or window) along Z.
 */
function addWallZWithOpening(
  parent: THREE.Object3D,
  x0: number,
  x1: number,
  z0: number,
  z1: number,
  yBase: number,
  wallH: number,
  openZ0: number,
  openZ1: number,
  openY0: number,
  openY1: number,
  wallMat: THREE.Material,
  frameMat?: THREE.Material,
): void {
  const yTop = yBase + wallH;
  const oy0 = yBase + openY0;
  const oy1 = yBase + openY1;

  if (openZ0 > z0 + 0.01) {
    addBounds(parent, x0, x1, yBase, yTop, z0, openZ0, wallMat);
  }
  if (z1 > openZ1 + 0.01) {
    addBounds(parent, x0, x1, yBase, yTop, openZ1, z1, wallMat);
  }
  if (yTop > oy1 + 0.01) {
    addBounds(parent, x0, x1, oy1, yTop, openZ0, openZ1, wallMat);
  }
  if (oy0 > yBase + 0.01) {
    addBounds(parent, x0, x1, yBase, oy0, openZ0, openZ1, wallMat);
  }

  if (frameMat) {
    const xMid = (x0 + x1) / 2;
    const f = 0.04;
    addBounds(parent, xMid - 0.03, xMid + 0.03, oy0, oy1, openZ0, openZ0 + f, frameMat);
    addBounds(parent, xMid - 0.03, xMid + 0.03, oy0, oy1, openZ1 - f, openZ1, frameMat);
    addBounds(parent, xMid - 0.03, xMid + 0.03, oy1 - f, oy1, openZ0, openZ1, frameMat);
  }
}

/**
 * Builds a straight 2-flight stair (0 winders) with 10mm glass railing and slim wood handrail.
 * West flight rises South -> North to landing; East flight rises North -> South to upper floor.
 */
function buildStairFlight(
  parent: THREE.Object3D,
  spec: StairFlightSpec,
  baseY: number,
  treadMat: THREE.Material,
  stringerMat: THREE.Material,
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
    zStart,
    zEnd,
  } = spec;

  const westX0 = xStart;
  const westX1 = xStart + westFlightWidthM;
  const gapMidX = westX1 + railingGapM / 2;
  const eastX0 = westX1 + railingGapM;
  const eastX1 = Math.min(xEnd, eastX0 + eastFlightWidthM);
  const landingZ0 = zStart + treadsPerFlight * treadDepthM;

  // West flight: treadsPerFlight steps rising from zStart toward landingZ0
  for (let i = 0; i < treadsPerFlight; i++) {
    const stepTopY = baseY + (i + 1) * riserHeightM;
    const stepZ0 = zStart + i * treadDepthM;
    const stepZ1 = stepZ0 + treadDepthM;
    // Riser/structural body + warm oak tread cap
    addBounds(parent, westX0, westX1, stepTopY - riserHeightM, stepTopY - 0.03, stepZ0, stepZ1, stringerMat);
    addBounds(parent, westX0, westX1, stepTopY - 0.03, stepTopY, stepZ0 - 0.01, stepZ1, treadMat);
  }

  // Mid-landing at North end
  const landingTopY = baseY + treadsPerFlight * riserHeightM;
  addBounds(
    parent,
    westX0,
    eastX1,
    landingTopY - 0.16,
    landingTopY - 0.03,
    landingZ0,
    zEnd,
    stringerMat,
  );
  addBounds(
    parent,
    westX0,
    eastX1,
    landingTopY - 0.03,
    landingTopY,
    landingZ0,
    zEnd,
    treadMat,
  );

  // East flight: treadsPerFlight steps rising from landingZ0 back toward zStart
  // Plus final riser from last tread (at zStart) onto upper floor slab
  for (let i = 0; i < treadsPerFlight; i++) {
    const stepIndex = treadsPerFlight + 1 + i; // 11..20 (or 10..18)
    const stepTopY = baseY + stepIndex * riserHeightM;
    const stepZ1 = landingZ0 - i * treadDepthM;
    const stepZ0 = stepZ1 - treadDepthM;
    addBounds(parent, eastX0, eastX1, stepTopY - riserHeightM, stepTopY - 0.03, stepZ0, stepZ1, stringerMat);
    addBounds(parent, eastX0, eastX1, stepTopY - 0.03, stepTopY, stepZ0, stepZ1 + 0.01, treadMat);
  }

  // Sloped glass center railing + wood handrail along both flights
  const railH = 0.9;
  const glassThick = spec.railingGlassThicknessMm / 1000;

  // Helper to place a sloped panel & handrail from (zA, yA) to (zB, yB)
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

  addSlopedRailing(gapMidX, zStart, baseY + riserHeightM, landingZ0, landingTopY);
  addSlopedRailing(
    eastX0 - 0.012,
    landingZ0,
    landingTopY + riserHeightM,
    zStart,
    baseY + spec.risers * riserHeightM,
  );
  // Turnaround glass cap at landing center
  addBounds(
    parent,
    gapMidX - glassThick / 2,
    gapMidX + glassThick / 2,
    landingTopY,
    landingTopY + railH,
    landingZ0,
    landingZ0 + 0.35,
    glassMat,
    false,
    false,
  );
  addBounds(
    parent,
    gapMidX - 0.022,
    gapMidX + 0.022,
    landingTopY + railH,
    landingTopY + railH + 0.04,
    landingZ0,
    landingZ0 + 0.36,
    handrailMat,
  );
}

/**
 * Builds an arched concrete/stucco facade frame at Z = 0..0.22 for the T2 balcony.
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
  const archSpringY = 2.05;
  const archRadiusX = (archSpanRight - archSpanLeft) / 2; // 1.97
  const archCenterX = (archSpanLeft + archSpanRight) / 2; // 2.25
  const archRadiusY = 1.02;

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

  // Subtle decorative arch trim ring on South face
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
 * Builds the complete architectural 3D house scene driven by HOUSE_SPEC.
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

  // Architectural Material Palette (mapped from MATERIAL_PALETTE & houseSpec)
  const matExteriorStucco = makeMat('#f1ece1', { roughness: 0.78 });
  const matInteriorWall = makeMat('#ece5d8', { roughness: 0.76 });
  const matWarmTrim = makeMat('#dfd5c3', { roughness: 0.65 });
  const matSlabConcrete = makeMat('#9ca3af', { roughness: 0.88 });
  const matSidewalk = makeMat('#94a3b8', { roughness: 0.9 });
  const matPorchTile = makeMat('#8d99a6', { roughness: 0.82 });
  const matMarbleFloor = makeMat('#b8bec5', { roughness: 0.35, metalness: 0.05 });
  const matWoodFloor = makeMat('#c7c2b8', { roughness: 0.58 });
  const matTerraceTile = makeMat('#a8a29e', { roughness: 0.75 });
  const matWetTile = makeMat('#94a3b8', { roughness: 0.45 });
  const matCourtyardGround = makeMat('#7f8a7d', { roughness: 0.92 });
  const matOakTread = makeMat('#b48a60', { roughness: 0.52 });
  const matStairStringer = makeMat('#e2dbd0', { roughness: 0.68 });
  const matAluDark = makeMat('#27303f', { roughness: 0.38, metalness: 0.65 });
  const matSunLouver = makeMat('#92623a', { roughness: 0.5, metalness: 0.2 });
  const matGlassClear = makeMat('#bae6fd', {
    roughness: 0.08,
    metalness: 0.15,
    transparent: true,
    opacity: 0.3,
    depthWrite: false,
  });
  const matGlassRailing = makeMat('#cbd5e1', {
    roughness: 0.1,
    metalness: 0.15,
    transparent: true,
    opacity: 0.34,
    depthWrite: false,
  });
  const matPolycarbonate = makeMat('#e0f2fe', {
    roughness: 0.25,
    metalness: 0.05,
    transparent: true,
    opacity: 0.28,
    depthWrite: false,
  });
  const matSolarCell = makeMat('#172554', { roughness: 0.22, metalness: 0.55 });
  const matSolarFrame = makeMat('#cbd5e1', { roughness: 0.32, metalness: 0.75 });
  const matNeighbor = makeMat('#cbd5e1', {
    roughness: 0.85,
    metalness: 0.05,
    transparent: true,
    opacity: 0.26,
    depthWrite: false,
  });
  const matStreet = makeMat('#64748b', { roughness: 0.95 });
  const matGroundBase = makeMat('#d6d3cd', { roughness: 0.95 });

  // ============================================================================
  // 1. FLOOR 1 GROUP (Sidewalk -0.20, T1 Slab 0.00, Walls, Doors, T1->T2 Stair)
  // ============================================================================
  const yT1 = ELEVATIONS.t1.y; // 0.00
  const hT1 = ELEVATIONS.t1.floorToFloorHeight ?? 3.6; // 3.60

  // Sidewalk & entry step (-0.20 .. 0.00)
  addBounds(floor1Group, 0.0, 4.5, ELEVATIONS.sidewalk.y, -0.05, -2.2, 0.0, matSidewalk);
  // Threshold step up from sidewalk to porch
  addBounds(floor1Group, 0.2, 4.3, -0.1, 0.0, -0.35, 0.0, matPorchTile);

  // T1 structural slab base & zone finishes
  addBounds(floor1Group, 0.0, 4.5, -0.2, -0.03, 0.0, 16.0, matSlabConcrete);
  // Porch finish (Z = 0.00..1.50)
  addBounds(floor1Group, 0.2, 4.3, -0.03, yT1, 0.0, 1.5, matPorchTile);
  // Living + Dining + Stair Core + Kitchen marble floor (Z = 1.50..14.50)
  addBounds(floor1Group, 0.2, 4.3, -0.03, yT1, 1.5, 14.5, matMarbleFloor);
  // Rear courtyard (X = 0.20..2.70, Z = 14.50..15.80)
  addBounds(floor1Group, 0.2, 2.7, -0.04, yT1 - 0.02, 14.5, 15.8, matCourtyardGround);
  // Rear WC floor (X = 2.70..4.30, Z = 14.50..15.80)
  addBounds(floor1Group, 2.7, 4.3, -0.03, yT1, 14.5, 15.8, matWetTile);

  // T1 Exterior Walls: West (0.00..0.20), East (4.30..4.50), Rear (Z=15.80..16.00)
  addBounds(floor1Group, 0.0, 0.2, yT1, yT1 + hT1, 0.0, 16.0, matExteriorStucco);
  addBounds(floor1Group, 4.3, 4.5, yT1, yT1 + hT1, 0.0, 16.0, matExteriorStucco);
  addBounds(floor1Group, 0.2, 4.3, yT1, yT1 + hT1, 15.8, 16.0, matExteriorStucco);

  // T1 South Storefront Entrance (Z = 1.46..1.54): wide 4-panel glass sliding entrance + transom
  addWallXWithOpening(
    floor1Group,
    0.2,
    4.3,
    1.45,
    1.56,
    yT1,
    hT1,
    0.3,
    4.2,
    0.0,
    2.85,
    matExteriorStucco,
    matAluDark,
    matGlassClear,
  );
  // Storefront mullions
  for (const mx of [1.55, 2.95]) {
    addBounds(floor1Group, mx - 0.02, mx + 0.02, yT1, yT1 + 2.85, 1.48, 1.53, matAluDark);
  }

  // T1 Kitchen-to-Rear-Courtyard glazed slider (Z = 14.44..14.50, X = 0.20..2.70)
  addWallXWithOpening(
    floor1Group,
    0.2,
    2.7,
    14.42,
    14.5,
    yT1,
    hT1,
    0.35,
    2.55,
    0.0,
    2.55,
    matInteriorWall,
    matAluDark,
    matGlassClear,
  );
  addBounds(floor1Group, 1.43, 1.47, yT1, yT1 + 2.55, 14.44, 14.49, matAluDark);

  // T1 Rear WC partitions (CR-02: door opens West into rear courtyard, NOT into kitchen!)
  addBounds(floor1Group, 2.7, 4.3, yT1, yT1 + 3.1, 14.5, 14.61, matInteriorWall); // w-t1-wc-south
  addWallZWithOpening(
    floor1Group,
    2.7,
    2.81,
    14.61,
    15.8,
    yT1,
    3.1,
    14.85,
    15.6,
    0.0,
    2.1,
    matInteriorWall,
    matWarmTrim,
  ); // w-t1-wc-west

  // T1 -> T2 Stair (21 steps, 10mm glass railing + slim wood handrail)
  buildStairFlight(
    floor1Group,
    STAIRS.t1ToT2,
    yT1,
    matOakTread,
    matStairStringer,
    matGlassRailing,
    matOakTread,
  );

  // ============================================================================
  // 2. FLOOR 2 GROUP (T2 Slab +3.60, Arched Balcony, Louvers, Walls, T2->T3 Stair)
  // ============================================================================
  const yT2 = ELEVATIONS.t2.y; // 3.60
  const hT2 = ELEVATIONS.t2.floorToFloorHeight ?? 3.4; // 3.40
  const slabT2 = 0.16;

  // T2 Slab split cleanly around stairwell/skylight void (X=0.20..2.05, Z=8.10..11.50)
  // Bay 1..2 South slab (X=0.00..4.50, Z=0.00..8.10)
  addBounds(floor2Group, 0.0, 4.5, yT2 - slabT2, yT2 - 0.02, 0.0, 8.1, matSlabConcrete);
  // Balcony tile (Z=0.00..1.20)
  addBounds(floor2Group, 0.2, 4.3, yT2 - 0.02, yT2, 0.0, 1.2, matTerraceTile);
  // Master + PN2 + East corridor wood floor (Z=1.20..8.10)
  addBounds(floor2Group, 0.2, 4.3, yT2 - 0.02, yT2, 1.2, 8.1, matWoodFloor);
  // Master WC wet tile
  addBounds(floor2Group, 2.46, 4.3, yT2 - 0.02, yT2 + 0.005, 2.0, 4.0, matWetTile);

  // Bay 3 East slab beside stairwell (X=2.05..4.50, Z=8.10..11.50)
  addBounds(floor2Group, 2.05, 4.5, yT2 - slabT2, yT2 - 0.02, 8.1, 11.5, matSlabConcrete);
  addBounds(floor2Group, 2.05, 3.15, yT2 - 0.02, yT2, 8.1, 11.5, matWoodFloor);
  addBounds(floor2Group, 3.15, 4.3, yT2 - 0.02, yT2, 8.1, 11.5, matWetTile);

  // Bay 4..5 North slab (X=0.00..4.50, Z=11.50..16.00)
  addBounds(floor2Group, 0.0, 4.5, yT2 - slabT2, yT2 - 0.02, 11.5, 16.0, matSlabConcrete);
  addBounds(floor2Group, 0.2, 4.3, yT2 - 0.02, yT2, 11.5, 14.5, matWoodFloor);
  addBounds(floor2Group, 0.2, 4.3, yT2 - 0.02, yT2, 14.5, 16.0, matTerraceTile);

  // T2 Exterior West & East Walls (X=0..0.20, X=4.30..4.50, Z=0..16.00)
  addBounds(floor2Group, 0.0, 0.2, yT2, yT2 + hT2, 0.0, 16.0, matExteriorStucco);
  addBounds(floor2Group, 4.3, 4.5, yT2, yT2 + hT2, 0.0, 16.0, matExteriorStucco);

  // Signature T2 Arched Front Balcony Portal (Z=0.00..0.22)
  buildArchedBalconyPortal(floor2Group, yT2, hT2, matExteriorStucco, matWarmTrim);

  // T2 Front Balcony Glass Railing
  addBounds(floor2Group, 0.24, 4.26, yT2, yT2 + 1.0, 0.16, 0.18, matGlassRailing, false, false);
  addBounds(floor2Group, 0.24, 4.26, yT2 + 1.0, yT2 + 1.04, 0.14, 0.2, matAluDark);

  // West-South Vertical Wood/Alu Sun Louvers on Balcony (X=0.34..1.72, blocking afternoon sun)
  const louverCount = 9;
  for (let i = 0; i < louverCount; i++) {
    const lx = 0.38 + i * 0.16;
    // Follow the arch curve height cleanly at lx
    const dx = lx - 2.25;
    const archTopAtX = 2.05 + 1.02 * Math.sqrt(Math.max(0.05, 1 - (dx / 1.97) ** 2));
    const louverH = Math.max(0.6, archTopAtX - 0.15);
    const louver = new THREE.Mesh(new THREE.BoxGeometry(0.04, louverH, 0.15), matSunLouver);
    louver.position.set(lx, yT2 + louverH / 2 + 0.05, 0.13);
    louver.rotation.y = 0.28; // Angled toward West-South to intercept late afternoon rays
    louver.castShadow = true;
    louver.receiveShadow = true;
    floor2Group.add(louver);
  }

  // T2 Master Bedroom South Facade (Z = 1.20)
  addWallXWithOpening(
    floor2Group,
    0.2,
    4.3,
    1.15,
    1.26,
    yT2,
    hT2,
    0.45,
    3.95,
    0.0,
    2.55,
    matExteriorStucco,
    matAluDark,
    matGlassClear,
  );
  addBounds(floor2Group, 1.85, 1.89, yT2, yT2 + 2.55, 1.17, 1.23, matAluDark);

  // T2 Master En-Suite WC partitions (Z = 2.00..4.05, X = 2.35..4.30)
  addBounds(floor2Group, 2.35, 2.46, yT2, yT2 + hT2, 2.0, 4.05, matInteriorWall); // w-t2-master-wc-west
  addBounds(floor2Group, 2.46, 4.3, yT2, yT2 + hT2, 2.0, 2.11, matInteriorWall); // w-t2-master-wc-south
  addWallXWithOpening(
    floor2Group,
    2.46,
    4.3,
    3.94,
    4.05,
    yT2,
    hT2,
    2.65,
    3.4,
    0.0,
    2.1,
    matInteriorWall,
    matWarmTrim,
  ); // w-t2-master-wc-north

  // T2 Bay 1-2 partition (Z = 5.10, X = 0.20..3.30, leaving East corridor X = 3.30..4.30 OPEN!)
  addBounds(floor2Group, 0.2, 3.3, yT2, yT2 + hT2, 5.1, 5.21, matInteriorWall);
  // T2 PN2 <-> East Corridor partition (X = 3.19..3.30, Z = 5.21..7.99)
  addBounds(floor2Group, 3.19, 3.3, yT2, yT2 + hT2, 5.21, 7.99, matInteriorWall);

  // T2 Bay 2-3 partition (Z = 7.99..8.10, X = 0.20..3.30): PN2 skylight window + door to landing
  // Window X = 0.45..1.85, Door X = 2.15..2.95
  addBounds(floor2Group, 0.2, 0.45, yT2, yT2 + hT2, 7.99, 8.1, matInteriorWall);
  addBounds(floor2Group, 0.45, 1.85, yT2, yT2 + 0.9, 7.99, 8.1, matInteriorWall);
  addBounds(floor2Group, 0.45, 1.85, yT2 + 2.35, yT2 + hT2, 7.99, 8.1, matInteriorWall);
  addBounds(floor2Group, 0.45, 1.85, yT2 + 0.9, yT2 + 2.35, 8.03, 8.06, matGlassClear, false, false);
  addBounds(floor2Group, 1.85, 2.15, yT2, yT2 + hT2, 7.99, 8.1, matInteriorWall);
  addBounds(floor2Group, 2.15, 2.95, yT2 + 2.15, yT2 + hT2, 7.99, 8.1, matInteriorWall);
  addBounds(floor2Group, 2.95, 3.3, yT2, yT2 + hT2, 7.99, 8.1, matInteriorWall);

  // T2 Core East WC partition (X = 3.04..3.15, Z = 9.10..11.45):
  // Open to landing at Z = 9.10..9.75 (dry lavabo alcove), enclosed WC door at Z = 10.05..10.80
  addBounds(floor2Group, 3.04, 3.15, yT2 + 2.4, yT2 + hT2, 9.1, 9.75, matInteriorWall); // header over dry lavabo
  addWallZWithOpening(
    floor2Group,
    3.04,
    3.15,
    9.75,
    11.45,
    yT2,
    hT2,
    10.05,
    10.8,
    0.0,
    2.1,
    matInteriorWall,
    matWarmTrim,
  );
  // T2 Dry Lavabo <-> Enclosed WC divider (Z = 9.75..9.86, X = 3.15..4.30)
  addBounds(floor2Group, 3.15, 4.3, yT2, yT2 + hT2, 9.75, 9.86, matInteriorWall);

  // T2 Bay 3-4 partition (Z = 11.39..11.50, X = 0.20..4.30): PN3 door at X = 2.15..3.00
  addWallXWithOpening(
    floor2Group,
    0.2,
    4.3,
    11.39,
    11.5,
    yT2,
    hT2,
    2.15,
    3.0,
    0.0,
    2.15,
    matInteriorWall,
    matWarmTrim,
  );

  // T2 Bay 4-5 partition (Z = 14.39..14.50, X = 0.20..4.30): PN3 glass sliding door to rear loggia
  addWallXWithOpening(
    floor2Group,
    0.2,
    4.3,
    14.39,
    14.5,
    yT2,
    hT2,
    0.55,
    3.75,
    0.0,
    2.45,
    matExteriorStucco,
    matAluDark,
    matGlassClear,
  );
  addBounds(floor2Group, 2.13, 2.17, yT2, yT2 + 2.45, 14.42, 14.47, matAluDark);

  // T2 Rear Loggia parapet + glass railing (Z = 15.88..16.00)
  addBounds(floor2Group, 0.2, 4.3, yT2, yT2 + 0.45, 15.84, 16.0, matExteriorStucco);
  addBounds(floor2Group, 0.2, 4.3, yT2 + 0.45, yT2 + 1.05, 15.9, 15.92, matGlassRailing, false, false);
  addBounds(floor2Group, 0.2, 4.3, yT2 + 1.05, yT2 + 1.09, 15.88, 15.94, matAluDark);

  // T2 Stairwell open-side guardrail along X = 2.05 (leaving Z = 8.10..8.95 open for stair step-off)
  addBounds(floor2Group, 2.03, 2.05, yT2, yT2 + 0.92, 8.95, 11.45, matGlassRailing, false, false);
  addBounds(floor2Group, 2.01, 2.07, yT2 + 0.92, yT2 + 0.96, 8.95, 11.45, matOakTread);

  // T2 -> T3 Stair (19 steps)
  buildStairFlight(
    floor2Group,
    STAIRS.t2ToT3,
    yT2,
    matOakTread,
    matStairStringer,
    matGlassRailing,
    matOakTread,
  );

  // ============================================================================
  // 3. FLOOR 3 GROUP (T3/Tum Slab +7.00, Terrace + Pergola, Worship, Laundry)
  // ============================================================================
  const yT3 = ELEVATIONS.t3.y; // 7.00
  const hT3 = ELEVATIONS.t3.floorToFloorHeight ?? 3.0; // 3.00
  const slabT3 = 0.16;

  // T3 Slab with stairwell/skylight void (X=0.20..2.05, Z=8.10..11.50) and NO slab in Bay 5 (Z=14.50..16.00)
  addBounds(floor3Group, 0.0, 4.5, yT3 - slabT3, yT3 - 0.02, 0.0, 8.1, matSlabConcrete);
  addBounds(floor3Group, 0.2, 4.3, yT3 - 0.02, yT3, 0.0, 5.1, matTerraceTile); // Front terrace
  addBounds(floor3Group, 0.2, 4.3, yT3 - 0.02, yT3, 5.1, 8.1, matWoodFloor); // Worship + corridor

  addBounds(floor3Group, 2.05, 4.5, yT3 - slabT3, yT3 - 0.02, 8.1, 11.5, matSlabConcrete);
  addBounds(floor3Group, 2.05, 4.3, yT3 - 0.02, yT3, 8.1, 11.5, matWoodFloor); // Tum hall

  addBounds(floor3Group, 0.0, 4.5, yT3 - slabT3, yT3 - 0.02, 11.5, 14.5, matSlabConcrete);
  addBounds(floor3Group, 0.2, 4.3, yT3 - 0.02, yT3, 11.5, 14.5, matTerraceTile); // Laundry terrace

  // T3 Front Terrace parapet & glass railing (Z = 0.00..0.20)
  addBounds(floor3Group, 0.0, 4.5, yT3, yT3 + 0.38, 0.0, 0.2, matExteriorStucco);
  addBounds(floor3Group, 0.2, 4.3, yT3 + 0.38, yT3 + 1.05, 0.08, 0.1, matGlassRailing, false, false);
  addBounds(floor3Group, 0.2, 4.3, yT3 + 1.05, yT3 + 1.09, 0.06, 0.12, matAluDark);

  // T3 West & East walls:
  // Terrace zone (Z=0.00..5.10): 1.05m parapet walls
  addBounds(floor3Group, 0.0, 0.2, yT3, yT3 + 1.05, 0.2, 5.1, matExteriorStucco);
  addBounds(floor3Group, 4.3, 4.5, yT3, yT3 + 1.05, 0.2, 5.1, matExteriorStucco);
  // Worship + Stair core zone (Z=5.10..11.50): full 3.00m walls
  addBounds(floor3Group, 0.0, 0.2, yT3, yT3 + hT3, 5.1, 11.5, matExteriorStucco);
  addBounds(floor3Group, 4.3, 4.5, yT3, yT3 + hT3, 5.1, 11.5, matExteriorStucco);
  // Laundry zone (Z=11.50..14.50): 2.65m side walls supporting translucent laundry canopy
  addBounds(floor3Group, 0.0, 0.2, yT3, yT3 + 2.65, 11.5, 14.5, matExteriorStucco);
  addBounds(floor3Group, 4.3, 4.5, yT3, yT3 + 2.65, 11.5, 14.5, matExteriorStucco);

  // T3 Terrace Wooden/Steel Pergola (Z = 0.45..4.85, Y = yT3 + 2.68)
  const pergY = yT3 + 2.68;
  for (const px of [0.18, 4.24]) {
    for (const pz of [0.55, 4.85]) {
      addBounds(floor3Group, px, px + 0.08, yT3 + 1.05, pergY, pz, pz + 0.08, matAluDark);
    }
    addBounds(floor3Group, px, px + 0.08, pergY, pergY + 0.12, 0.45, 5.05, matAluDark);
  }
  const slatCount = 11;
  for (let i = 0; i < slatCount; i++) {
    const sz = 0.65 + i * 0.4;
    addBounds(floor3Group, 0.16, 4.34, pergY + 0.12, pergY + 0.22, sz, sz + 0.07, matSunLouver);
  }

  // T3 Worship Room partitions (Bay 2: Z = 5.10..8.10, X = 0.20..3.30; East corridor X = 3.30..4.30 OPEN)
  addWallXWithOpening(
    floor3Group,
    0.2,
    3.3,
    5.1,
    5.21,
    yT3,
    hT3,
    0.85,
    2.55,
    0.15,
    2.35,
    matExteriorStucco,
    matSunLouver,
    matGlassClear,
  ); // w-t3-bay1-2
  addWallZWithOpening(
    floor3Group,
    3.19,
    3.3,
    5.21,
    7.99,
    yT3,
    hT3,
    5.55,
    6.45,
    0.0,
    2.15,
    matInteriorWall,
    matSunLouver,
  ); // w-t3-worship-corridor (door from East corridor so altar stays backed against solid North wall)
  addBounds(floor3Group, 0.2, 3.3, yT3, yT3 + hT3, 7.99, 8.1, matInteriorWall); // w-t3-bay2-3

  // T3 Stairwell guardrail along X = 2.05
  addBounds(floor3Group, 2.03, 2.05, yT3, yT3 + 0.92, 8.95, 11.45, matGlassRailing, false, false);
  addBounds(floor3Group, 2.01, 2.07, yT3 + 0.92, yT3 + 0.96, 8.95, 11.45, matOakTread);

  // T3 Tum Hall <-> Covered Laundry glazed wall (Z = 11.45..11.55)
  addWallXWithOpening(
    floor3Group,
    0.2,
    4.3,
    11.45,
    11.55,
    yT3,
    hT3,
    2.15,
    3.45,
    0.0,
    2.25,
    matExteriorStucco,
    matAluDark,
    matGlassClear,
  );

  // T3 Rear Laundry parapet overlooking open vertical shaft (Z = 14.38..14.50)
  addBounds(floor3Group, 0.2, 4.3, yT3, yT3 + 0.95, 14.38, 14.5, matExteriorStucco);
  // Laundry translucent canopy roof & steel rafters (Z = 11.50..14.50, Y ≈ 9.68)
  for (const rx of [0.22, 1.55, 2.9, 4.22]) {
    addBounds(floor3Group, rx, rx + 0.06, yT3 + 2.65, yT3 + 2.74, 11.5, 14.55, matAluDark);
  }
  addBounds(
    floor3Group,
    0.15,
    4.35,
    yT3 + 2.74,
    yT3 + 2.78,
    11.5,
    14.55,
    matPolycarbonate,
    false,
    true,
  );

  // ============================================================================
  // 4. ROOF GROUP (Tum Roof Slab +10.00, Raised Skylight +10.35, 12° Solar PV)
  // ============================================================================
  const yRoof = ELEVATIONS.tumRoof.y; // 10.00
  const roofThick = 0.18;

  // Tum Roof Slab covering Bay 2 & Bay 3 (Z = 5.10..11.50) with SKYLIGHT cutout (X=0.65..2.05, Z=8.50..10.50)
  // South section (Z = 5.10..8.50)
  addBounds(roofGroup, 0.0, 4.5, yRoof - roofThick, yRoof, 5.1, 8.5, matExteriorStucco);
  // North section (Z = 10.50..11.50)
  addBounds(roofGroup, 0.0, 4.5, yRoof - roofThick, yRoof, 10.5, 11.5, matExteriorStucco);
  // West strip beside skylight (X = 0.00..0.65, Z = 8.50..10.50)
  addBounds(roofGroup, 0.0, SKYLIGHT.xStart, yRoof - roofThick, yRoof, SKYLIGHT.zStart, SKYLIGHT.zEnd, matExteriorStucco);
  // East strip beside skylight (X = 2.05..4.50, Z = 8.50..10.50)
  addBounds(roofGroup, SKYLIGHT.xEnd, 4.5, yRoof - roofThick, yRoof, SKYLIGHT.zStart, SKYLIGHT.zEnd, matExteriorStucco);

  // Low roof perimeter parapets
  addBounds(roofGroup, 0.0, 4.5, yRoof, yRoof + 0.22, 5.1, 5.26, matExteriorStucco);
  addBounds(roofGroup, 0.0, 4.5, yRoof, yRoof + 0.22, 11.34, 11.5, matExteriorStucco);
  addBounds(roofGroup, 0.0, 0.16, yRoof, yRoof + 0.22, 5.26, 11.34, matExteriorStucco);
  addBounds(roofGroup, 4.34, 4.5, yRoof, yRoof + 0.22, 5.26, 11.34, matExteriorStucco);

  // Raised Skylight Curb (+0.35m -> Y = 10.00..10.35) + Hot-air exhaust louvers + UV Glass
  const skX0 = SKYLIGHT.xStart;
  const skX1 = SKYLIGHT.xEnd;
  const skZ0 = SKYLIGHT.zStart;
  const skZ1 = SKYLIGHT.zEnd;
  const curbLowerH = 0.18;
  const curbTopY = yRoof + SKYLIGHT.curbHeightM; // 10.35

  // Lower solid waterproof concrete curb
  addBounds(roofGroup, skX0 - 0.1, skX1 + 0.1, yRoof, yRoof + curbLowerH, skZ0 - 0.1, skZ0, matExteriorStucco);
  addBounds(roofGroup, skX0 - 0.1, skX1 + 0.1, yRoof, yRoof + curbLowerH, skZ1, skZ1 + 0.1, matExteriorStucco);
  addBounds(roofGroup, skX0 - 0.1, skX0, yRoof, yRoof + curbLowerH, skZ0, skZ1, matExteriorStucco);
  addBounds(roofGroup, skX1, skX1 + 0.1, yRoof, yRoof + curbLowerH, skZ0, skZ1, matExteriorStucco);

  // Corner posts up to 10.35 + Hot-air exhaust louver blades between 10.18 and 10.33
  for (const cx of [skX0 - 0.09, skX1 + 0.01]) {
    for (const cz of [skZ0 - 0.09, skZ1 + 0.01]) {
      addBounds(roofGroup, cx, cx + 0.08, yRoof + curbLowerH, curbTopY, cz, cz + 0.08, matAluDark);
    }
  }
  for (const ly of [yRoof + 0.21, yRoof + 0.26, yRoof + 0.31]) {
    // East & West exhaust louvers
    addBounds(roofGroup, skX0 - 0.06, skX0 - 0.02, ly, ly + 0.02, skZ0, skZ1, matAluDark);
    addBounds(roofGroup, skX1 + 0.02, skX1 + 0.06, ly, ly + 0.02, skZ0, skZ1, matAluDark);
    // North & South exhaust louvers
    addBounds(roofGroup, skX0, skX1, ly, ly + 0.02, skZ0 - 0.06, skZ0 - 0.02, matAluDark);
    addBounds(roofGroup, skX0, skX1, ly, ly + 0.02, skZ1 + 0.02, skZ1 + 0.06, matAluDark);
  }

  // Skylight Glazing (+10.35m) with overhang & mullions
  addBounds(
    roofGroup,
    skX0 - 0.16,
    skX1 + 0.16,
    curbTopY - 0.02,
    curbTopY + 0.01,
    skZ0 - 0.16,
    skZ1 + 0.16,
    matGlassClear,
    false,
    false,
  );
  // Aluminum perimeter & cross mullions
  addBounds(roofGroup, skX0 - 0.17, skX1 + 0.17, curbTopY - 0.03, curbTopY + 0.02, skZ0 - 0.17, skZ0 - 0.13, matAluDark);
  addBounds(roofGroup, skX0 - 0.17, skX1 + 0.17, curbTopY - 0.03, curbTopY + 0.02, skZ1 + 0.13, skZ1 + 0.17, matAluDark);
  addBounds(roofGroup, skX0 - 0.17, skX0 - 0.13, curbTopY - 0.03, curbTopY + 0.02, skZ0 - 0.13, skZ1 + 0.13, matAluDark);
  addBounds(roofGroup, skX1 + 0.13, skX1 + 0.17, curbTopY - 0.03, curbTopY + 0.02, skZ0 - 0.13, skZ1 + 0.13, matAluDark);
  addBounds(roofGroup, skX0 - 0.13, skX1 + 0.13, curbTopY - 0.03, curbTopY + 0.02, (skZ0 + skZ1) / 2 - 0.02, (skZ0 + skZ1) / 2 + 0.02, matAluDark);

  // Tilted 12° South Solar PV Array over Worship Room (Bay 2: Z = 5.35..7.85, Y = 10.15..10.75)
  const pvGroup = new THREE.Group();
  pvGroup.name = 'solarPvArray';
  const tiltRad = (ELEVATIONS.solarPv.tiltDeg * Math.PI) / 180; // 12 deg
  const pvCenterY = (ELEVATIONS.solarPv.yMin + ELEVATIONS.solarPv.yMax) / 2; // 10.45
  pvGroup.position.set(2.25, pvCenterY, 6.6);
  // Tilt downward toward South (-Z): positive rotation around X lowers -Z and raises +Z
  pvGroup.rotation.x = tiltRad;

  // 2 rows x 3 columns of monocrystalline panels
  const panelW = 1.1;
  const panelD = 1.05;
  for (let row = 0; row < 2; row++) {
    const pz = (row - 0.5) * (panelD + 0.08);
    for (let col = 0; col < 3; col++) {
      const px = (col - 1) * (panelW + 0.08);
      addBox(pvGroup, panelW, 0.035, panelD, px, 0, pz, matSolarFrame);
      addBox(pvGroup, panelW - 0.04, 0.04, panelD - 0.04, px, 0.004, pz, matSolarCell);
    }
  }
  roofGroup.add(pvGroup);

  // Mounting struts resting on Tum Roof slab (+10.00)
  for (const sx of [0.85, 2.25, 3.65]) {
    addBounds(roofGroup, sx - 0.03, sx + 0.03, yRoof, 10.2, 5.55, 5.62, matSolarFrame);
    addBounds(roofGroup, sx - 0.03, sx + 0.03, yRoof, 10.66, 7.55, 7.62, matSolarFrame);
  }

  // ============================================================================
  // 5. NEIGHBORS GROUP (West X < 0, East X > 4.50, Street Context)
  // ============================================================================
  // West Neighbor Shophouse (X = -4.50..-0.03, Z = 0..16.00, Y = -0.20..10.20)
  const westNeighbor = addBounds(
    neighborsGroup,
    -4.5,
    -0.03,
    -0.2,
    10.2,
    0.0,
    16.0,
    matNeighbor,
    false,
    false,
  );
  const westEdges = new THREE.LineSegments(
    new THREE.EdgesGeometry(westNeighbor.geometry),
    new THREE.LineBasicMaterial({ color: '#94a3b8', transparent: true, opacity: 0.35 }),
  );
  westEdges.position.copy(westNeighbor.position);
  neighborsGroup.add(westEdges);

  // East Neighbor Shophouse (X = 4.53..9.00, Z = 0..15.60, Y = -0.20..9.50)
  const eastNeighbor = addBounds(
    neighborsGroup,
    4.53,
    9.0,
    -0.2,
    9.5,
    0.0,
    15.6,
    matNeighbor,
    false,
    false,
  );
  const eastEdges = new THREE.LineSegments(
    new THREE.EdgesGeometry(eastNeighbor.geometry),
    new THREE.LineBasicMaterial({ color: '#94a3b8', transparent: true, opacity: 0.35 }),
  );
  eastEdges.position.copy(eastNeighbor.position);
  neighborsGroup.add(eastEdges);

  // Extended neighbor sidewalks & street asphalt
  addBounds(neighborsGroup, -4.8, 0.0, -0.22, -0.05, -2.2, 0.0, matSidewalk, false, true);
  addBounds(neighborsGroup, 4.5, 9.3, -0.22, -0.05, -2.2, 0.0, matSidewalk, false, true);
  addBounds(neighborsGroup, -5.0, 9.5, -0.26, -0.21, -5.5, -2.2, matStreet, false, true);

  // Ground context pad (subtle site reference plane in rootGroup, receives shadows)
  const groundPad = addBounds(
    floor1Group,
    -0.5,
    5.0,
    -0.28,
    -0.22,
    -2.5,
    16.6,
    matGroundBase,
    false,
    true,
  );
  groundPad.name = 'lotGroundPad';

  // ============================================================================
  // 6. WIND GROUP (Natural Ventilation SE Breeze -> Skylight Stack Exhaust)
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
    // 1. Main SE breeze entering T1 porch -> living -> dining -> skylight core -> rising up & out skylight louvers
    {
      arrows: 6,
      points: [
        new THREE.Vector3(3.4, 1.35, -1.6),
        new THREE.Vector3(2.8, 1.35, 1.8),
        new THREE.Vector3(2.6, 1.45, 5.8),
        new THREE.Vector3(1.55, 1.9, 9.1),
        new THREE.Vector3(1.35, 4.8, 9.5),
        new THREE.Vector3(1.35, 8.2, 9.5),
        new THREE.Vector3(1.35, 10.22, 9.6),
        new THREE.Vector3(2.45, 10.38, 9.8),
      ],
    },
    // 2. Second SE stream rising through skylight stack & exhausting West louver
    {
      arrows: 4,
      warm: true,
      points: [
        new THREE.Vector3(2.9, 1.25, 3.5),
        new THREE.Vector3(2.5, 2.2, 8.2),
        new THREE.Vector3(1.45, 5.4, 9.4),
        new THREE.Vector3(1.25, 9.2, 9.4),
        new THREE.Vector3(1.15, 10.22, 9.4),
        new THREE.Vector3(0.25, 10.35, 9.4),
      ],
    },
    // 3. Kitchen -> Rear Courtyard -> Open North Shaft convective exhaust
    {
      arrows: 4,
      warm: true,
      points: [
        new THREE.Vector3(2.6, 1.45, 11.2),
        new THREE.Vector3(1.6, 1.65, 13.6),
        new THREE.Vector3(1.4, 2.4, 15.2),
        new THREE.Vector3(1.5, 5.8, 15.25),
        new THREE.Vector3(1.6, 9.8, 15.25),
      ],
    },
    // 4. T2 South Balcony & East Corridor cross-breeze -> skylight core
    {
      arrows: 4,
      points: [
        new THREE.Vector3(3.2, 4.9, -0.8),
        new THREE.Vector3(3.65, 4.95, 2.2),
        new THREE.Vector3(3.8, 5.0, 6.2),
        new THREE.Vector3(2.45, 5.1, 8.8),
        new THREE.Vector3(1.45, 7.6, 9.5),
        new THREE.Vector3(1.45, 10.22, 9.5),
      ],
    },
    // 5. T2 North Loggia -> PN3 -> T2 Core / Exhaust
    {
      arrows: 3,
      points: [
        new THREE.Vector3(2.2, 4.85, 16.4),
        new THREE.Vector3(2.4, 4.9, 13.5),
        new THREE.Vector3(2.45, 5.0, 10.6),
        new THREE.Vector3(1.55, 6.9, 9.7),
      ],
    },
  ];

  const windFollowers: WindFollower[] = [];
  const arrowGeo = new THREE.ConeGeometry(0.11, 0.3, 10);
  arrowGeo.rotateX(Math.PI / 2); // Align cone tip with +Z for lookAt()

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

  // Initialize wind arrow positions at t = 0
  updateWind(0);

  const updateTheme = (theme: 'light' | 'dark') => {
    matNeighbor.opacity = theme === 'dark' ? 0.2 : 0.28;
    matGroundBase.color.set(theme === 'dark' ? '#1e293b' : '#d6d3cd');
    matStreet.color.set(theme === 'dark' ? '#334155' : '#64748b');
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
