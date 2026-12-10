import * as THREE from 'three';
import {
  FURNITURE_ITEMS,
  type FloorId,
  type FurnitureItemSpec,
} from '../../data/houseSpec';

export interface FurnitureSceneResult {
  root: THREE.Group;
  byFloor: Record<FloorId, THREE.Group>;
}

/**
 * Shared material cache for furniture construction to minimize GPU state switches
 * and simplify disposal on unmount.
 */
class MaterialBank {
  private cache = new Map<string, THREE.MeshStandardMaterial>();

  get(
    hex: string,
    opts?: {
      roughness?: number;
      metalness?: number;
      transparent?: boolean;
      opacity?: number;
      emissive?: string;
      emissiveIntensity?: number;
    },
  ): THREE.MeshStandardMaterial {
    const key = [
      hex,
      opts?.roughness ?? 0.65,
      opts?.metalness ?? 0.08,
      opts?.transparent ? 1 : 0,
      opts?.opacity ?? 1,
      opts?.emissive ?? '',
      opts?.emissiveIntensity ?? 0,
    ].join('|');

    const existing = this.cache.get(key);
    if (existing) return existing;

    const mat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(hex),
      roughness: opts?.roughness ?? 0.65,
      metalness: opts?.metalness ?? 0.08,
      transparent: opts?.transparent ?? false,
      opacity: opts?.opacity ?? 1,
      emissive: opts?.emissive ? new THREE.Color(opts.emissive) : new THREE.Color(0x000000),
      emissiveIntensity: opts?.emissiveIntensity ?? 0,
      side: THREE.DoubleSide,
    });
    this.cache.set(key, mat);
    return mat;
  }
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

function addCyl(
  parent: THREE.Object3D,
  rTop: number,
  rBot: number,
  h: number,
  x: number,
  y: number,
  z: number,
  mat: THREE.Material,
  radialSegments = 16,
): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, h, radialSegments), mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function buildMotorbike(item: FurnitureItemSpec, bank: MaterialBank): THREE.Group {
  const g = new THREE.Group();
  const { w, d, h } = item;
  const bodyMat = bank.get(item.color, { roughness: 0.35, metalness: 0.45 });
  const tireMat = bank.get('#18181b', { roughness: 0.85, metalness: 0.05 });
  const rimMat = bank.get('#cbd5e1', { roughness: 0.3, metalness: 0.7 });
  const seatMat = bank.get('#27272a', { roughness: 0.75 });
  const lightMat = bank.get('#fef3c7', {
    roughness: 0.2,
    emissive: '#fde68a',
    emissiveIntensity: 0.35,
  });

  const wheelR = 0.26;
  const wheelThick = 0.1;
  const wheelGeo = new THREE.CylinderGeometry(wheelR, wheelR, wheelThick, 18);
  wheelGeo.rotateX(Math.PI / 2);

  // Front wheel (facing East toward porch entry or West)
  const frontWheel = new THREE.Mesh(wheelGeo, tireMat);
  frontWheel.position.set(w * 0.8, wheelR, d * 0.5);
  frontWheel.castShadow = true;
  g.add(frontWheel);

  const rearWheel = new THREE.Mesh(wheelGeo, tireMat);
  rearWheel.position.set(w * 0.2, wheelR, d * 0.5);
  rearWheel.castShadow = true;
  g.add(rearWheel);

  const rimGeo = new THREE.CylinderGeometry(wheelR * 0.55, wheelR * 0.55, wheelThick + 0.01, 12);
  rimGeo.rotateX(Math.PI / 2);
  const fRim = new THREE.Mesh(rimGeo, rimMat);
  fRim.position.copy(frontWheel.position);
  g.add(fRim);
  const rRim = new THREE.Mesh(rimGeo, rimMat);
  rRim.position.copy(rearWheel.position);
  g.add(rRim);

  // Chassis & bodywork
  addBox(g, w * 0.62, 0.28, d * 0.48, w * 0.48, 0.48, d * 0.5, bodyMat);
  // Front fairing/shield
  addBox(g, 0.24, 0.48, d * 0.52, w * 0.76, 0.68, d * 0.5, bodyMat);
  // Seat
  addBox(g, w * 0.4, 0.11, d * 0.42, w * 0.38, 0.68, d * 0.5, seatMat);
  // Handlebar
  addBox(g, 0.06, 0.05, d * 0.88, w * 0.74, h * 0.88, d * 0.5, rimMat);
  // Headlight
  addBox(g, 0.06, 0.11, 0.14, w * 0.88, h * 0.72, d * 0.5, lightMat, false, false);

  return g;
}

function buildSofa(item: FurnitureItemSpec, bank: MaterialBank): THREE.Group {
  const g = new THREE.Group();
  const { w, d, h } = item;
  const fabricMat = bank.get(item.color, { roughness: 0.85, metalness: 0.02 });
  const legMat = bank.get('#27272a', { roughness: 0.5, metalness: 0.4 });
  const cushionMat = bank.get('#d6cbb8', { roughness: 0.88 });

  // Legs
  const legH = 0.1;
  const pad = 0.08;
  for (const lx of [pad, w - pad]) {
    for (const lz of [pad, d - pad]) {
      addCyl(g, 0.02, 0.015, legH, lx, legH / 2, lz, legMat, 8);
    }
  }

  // Seat base
  addBox(g, w, 0.26, d, w / 2, legH + 0.13, d / 2, fabricMat);

  // Backrest along West wall (if main sofa) or North edge (if chaise)
  if (d >= w * 1.3) {
    addBox(g, 0.18, h - legH - 0.12, d, 0.09, legH + (h - legH) / 2, d / 2, fabricMat);
    // Armrest South
    addBox(g, w, 0.34, 0.14, w / 2, legH + 0.3, d - 0.07, fabricMat);
    // Throw cushions
    const count = 3;
    for (let i = 0; i < count; i++) {
      const cz = (d / count) * (i + 0.5);
      addBox(g, 0.14, 0.32, 0.44, 0.25, legH + 0.42, cz, cushionMat);
    }
  } else {
    // Chaise extension with backrest along North/South edge
    addBox(g, w, h - legH - 0.12, 0.18, w / 2, legH + (h - legH) / 2, 0.09, fabricMat);
    addBox(g, 0.36, 0.26, 0.14, w * 0.5, legH + 0.4, 0.25, cushionMat);
  }

  return g;
}

function buildChair(item: FurnitureItemSpec, bank: MaterialBank): THREE.Group {
  const g = new THREE.Group();
  const { w, d, h } = item;
  const seatMat = bank.get(item.color, { roughness: 0.8 });
  const frameMat = bank.get('#1f2937', { roughness: 0.45, metalness: 0.5 });

  // Dining chair row (3 individual chairs)
  if (d > 1.2) {
    const count = 3;
    const stepD = d / count;
    const chairD = stepD * 0.74;
    for (let i = 0; i < count; i++) {
      const cz = stepD * (i + 0.5);
      const seatY = 0.44;
      // 4 slim legs
      for (const lx of [0.06, w - 0.06]) {
        for (const lz of [cz - chairD * 0.4, cz + chairD * 0.4]) {
          addCyl(g, 0.016, 0.012, seatY, lx, seatY / 2, lz, frameMat, 8);
        }
      }
      // Seat cushion
      addBox(g, w * 0.9, 0.06, chairD, w / 2, seatY, cz, seatMat);
      // Backrest on outer side (West if x < 1.5, else East)
      const backX = item.x < 1.5 ? 0.05 : w - 0.05;
      addBox(g, 0.06, h - seatY, chairD * 0.92, backX, seatY + (h - seatY) / 2, cz, seatMat);
    }
    return g;
  }

  // Single lounge / swivel chair
  addCyl(g, 0.22, 0.26, 0.04, w / 2, 0.02, d / 2, frameMat, 16);
  addCyl(g, 0.04, 0.04, 0.28, w / 2, 0.16, d / 2, frameMat, 12);
  addBox(g, w * 0.88, 0.16, d * 0.86, w / 2, 0.36, d / 2, seatMat);
  addBox(g, w * 0.86, h - 0.4, 0.14, w / 2, 0.4 + (h - 0.4) / 2, d - 0.09, seatMat);
  return g;
}

function buildTable(item: FurnitureItemSpec, bank: MaterialBank): THREE.Group {
  const g = new THREE.Group();
  const { w, d, h } = item;
  const isCoffee = item.id.includes('coffee');
  const isDining = item.id.includes('dining');

  if (isCoffee) {
    const glassMat = bank.get('#94a3b8', {
      roughness: 0.1,
      metalness: 0.15,
      transparent: true,
      opacity: 0.45,
    });
    const frameMat = bank.get('#1f2937', { roughness: 0.4, metalness: 0.65 });
    addBox(g, w, 0.03, d, w / 2, h - 0.015, d / 2, glassMat);
    // Perimeter base frame
    addBox(g, w * 0.9, 0.03, 0.04, w / 2, 0.03, 0.06, frameMat);
    addBox(g, w * 0.9, 0.03, 0.04, w / 2, 0.03, d - 0.06, frameMat);
    for (const lx of [0.06, w - 0.06]) {
      for (const lz of [0.06, d - 0.06]) {
        addBox(g, 0.035, h - 0.03, 0.035, lx, (h - 0.03) / 2, lz, frameMat);
      }
    }
    return g;
  }

  const topMat = bank.get(item.color, {
    roughness: isDining ? 0.28 : 0.55,
    metalness: isDining ? 0.06 : 0.04,
  });
  const legMat = bank.get(isDining ? '#334155' : '#78350f', { roughness: 0.45, metalness: 0.35 });

  // Tabletop
  addBox(g, w, 0.05, d, w / 2, h - 0.025, d / 2, topMat);

  if (isDining) {
    // Two sculptural pedestal legs
    addBox(g, w * 0.45, h - 0.05, 0.12, w / 2, (h - 0.05) / 2, d * 0.25, legMat);
    addBox(g, w * 0.45, h - 0.05, 0.12, w / 2, (h - 0.05) / 2, d * 0.75, legMat);

    // Warm pendant lamp above dining table
    const cordMat = bank.get('#1f2937', { roughness: 0.5 });
    const shadeMat = bank.get('#fbbf24', {
      roughness: 0.3,
      emissive: '#f59e0b',
      emissiveIntensity: 0.55,
    });
    addCyl(g, 0.008, 0.008, 1.35, w / 2, 2.7, d / 2, cordMat, 8);
    addCyl(g, 0.12, 0.26, 0.16, w / 2, 2.0, d / 2, shadeMat, 18);
  } else {
    for (const lx of [0.06, w - 0.06]) {
      for (const lz of [0.06, d - 0.06]) {
        addBox(g, 0.045, h - 0.05, 0.045, lx, (h - 0.05) / 2, lz, legMat);
      }
    }
    // Tea tray detail
    const trayMat = bank.get('#e2e8f0', { roughness: 0.4 });
    addCyl(g, 0.16, 0.16, 0.02, w / 2, h + 0.01, d / 2, trayMat, 16);
  }

  return g;
}

function buildCabinet(item: FurnitureItemSpec, bank: MaterialBank): THREE.Group {
  const g = new THREE.Group();
  const { w, d, h } = item;
  const cabMat = bank.get(item.color, { roughness: 0.55 });
  const recessMat = bank.get('#c4b8a4', { roughness: 0.7 });
  const ledMat = bank.get('#fde68a', {
    roughness: 0.3,
    emissive: '#fbbf24',
    emissiveIntensity: 0.45,
  });

  // Main body
  addBox(g, w, h, d, w / 2, h / 2, d / 2, cabMat);
  // Warm LED shelf niche on the West face (facing room)
  addBox(g, 0.04, h * 0.42, d * 0.45, 0.01, h * 0.52, d * 0.5, recessMat, false, true);
  addBox(g, 0.03, 0.025, d * 0.42, 0.02, h * 0.72, d * 0.5, ledMat, false, false);
  return g;
}

function buildTV(item: FurnitureItemSpec, bank: MaterialBank): THREE.Group {
  const g = new THREE.Group();
  const { w, d, h } = item;
  const bezelMat = bank.get('#0f172a', { roughness: 0.3, metalness: 0.6 });
  const screenMat = bank.get('#1e293b', { roughness: 0.15, metalness: 0.35 });
  addBox(g, w, h, d, w / 2, h / 2, d / 2, bezelMat);
  addBox(g, 0.01, h * 0.9, d * 0.94, 0, h / 2, d / 2, screenMat, false, false);
  return g;
}

function buildArt(item: FurnitureItemSpec, bank: MaterialBank): THREE.Group {
  const g = new THREE.Group();
  const { w, d, h } = item;
  const frameMat = bank.get('#44403c', { roughness: 0.5, metalness: 0.3 });
  const canvasMat = bank.get('#fdf2f4', { roughness: 0.8 });
  const petalMat = bank.get(item.color, { roughness: 0.7 });
  const branchMat = bank.get('#78350f', { roughness: 0.8 });

  addBox(g, w, h, d, w / 2, h / 2, d / 2, frameMat);
  addBox(g, w + 0.01, h * 0.92, d * 0.92, w * 0.7, h / 2, d / 2, canvasMat, false, false);
  // Stylized magnolia branch & blossoms
  addBox(g, 0.015, 0.04, d * 0.65, w + 0.015, h * 0.45, d * 0.48, branchMat, false, false);
  for (const [py, pz] of [
    [0.58, 0.35],
    [0.65, 0.55],
    [0.42, 0.68],
  ]) {
    const blossom = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), petalMat);
    blossom.scale.set(0.3, 1, 1);
    blossom.position.set(w + 0.02, h * py, d * pz);
    g.add(blossom);
  }
  return g;
}

function buildBed(item: FurnitureItemSpec, bank: MaterialBank): THREE.Group {
  const g = new THREE.Group();
  const { w, d, h } = item;
  const frameMat = bank.get('#b48a60', { roughness: 0.65 });
  const mattressMat = bank.get('#f8fafc', { roughness: 0.85 });
  const duvetMat = bank.get(item.color, { roughness: 0.88 });
  const pillowMat = bank.get('#ffffff', { roughness: 0.9 });

  // Bunk bed for PN3 when h > 1.3
  if (h > 1.3) {
    // 4 corner posts
    for (const px of [0.04, w - 0.04]) {
      for (const pz of [0.04, d - 0.04]) {
        addBox(g, 0.07, h, 0.07, px, h / 2, pz, frameMat);
      }
    }
    // Lower bunk (y = 0.32) and upper bunk (y = 1.25)
    for (const by of [0.3, 1.22]) {
      addBox(g, w - 0.04, 0.08, d - 0.04, w / 2, by, d / 2, frameMat);
      addBox(g, w - 0.1, 0.14, d - 0.12, w / 2, by + 0.11, d / 2, mattressMat);
      addBox(g, w - 0.1, 0.04, d * 0.6, w / 2, by + 0.19, d * 0.62, duvetMat);
      addBox(g, w * 0.55, 0.08, 0.3, w / 2, by + 0.21, 0.24, pillowMat);
    }
    // Guardrail on upper bunk
    addBox(g, 0.04, 0.28, d - 0.1, w - 0.03, 1.48, d / 2, frameMat);
    // Ladder rungs
    for (let r = 0; r < 4; r++) {
      addBox(g, 0.04, 0.03, 0.36, w - 0.02, 0.35 + r * 0.28, d * 0.22, frameMat);
    }
    return g;
  }

  // Standard bed: orient headboard against nearest perimeter wall
  addBox(g, w, 0.22, d, w / 2, 0.11, d / 2, frameMat);
  const headWest = item.x <= 0.45 && w >= d;
  const headNorth = !headWest && item.z >= 9.0;

  if (headWest) {
    // Headboard along West wall (e.g. t2-master-bed), facing East (+X)
    addBox(g, 0.08, 0.95, d, 0.04, 0.475, d / 2, frameMat);
    addBox(g, w - 0.08, 0.2, d - 0.1, w / 2, 0.31, d / 2, mattressMat);
    addBox(g, w * 0.62, 0.05, d - 0.06, w * 0.64, 0.42, d / 2, duvetMat);
    addBox(g, 0.34, 0.1, d * 0.36, 0.26, 0.45, d * 0.28, pillowMat);
    addBox(g, 0.34, 0.1, d * 0.36, 0.26, 0.45, d * 0.72, pillowMat);
  } else if (headNorth) {
    // Headboard along North partition (e.g. t2-pn2-bed), facing South (-Z)
    addBox(g, w, 0.95, 0.08, w / 2, 0.475, d - 0.04, frameMat);
    addBox(g, w - 0.08, 0.2, d - 0.1, w / 2, 0.31, d / 2, mattressMat);
    addBox(g, w - 0.06, 0.05, d * 0.62, w / 2, 0.42, d * 0.36, duvetMat);
    addBox(g, w * 0.36, 0.1, 0.34, w * 0.28, 0.45, d - 0.26, pillowMat);
    addBox(g, w * 0.36, 0.1, 0.34, w * 0.72, 0.45, d - 0.26, pillowMat);
  } else {
    // Headboard along South edge
    addBox(g, w, 0.95, 0.08, w / 2, 0.475, 0.04, frameMat);
    addBox(g, w - 0.08, 0.2, d - 0.1, w / 2, 0.31, d / 2, mattressMat);
    addBox(g, w - 0.06, 0.05, d * 0.62, w / 2, 0.42, d * 0.64, duvetMat);
    addBox(g, w * 0.36, 0.1, 0.34, w * 0.28, 0.45, 0.26, pillowMat);
    addBox(g, w * 0.36, 0.1, 0.34, w * 0.72, 0.45, 0.26, pillowMat);
  }
  return g;
}

function buildWardrobe(item: FurnitureItemSpec, bank: MaterialBank): THREE.Group {
  const g = new THREE.Group();
  const { w, d, h } = item;
  const bodyMat = bank.get(item.color, { roughness: 0.55 });
  const trimMat = bank.get('#a89f91', { roughness: 0.45 });
  const handleMat = bank.get('#64748b', { roughness: 0.3, metalness: 0.7 });

  addBox(g, w, h, d, w / 2, h / 2, d / 2, bodyMat);
  if (w > d * 1.2) {
    // Backed against South/North wall (e.g. t2-pn3-wardrobe at z=11.62): doors face North (+Z)
    const faceZ = d + 0.005;
    addBox(g, 0.015, h * 0.94, 0.01, w / 2, h / 2, faceZ, trimMat, false, false);
    addBox(g, 0.015, 0.28, 0.015, w * 0.44, h * 0.48, faceZ, handleMat, false, false);
    addBox(g, 0.015, 0.28, 0.015, w * 0.56, h * 0.48, faceZ, handleMat, false, false);
  } else {
    // Backed against West/East wall: doors face room interior
    const faceX = item.x < 1.5 ? w + 0.005 : -0.005;
    addBox(g, 0.01, h * 0.94, 0.015, faceX, h / 2, d / 2, trimMat, false, false);
    addBox(g, 0.015, 0.28, 0.015, faceX, h * 0.48, d * 0.44, handleMat, false, false);
    addBox(g, 0.015, 0.28, 0.015, faceX, h * 0.48, d * 0.56, handleMat, false, false);
  }
  return g;
}

function buildDesk(item: FurnitureItemSpec, bank: MaterialBank): THREE.Group {
  const g = new THREE.Group();
  const { w, d, h } = item;
  const woodMat = bank.get(item.color, { roughness: 0.55 });
  const legMat = bank.get('#334155', { roughness: 0.45, metalness: 0.5 });
  const chairMat = bank.get('#64748b', { roughness: 0.75 });

  // Desktop slab
  addBox(g, w, 0.04, d, w / 2, h - 0.02, d / 2, woodMat);

  if (d >= w) {
    // Desk runs North-South along West wall (x<=0.5, chair on East +X) or East wall (x>2.0, chair on West -X)
    addBox(g, w * 0.88, h - 0.04, 0.04, w / 2, (h - 0.04) / 2, 0.03, legMat);
    addBox(g, w * 0.88, h - 0.04, 0.04, w / 2, (h - 0.04) / 2, d - 0.03, legMat);
    const chairCount = d > 1.4 ? 2 : 1;
    if (chairCount === 2) {
      addBox(g, w * 0.84, h - 0.04, 0.035, w / 2, (h - 0.04) / 2, d / 2, legMat);
    }
    const chairOnEast = item.x <= 1.0;
    const seatX = chairOnEast ? w + 0.16 : -0.16;
    const backX = chairOnEast ? seatX + 0.17 : seatX - 0.17;
    for (let i = 0; i < chairCount; i++) {
      const cz = (d / chairCount) * (i + 0.5);
      addBox(g, 0.36, 0.05, 0.38, seatX, 0.44, cz, chairMat);
      addBox(g, 0.05, 0.35, 0.36, backX, 0.62, cz, chairMat);
      addCyl(g, 0.02, 0.02, 0.42, seatX, 0.21, cz, legMat, 8);
    }
  } else {
    // Desk runs East-West; chair on South side
    addBox(g, 0.04, h - 0.04, d * 0.88, 0.03, (h - 0.04) / 2, d / 2, legMat);
    addBox(g, 0.04, h - 0.04, d * 0.88, w - 0.03, (h - 0.04) / 2, d / 2, legMat);
    const chairCount = w > 1.4 ? 2 : 1;
    for (let i = 0; i < chairCount; i++) {
      const cx = (w / chairCount) * (i + 0.5);
      addBox(g, 0.38, 0.05, 0.36, cx, 0.44, -0.16, chairMat);
      addBox(g, 0.36, 0.35, 0.05, cx, 0.62, -0.33, chairMat);
      addCyl(g, 0.02, 0.02, 0.42, cx, 0.21, -0.16, legMat, 8);
    }
  }
  return g;
}

function buildKitchenCounter(item: FurnitureItemSpec, bank: MaterialBank): THREE.Group {
  const g = new THREE.Group();
  const { w, d, h } = item;
  const cabMat = bank.get('#64748b', { roughness: 0.3, metalness: 0.15 });
  const topMat = bank.get('#1f2937', { roughness: 0.25, metalness: 0.15 });
  const glassMat = bank.get('#14b8a6', { roughness: 0.15, metalness: 0.2 });
  const upperMat = bank.get('#cbd5e1', { roughness: 0.4 });
  const steelMat = bank.get('#94a3b8', { roughness: 0.3, metalness: 0.7 });

  // Lower cabinet base + black stone counter
  addBox(g, w, h - 0.05, d, w / 2, (h - 0.05) / 2, d / 2, cabMat);
  addBox(g, w + 0.02, 0.05, d + 0.02, w / 2, h - 0.025, d / 2, topMat);

  // Turquoise glass backsplash + upper cabinets along wall side
  if (d > w) {
    // East leg along X = 4.30
    addBox(g, 0.02, 0.7, d, w - 0.01, h + 0.35, d / 2, glassMat);
    addBox(g, 0.34, 0.72, d, w - 0.17, h + 1.06, d / 2, upperMat);
    // Induction hob
    addBox(g, 0.44, 0.015, 0.68, w * 0.46, h + 0.008, d * 0.45, topMat, false, false);
  } else {
    // North leg along Z = 14.38
    addBox(g, w, 0.7, 0.02, w / 2, h + 0.35, d - 0.01, glassMat);
    addBox(g, w, 0.72, 0.34, w / 2, h + 1.06, d - 0.17, upperMat);
    // Stainless sink basin
    addBox(g, 0.56, 0.02, 0.4, w * 0.5, h + 0.005, d * 0.45, steelMat, false, false);
    addCyl(g, 0.015, 0.015, 0.22, w * 0.5, h + 0.11, d * 0.7, steelMat, 8);
  }
  return g;
}

function buildIsland(item: FurnitureItemSpec, bank: MaterialBank): THREE.Group {
  const g = new THREE.Group();
  const { w, d, h } = item;
  const baseMat = bank.get('#64748b', { roughness: 0.35 });
  const topMat = bank.get(item.color, { roughness: 0.22, metalness: 0.15 });
  const stoolMat = bank.get('#334155', { roughness: 0.6 });

  addBox(g, w * 0.82, h - 0.05, d * 0.92, w * 0.55, (h - 0.05) / 2, d / 2, baseMat);
  addBox(g, w, 0.05, d, w / 2, h - 0.025, d / 2, topMat);
  // 2 bar stools on West side
  for (const sz of [d * 0.28, d * 0.72]) {
    addCyl(g, 0.15, 0.15, 0.05, -0.14, 0.62, sz, stoolMat, 12);
    addCyl(g, 0.02, 0.03, 0.6, -0.14, 0.3, sz, stoolMat, 8);
  }
  return g;
}

function buildFridge(item: FurnitureItemSpec, bank: MaterialBank): THREE.Group {
  const g = new THREE.Group();
  const { w, d, h } = item;
  const bodyMat = bank.get(item.color, { roughness: 0.28, metalness: 0.55 });
  const handleMat = bank.get('#cbd5e1', { roughness: 0.25, metalness: 0.8 });

  addBox(g, w, h, d, w / 2, h / 2, d / 2, bodyMat);
  // Side-by-side door vertical seam & handles facing West
  addBox(g, 0.01, h * 0.94, 0.015, -0.005, h / 2, d / 2, handleMat, false, false);
  addBox(g, 0.02, h * 0.45, 0.02, -0.015, h * 0.55, d * 0.42, handleMat, false, false);
  addBox(g, 0.02, h * 0.45, 0.02, -0.015, h * 0.55, d * 0.58, handleMat, false, false);
  return g;
}

function buildSanitary(item: FurnitureItemSpec, bank: MaterialBank): THREE.Group {
  const g = new THREE.Group();
  const { w, d, h } = item;
  const ceramicMat = bank.get('#f8fafc', { roughness: 0.18, metalness: 0.05 });
  const cabMat = bank.get('#dfd5c3', { roughness: 0.5 });
  const mirrorMat = bank.get('#bae6fd', { roughness: 0.1, metalness: 0.75 });
  const chromeMat = bank.get('#cbd5e1', { roughness: 0.2, metalness: 0.85 });

  if (item.id.includes('toilet')) {
    // Tank against East wall + bowl facing West (-X)
    const bowlR = Math.min(w * 0.34, d * 0.36);
    addBox(g, w * 0.42, h, d * 0.65, w * 0.76, h / 2, d / 2, ceramicMat);
    addCyl(g, bowlR, bowlR * 0.78, 0.4, w * 0.36, 0.2, d / 2, ceramicMat, 14);
    return g;
  }

  // Lavabo vanity + basin + mirror
  addBox(g, w * 0.95, h - 0.12, d * 0.95, w / 2, (h - 0.12) / 2, d / 2, cabMat);
  addBox(g, w, 0.06, d, w / 2, h - 0.09, d / 2, ceramicMat);
  addCyl(g, Math.min(w, d) * 0.34, Math.min(w, d) * 0.28, 0.1, w * 0.45, h - 0.02, d / 2, ceramicMat, 14);
  addCyl(g, 0.015, 0.015, 0.14, w * 0.8, h + 0.02, d / 2, chromeMat, 8);
  addBox(g, 0.02, 0.85, d * 0.9, w - 0.01, h + 0.55, d / 2, mirrorMat, false, false);
  return g;
}

function buildAltar(item: FurnitureItemSpec, bank: MaterialBank): THREE.Group {
  const g = new THREE.Group();
  const { w, d, h } = item;
  const woodMat = bank.get(item.color, { roughness: 0.42, metalness: 0.08 });
  const brassMat = bank.get('#eab308', { roughness: 0.25, metalness: 0.8 });

  // Altar top & lower shelf
  addBox(g, w, 0.07, d, w / 2, h - 0.035, d / 2, woodMat);
  addBox(g, w * 0.86, 0.04, d * 0.8, w / 2, 0.32, d / 2, woodMat);
  // 4 carved legs
  for (const lx of [0.06, w - 0.06]) {
    for (const lz of [0.06, d - 0.06]) {
      addBox(g, 0.08, h - 0.07, 0.08, lx, (h - 0.07) / 2, lz, woodMat);
    }
  }
  // Brass incense burner & candle holders
  addCyl(g, 0.08, 0.06, 0.12, w / 2, h + 0.06, d * 0.45, brassMat, 12);
  addCyl(g, 0.025, 0.035, 0.18, w * 0.22, h + 0.09, d * 0.5, brassMat, 10);
  addCyl(g, 0.025, 0.035, 0.18, w * 0.78, h + 0.09, d * 0.5, brassMat, 10);
  return g;
}

function buildPlanter(item: FurnitureItemSpec, bank: MaterialBank): THREE.Group {
  const g = new THREE.Group();
  const { w, d, h } = item;
  const boxMat = bank.get('#78716c', { roughness: 0.85 });
  const soilMat = bank.get('#452c1e', { roughness: 0.95 });
  const leafMat = bank.get(item.color, { roughness: 0.78 });
  const leafBrightMat = bank.get('#4d9c5f', { roughness: 0.75 });

  // Planter box
  const potH = Math.min(h, 0.42);
  addBox(g, w, potH, d, w / 2, potH / 2, d / 2, boxMat);
  addBox(g, Math.max(0.1, w - 0.08), 0.04, Math.max(0.1, d - 0.08), w / 2, potH - 0.01, d / 2, soilMat);

  // Foliage clusters: 2D grid for wide atrium beds, linear along longer axis for strip planters
  const isLowBed = h <= 0.25;
  if (w > 1.0 && d > 1.0) {
    const nx = 3;
    const nz = 3;
    for (let ix = 0; ix < nx; ix++) {
      for (let iz = 0; iz < nz; iz++) {
        const fx = w * ((ix + 0.5) / nx);
        const fz = d * ((iz + 0.5) / nz);
        const r = isLowBed
          ? 0.1 + ((ix + iz) % 2) * 0.02
          : 0.22 + ((ix + iz) % 2) * 0.05;
        const bush = new THREE.Mesh(
          new THREE.DodecahedronGeometry(r, 1),
          (ix + iz) % 2 === 0 ? leafMat : leafBrightMat,
        );
        if (isLowBed) {
          bush.scale.set(1.2, 0.7, 1.2);
          bush.position.set(fx, potH + r * 0.45, fz);
        } else {
          bush.position.set(fx, potH + r * 0.72, fz);
        }
        bush.castShadow = true;
        bush.receiveShadow = true;
        g.add(bush);
      }
    }
  } else {
    const count = Math.max(2, Math.round(Math.max(w, d) / 0.45));
    for (let i = 0; i < count; i++) {
      const t = (i + 0.5) / count;
      const fx = w >= d ? w * t : w * (0.4 + ((i % 2) * 0.2));
      const fz = d > w ? d * t : d * (0.4 + ((i % 2) * 0.2));
      const r = isLowBed
        ? Math.min(0.1, Math.min(w, d) * 0.35)
        : Math.min(0.24, Math.min(w, d) * 0.48 + 0.06);
      const bush = new THREE.Mesh(
        new THREE.DodecahedronGeometry(r, 1),
        i % 2 === 0 ? leafMat : leafBrightMat,
      );
      if (isLowBed) {
        bush.scale.set(1.15, 0.7, 1.15);
        bush.position.set(fx, potH + r * 0.45, fz);
      } else {
        bush.position.set(fx, potH + r * 0.75, fz);
      }
      bush.castShadow = true;
      bush.receiveShadow = true;
      g.add(bush);
    }
  }

  // Trailing vines for T2 arched balcony planter
  if (item.id === 't2-balcony-planter') {
    const vineCount = 9;
    for (let i = 0; i < vineCount; i++) {
      const vx = (w / vineCount) * (i + 0.5);
      const vLen = 0.45 + (i % 3) * 0.18;
      addBox(g, 0.06, vLen, 0.05, vx, potH - vLen / 2, -0.02, leafBrightMat, true, false);
    }
  }

  return g;
}

function buildBBQ(item: FurnitureItemSpec, bank: MaterialBank): THREE.Group {
  const g = new THREE.Group();
  const { w, d, h } = item;
  const baseMat = bank.get(item.color, { roughness: 0.75 });
  const topMat = bank.get('#1f2937', { roughness: 0.28, metalness: 0.15 });
  const steelMat = bank.get('#cbd5e1', { roughness: 0.25, metalness: 0.8 });

  addBox(g, w, h - 0.05, d, w / 2, (h - 0.05) / 2, d / 2, baseMat);
  addBox(g, w + 0.02, 0.05, d + 0.02, w / 2, h - 0.025, d / 2, topMat);
  // Grill & hood
  addBox(g, w * 0.68, 0.18, d * 0.34, w * 0.48, h + 0.09, d * 0.3, steelMat);
  // Outdoor sink
  addBox(g, w * 0.65, 0.02, d * 0.25, w * 0.48, h + 0.01, d * 0.76, steelMat);
  return g;
}

function buildAppliance(item: FurnitureItemSpec, bank: MaterialBank): THREE.Group {
  const g = new THREE.Group();
  const { w, d, h } = item;
  const bodyMat = bank.get(item.color, { roughness: 0.32, metalness: 0.25 });
  const doorMat = bank.get('#1e293b', { roughness: 0.15, metalness: 0.5 });

  // Washer + Dryer side by side along Z
  const halfD = (d - 0.05) / 2;
  for (const cz of [halfD / 2, d - halfD / 2]) {
    addBox(g, w, h, halfD, w / 2, h / 2, cz, bodyMat);
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.04, 16), doorMat);
    drum.rotation.z = Math.PI / 2;
    drum.position.set(w + 0.01, h * 0.48, cz);
    g.add(drum);
  }
  return g;
}

function buildTank(item: FurnitureItemSpec, bank: MaterialBank): THREE.Group {
  const g = new THREE.Group();
  const { w, d, h } = item;
  const steelMat = bank.get(item.color, { roughness: 0.22, metalness: 0.82 });
  const frameMat = bank.get('#475569', { roughness: 0.5, metalness: 0.6 });

  // Support cradle
  addBox(g, w * 0.9, 0.32, d * 0.85, w / 2, 0.16, d / 2, frameMat);
  // Horizontal cylindrical stainless tank
  const r = Math.min(d * 0.46, (h - 0.32) * 0.48);
  const tankGeo = new THREE.CylinderGeometry(r, r, w * 0.96, 20);
  tankGeo.rotateZ(Math.PI / 2);
  const tank = new THREE.Mesh(tankGeo, steelMat);
  tank.position.set(w / 2, 0.32 + r, d / 2);
  tank.castShadow = true;
  tank.receiveShadow = true;
  g.add(tank);
  return g;
}

function buildBench(item: FurnitureItemSpec, bank: MaterialBank): THREE.Group {
  const g = new THREE.Group();
  const { w, d, h } = item;
  const woodMat = bank.get(item.color, { roughness: 0.6 });
  const cushionMat = bank.get('#e5dccb', { roughness: 0.85 });

  addBox(g, w, h - 0.08, d, w / 2, (h - 0.08) / 2, d / 2, woodMat);
  addBox(g, w * 0.94, 0.08, d * 0.96, w / 2, h - 0.04, d / 2, cushionMat);
  return g;
}

function buildStorage(item: FurnitureItemSpec, bank: MaterialBank): THREE.Group {
  const g = new THREE.Group();
  const { w, d, h } = item;

  if (item.id === 't3-laundry-rack') {
    const steelMat = bank.get(item.color, { roughness: 0.3, metalness: 0.75 });
    for (const lx of [0.05, w - 0.05]) {
      addBox(g, 0.03, h, 0.03, lx, h / 2, 0.05, steelMat);
      addBox(g, 0.03, h, 0.03, lx, h / 2, d - 0.05, steelMat);
    }
    for (const rz of [0.12, d * 0.5, d - 0.12]) {
      addBox(g, w, 0.02, 0.02, w / 2, h - 0.05, rz, steelMat);
    }
    return g;
  }

  // Under-stair stepped storage cabinet
  const cabMat = bank.get(item.color, { roughness: 0.55 });
  const steps = 3;
  const stepD = d / steps;
  for (let i = 0; i < steps; i++) {
    const stepH = h * (1 - i * 0.22);
    addBox(g, w, stepH, stepD * 0.96, w / 2, stepH / 2, stepD * (i + 0.5), cabMat);
  }
  return g;
}

function buildFurnitureItem(item: FurnitureItemSpec, bank: MaterialBank): THREE.Group {
  let group: THREE.Group;
  switch (item.kind) {
    case 'motorbike':
      group = buildMotorbike(item, bank);
      break;
    case 'sofa':
      group = buildSofa(item, bank);
      break;
    case 'chair':
      group = buildChair(item, bank);
      break;
    case 'table':
      group = buildTable(item, bank);
      break;
    case 'cabinet':
      group = buildCabinet(item, bank);
      break;
    case 'tv':
      group = buildTV(item, bank);
      break;
    case 'art':
      group = buildArt(item, bank);
      break;
    case 'bed':
      group = buildBed(item, bank);
      break;
    case 'wardrobe':
      group = buildWardrobe(item, bank);
      break;
    case 'desk':
      group = buildDesk(item, bank);
      break;
    case 'kitchen-counter':
      group = buildKitchenCounter(item, bank);
      break;
    case 'island':
      group = buildIsland(item, bank);
      break;
    case 'fridge':
      group = buildFridge(item, bank);
      break;
    case 'sanitary':
      group = buildSanitary(item, bank);
      break;
    case 'altar':
      group = buildAltar(item, bank);
      break;
    case 'planter':
      group = buildPlanter(item, bank);
      break;
    case 'bbq':
      group = buildBBQ(item, bank);
      break;
    case 'appliance':
      group = buildAppliance(item, bank);
      break;
    case 'tank':
      group = buildTank(item, bank);
      break;
    case 'bench':
      group = buildBench(item, bank);
      break;
    case 'storage':
      group = buildStorage(item, bank);
      break;
    default: {
      group = new THREE.Group();
      addBox(
        group,
        item.w,
        item.h,
        item.d,
        item.w / 2,
        item.h / 2,
        item.d / 2,
        bank.get(item.color),
      );
      break;
    }
  }
  group.name = item.id;
  group.position.set(item.x, item.y, item.z);
  return group;
}

/**
 * Builds the complete furniture hierarchy directly from FURNITURE_ITEMS in houseSpec.ts,
 * grouped by floor (T1, T2, T3) so floor presets show only relevant floor furnishings.
 */
export function buildFurniture(): FurnitureSceneResult {
  const root = new THREE.Group();
  root.name = 'furnitureGroup';

  const byFloor: Record<FloorId, THREE.Group> = {
    T1: new THREE.Group(),
    T2: new THREE.Group(),
    T3: new THREE.Group(),
  };
  byFloor.T1.name = 'furniture-T1';
  byFloor.T2.name = 'furniture-T2';
  byFloor.T3.name = 'furniture-T3';

  root.add(byFloor.T1, byFloor.T2, byFloor.T3);

  const bank = new MaterialBank();
  for (const item of FURNITURE_ITEMS) {
    const meshGroup = buildFurnitureItem(item, bank);
    byFloor[item.floor].add(meshGroup);
  }

  return { root, byFloor };
}
