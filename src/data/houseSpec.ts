/**
 * Single Source of Truth (SSOT) — V3 Final Architectural Specification:
 * "Nhà Phố Xanh Tối Giản 4,5 × 16 m — Ngân sách < 1 Tỷ, Gia đình 5 người (Phủ Lý)"
 *
 * Coordinate Convention (meters):
 * - X: West (0.00) -> East (4.50). Exterior walls: West 0.00..0.20, East 4.30..4.50.
 *      Clear interior width: 4.10 m. Standard interior partitions: 0.11 m.
 * - Z: South/Front (0.00) -> North/Rear (16.00).
 *      5 bays (V3): 5.00 + 3.80 + 3.10 + 2.90 + 1.20 = 16.00 m.
 * - Y: Vertical elevation (m), Sidewalk = -0.20, T1 = 0.00 (3.40 m), T2 = 3.40 (3.20 m),
 *      T3/Tum = 6.60 (2.90 m), Tum Roof = 9.50, Skylight Glass = 9.85.
 *
 * IMPORTANT: Concept-design model only. Not a stamped construction or permit drawing set.
 * Structural reserve capacity is sized for future expansion up to 3 full floors + 1 tum
 * (pending certified structural engineer calculation & foundation check).
 */

export const PHU_LY_LATITUDE = 20.5 as const;

export type FloorId = 'T1' | 'T2' | 'T3';
export type CardinalFacing = 'north' | 'south' | 'east' | 'west';

export interface BaySpec {
  id: string;
  index: number;
  name: string;
  zStart: number;
  zEnd: number;
  depth: number;
  summaryT1: string;
  summaryT2: string;
  summaryT3: string;
}

export interface ElevationSpec {
  id: string;
  label: string;
  y: number;
  floorToFloorHeight?: number;
  clearHeightApprox?: number;
  notes: string;
}

export interface StairFlightSpec {
  id: string;
  label: string;
  fromFloor: FloorId;
  toFloor: FloorId;
  totalRiseM: number;
  risers: number;
  riserHeightM: number;
  treadDepthM: number;
  treadsPerFlight: number;
  treadsLengthM: number;
  landingLengthM: number;
  totalLengthM: number;
  xStart: number;
  xEnd: number;
  totalWidthM: number;
  westFlightWidthM: number;
  railingGapM: number;
  railingGlassThicknessMm: number;
  eastFlightWidthM: number;
  zStart: number;
  zEnd: number;
  topLandingZStart: number;
  topLandingZEnd: number;
  flightZStart: number;
  flightZEnd: number;
  midLandingZStart: number;
  midLandingZEnd: number;
  hasMidStep: boolean;
  winders: number;
  blondelMm: number;
  openRiser: boolean;
  stringerType: string;
}

export interface SkylightSpec {
  xStart: number;
  xEnd: number;
  zStart: number;
  zEnd: number;
  widthX: number;
  depthZ: number;
  areaM2: number;
  roofElevationM: number;
  curbHeightM: number;
  hasHotAirExhaustLouvers: boolean;
  hasOperableWinterSeal: boolean;
  glazing: string;
}

export interface RoomZoneSpec {
  id: string;
  floor: FloorId;
  bay: number;
  name: string;
  nameEn: string;
  x: number;
  z: number;
  w: number;
  d: number;
  areaM2: number;
  netAreaM2: number;
  category: 'living' | 'bedroom' | 'wet' | 'circulation' | 'outdoor' | 'worship' | 'utility';
  description: string;
  features: readonly string[];
  doorDirection?: CardinalFacing;
  doorOpensInto?: string;
}

export interface FurnitureItemSpec {
  id: string;
  floor: FloorId;
  roomId: string;
  label: string;
  kind:
    | 'motorbike'
    | 'sofa'
    | 'chair'
    | 'table'
    | 'cabinet'
    | 'tv'
    | 'art'
    | 'bed'
    | 'wardrobe'
    | 'desk'
    | 'kitchen-counter'
    | 'island'
    | 'fridge'
    | 'sanitary'
    | 'altar'
    | 'planter'
    | 'bbq'
    | 'appliance'
    | 'tank'
    | 'bench'
    | 'storage';
  facing: CardinalFacing;
  x: number;
  z: number;
  w: number;
  d: number;
  h: number;
  y: number;
  color: string;
}

export interface WallSegmentSpec {
  id: string;
  floor: FloorId;
  x: number;
  z: number;
  w: number;
  d: number;
  yBase: number;
  heightM: number;
  kind: 'exterior' | 'partition' | 'parapet' | 'breezeblock';
}

export interface DoorOpeningSpec {
  id: string;
  floor: FloorId;
  wallId: string;
  axis: 'x' | 'z';
  x: number;
  z: number;
  widthM: number;
  heightM: number;
  kind: 'swing' | 'sliding';
  hingeX?: number;
  hingeZ?: number;
  closedDirDeg?: number;
  openDirDeg?: number;
  panels?: number;
  opensInto?: string;
  label?: string;
}

export interface WindowOpeningSpec {
  id: string;
  floor: FloorId;
  wallId: string;
  axis: 'x' | 'z';
  x: number;
  z: number;
  widthM: number;
  sillY: number;
  headY: number;
  kind: 'sliding' | 'louver' | 'breezeblock' | 'fixed';
  label?: string;
}

export interface SlabCutoutSpec {
  id: string;
  floor: FloorId;
  level: 'floor' | 'roof';
  x: number;
  z: number;
  w: number;
  d: number;
  openToSky: boolean;
  label: string;
}

export type FloorFinishKind =
  | 'porchTile'
  | 'marbleFloor'
  | 'woodFloor'
  | 'wetTile'
  | 'terraceTile'
  | 'courtyardGround';

export interface FloorFinishRect {
  id: string;
  floor: FloorId;
  kind: FloorFinishKind;
  x0: number;
  x1: number;
  z0: number;
  z1: number;
}

export interface GuardrailSpec {
  id: string;
  floor: FloorId;
  x0: number;
  x1: number;
  z0: number;
  z1: number;
  heightM: number;
  kind: 'glass' | 'steel';
  label: string;
}

export interface SharedGeometrySpec {
  slabThicknessM: number;
  roofThicknessM: number;
  builtDepthM: number;
  rearYardDepthM: number;
  rearYardAreaM2: number;
  facade: {
    style: 'minimalist-modern';
    balconyZStart: number;
    balconyZEnd: number;
    parapetHeightM: number;
    louvers: {
      count: number;
      xStart: number;
      stepX: number;
      z: number;
      widthM: number;
      depthM: number;
      heightM: number;
      yStart: number;
    };
  };
  corridorSkylight: {
    xStart: number;
    xEnd: number;
    zStart: number;
    zEnd: number;
    y: number;
    material: 'polycarbonate';
  };
  coreEastSkylight: {
    xStart: number;
    xEnd: number;
    zStart: number;
    zEnd: number;
    y: number;
    material: 'polycarbonate';
    slopePct: number;
    gutterZ: number;
  };
  rearLoggiaCanopy: {
    xStart: number;
    xEnd: number;
    zStart: number;
    zEnd: number;
    y: number;
    purlinXs: readonly number[];
  };
  t3FloorExtent: {
    xStart: number;
    xEnd: number;
    zStart: number;
    zEnd: number;
  };
  tumRoofSlabs: ReadonlyArray<{
    id: string;
    xStart: number;
    xEnd: number;
    zStart: number;
    zEnd: number;
  }>;
  tumRoofParapets: ReadonlyArray<{
    id: string;
    x0: number;
    x1: number;
    z0: number;
    z1: number;
    heightM: number;
  }>;
  waterTankPad: {
    xStart: number;
    xEnd: number;
    zStart: number;
    zEnd: number;
    y: number;
  };
  guardrails: readonly GuardrailSpec[];
  floorFinishes: readonly FloorFinishRect[];
  sectionCuts: {
    aaX: number;
    bbZ: number;
    clipLongX: number;
    clipCrossZ: number;
  };
  neighbors: {
    widthM: number;
    depthM: number;
    westHeightM: number;
    eastHeightM: number;
  };
}

export interface AreaSummaryRow {
  zone: string;
  floor: FloorId | 'ALL';
  dimensions: string;
  areaM2: number;
  notes: string;
}

export interface ConflictResolutionSpec {
  id: string;
  topic: string;
  draftIssue: string;
  lockedResolution: string;
  impactedBaysOrFloors: string;
}

export interface MaterialSpec {
  id: string;
  name: string;
  role: string;
  hex: string;
  finish: string;
  zones: readonly string[];
}

export const BAYS: readonly BaySpec[] = [
  {
    id: 'bay1',
    index: 1,
    name: 'Khoang 1 — Mặt tiền Nam tối giản',
    zStart: 0.0,
    zEnd: 5.0,
    depth: 5.0,
    summaryT1: 'Sân trước xanh & 2 xe máy (0,00..2,00) + Phòng khách mở liên thông sảnh thang (2,00..5,00)',
    summaryT2: 'Ban công vuông tối giản + lam thép Tây–Nam (0,00..1,00) + PN1 Bố mẹ & góc bé 4t (1,00..5,00, full ngang 15,95 m²)',
    summaryT3: 'Sân thượng xanh trồng rau mở (0,00..5,00, chừa thép chờ cột sau lên phòng)',
  },
  {
    id: 'bay2',
    index: 2,
    name: 'Khoang 2 — Lõi Thang U & Trục WC Xếp Chồng',
    zStart: 5.0,
    zEnd: 8.8,
    depth: 3.8,
    summaryT1: 'Thang U BTCT kín cổ lát SPC (0,20..2,05) + Kho gầm (7,92..8,67) + WC trệt đủ sen dự phòng (2,16..3,29) + Lối đi Đông 0,90 m',
    summaryT2: 'Chiếu tới Nam BTCT thực (5,00..5,90) + WC chung tách Khô (Lavabo) – Ướt (Cầu + Sen 1,04 m) + Hành lang Đông 0,90 m',
    summaryT3: 'Lồng thang 19 bậc + Sảnh Tum gọn (2,05..3,29) + Chừa trống Đông (3,40..4,30) + Mái kính giếng trời (5,90..8,80)',
  },
  {
    id: 'bay3',
    index: 3,
    name: 'Khoang 3 — Bếp mở / PN2 (Bé gái 11t) / Phòng thờ',
    zStart: 8.8,
    zEnd: 11.9,
    depth: 3.1,
    summaryT1: 'Bếp chữ L Nam–Tây mở lưng trục nước WC tại Z=8,80, thông lối Đông 0,95 m liền khu Ăn Khoang 4 thành 5,00 m',
    summaryT2: 'PN2 Bé gái 11t (9,24 m²): cửa lùa kính mờ 2,00 m + ô bông gió mở ra Hành lang mái lấy sáng Đông 0,90 m',
    summaryT3: 'Phòng thờ gọn (X=0,20..3,00; 6,97 m²) tựa Bắc nhìn Nam · Chừa trống Đông (X=3,00..4,30) mái poly thoát nước 5%',
  },
  {
    id: 'bay4',
    index: 4,
    name: 'Khoang 4 — Bàn ăn 6 ghế / PN3 (Anh 16t) & Hành lang Đông',
    zStart: 11.9,
    zEnd: 14.8,
    depth: 2.9,
    summaryT1: 'Bàn ăn 6 ghế mở (11,68..13,28) nhìn qua vách kính lùa 2 cánh + 2 vách cố định ra Vườn sau (13,80..15,80)',
    summaryT2: 'PN3 (8,62 m², X=0,20..3,29) có giường tầng + bàn đôi + tủ áo; Hành lang Đông 0,90 m đi thẳng ra Lô gia (0 xuyên phòng)',
    summaryT3: 'Khoảng trời hở (không đổ sàn Tum Khoang 4 để tiết kiệm chi phí < 1 tỷ)',
  },
  {
    id: 'bay5',
    index: 5,
    name: 'Khoang 5 — Vườn sau ưa bóng & Lô gia giặt phơi T2',
    zStart: 14.8,
    zEnd: 16.0,
    depth: 1.2,
    summaryT1: 'Vườn sau cây ưa bóng full ngang 4,10 m (13,80..15,80 = 8,20 m² thông thủy), không vướng WC, lam bão Y > 2,10 m',
    summaryT2: 'Lô gia giặt phơi (14,80..15,55 = 3,08 m², đặt máy giặt quay Đông + ống Ø60) + khe thông trời 0,45 m (15,55..16,00)',
    summaryT3: 'Giếng thoáng đứng hở hoàn toàn',
  },
] as const;

export const ELEVATIONS: {
  readonly sidewalk: ElevationSpec;
  readonly t1: ElevationSpec;
  readonly t2: ElevationSpec;
  readonly t3: ElevationSpec;
  readonly tumRoof: ElevationSpec;
  readonly skylightGlass: ElevationSpec;
} = {
  sidewalk: {
    id: 'sidewalk',
    label: 'Vỉa hè / Mặt đường',
    y: -0.2,
    notes: 'Nền Tầng 1 cao hơn vỉa hè +0,20 m (đạt ≥ 0,15 m theo TCVN 9411)',
  },
  t1: {
    id: 't1',
    label: 'Cốt sàn Tầng 1 (±0,00)',
    y: 0.0,
    floorToFloorHeight: 3.4,
    clearHeightApprox: 3.24,
    notes: 'Không gian mở hoàn toàn: Sân trước 2,00 m → Khách → Thang BTCT & WC đủ sen → Bếp–Ăn 5,00 m → Vườn sau 2,00 m',
  },
  t2: {
    id: 't2',
    label: 'Cốt sàn Tầng 2 (+3,40)',
    y: 3.4,
    floorToFloorHeight: 3.2,
    clearHeightApprox: 3.04,
    notes: '3 phòng ngủ gọn trong T2 (PN1 + bé 4t, PN2 11t, PN3 16t) + WC tách Khô–Ướt + Hành lang Đông ra thẳng Lô gia giặt phơi',
  },
  t3: {
    id: 't3',
    label: 'Cốt sàn Tầng Tum (+6,60)',
    y: 6.6,
    floorToFloorHeight: 2.9,
    clearHeightApprox: 2.74,
    notes: 'Tum cắt lùi mép Đông về X=3,40 m (bỏ sàn/mái X=3,40..4,30 để cấp sáng liên thông & tiết kiệm): Sân thượng + Lồng thang + Phòng thờ 6,97 m²',
  },
  tumRoof: {
    id: 'tumRoof',
    label: 'Mái BTCT Tum & Đế bồn nước (+9,50)',
    y: 9.5,
    notes: 'Mái BTCT (X=0,20..3,40) trên Lồng thang & Phòng thờ; Bồn inox đứng 1.000 L Ø0,96 m đặt đối xứng trên lõi WC (X=2,26..3,22)',
  },
  skylightGlass: {
    id: 'skylightGlass',
    label: 'Đỉnh mái kính giếng trời (+9,85)',
    y: 9.85,
    notes: 'Mái kính an toàn trên lồng thang (1,85 × 2,90 m), gờ +0,35 m có lam thoát khí nóng & van đóng mùa đông',
  },
} as const;

export const STAIRS: {
  readonly t1ToT2: StairFlightSpec;
  readonly t2ToT3: StairFlightSpec;
} = {
  t1ToT2: {
    id: 'stair-t1-t2',
    label: 'Cầu thang Tầng 1 → Tầng 2 (BTCT chữ U kín cổ 19 bậc)',
    fromFloor: 'T1',
    toFloor: 'T2',
    totalRiseM: 3.4,
    risers: 19,
    riserHeightM: Number((3.4 / 19).toFixed(4)),
    treadDepthM: 0.25,
    treadsPerFlight: 8,
    treadsLengthM: 2.0,
    landingLengthM: 0.9,
    totalLengthM: 3.8,
    xStart: 0.2,
    xEnd: 2.05,
    totalWidthM: 1.85,
    westFlightWidthM: 0.8,
    railingGapM: 0.25,
    railingGlassThicknessMm: 10,
    eastFlightWidthM: 0.8,
    zStart: 5.0,
    zEnd: 8.8,
    topLandingZStart: 5.0,
    topLandingZEnd: 5.9,
    flightZStart: 5.9,
    flightZEnd: 7.9,
    midLandingZStart: 7.9,
    midLandingZEnd: 8.8,
    hasMidStep: true,
    winders: 0,
    blondelMm: Math.round((2 * (3.4 / 19) + 0.25) * 1000),
    openRiser: false,
    stringerType: 'Bản thang BTCT kín cổ ốp gỗ/SPC (an toàn trẻ 4t, tiết kiệm chi phí) + khe giếng sáng giữa 0,25 m',
  },
  t2ToT3: {
    id: 'stair-t2-t3',
    label: 'Cầu thang Tầng 2 → Tum (BTCT chữ U kín cổ 19 bậc)',
    fromFloor: 'T2',
    toFloor: 'T3',
    totalRiseM: 3.2,
    risers: 19,
    riserHeightM: Number((3.2 / 19).toFixed(4)),
    treadDepthM: 0.25,
    treadsPerFlight: 8,
    treadsLengthM: 2.0,
    landingLengthM: 0.9,
    totalLengthM: 3.8,
    xStart: 0.2,
    xEnd: 2.05,
    totalWidthM: 1.85,
    westFlightWidthM: 0.8,
    railingGapM: 0.25,
    railingGlassThicknessMm: 10,
    eastFlightWidthM: 0.8,
    zStart: 5.0,
    zEnd: 8.8,
    topLandingZStart: 5.0,
    topLandingZEnd: 5.9,
    flightZStart: 5.9,
    flightZEnd: 7.9,
    midLandingZStart: 7.9,
    midLandingZEnd: 8.8,
    hasMidStep: true,
    winders: 0,
    blondelMm: Math.round((2 * (3.2 / 19) + 0.25) * 1000),
    openRiser: false,
    stringerType: 'Bản thang BTCT kín cổ ốp SPC xếp chồng thẳng trục T1→T2 + khe sáng giữa 0,25 m',
  },
} as const;

export const SKYLIGHT: SkylightSpec = {
  xStart: 0.2,
  xEnd: 2.05,
  zStart: 5.9,
  zEnd: 8.8,
  widthX: 1.85,
  depthZ: 2.9,
  areaM2: 5.37,
  roofElevationM: 9.85,
  curbHeightM: 0.35,
  hasHotAirExhaustLouvers: true,
  hasOperableWinterSeal: true,
  glazing: 'Mái kính an toàn 1,85 × 2,90 m (5,37 m²) trên toàn bộ ô thang + gờ lam thoát khí nóng & van đóng mùa đông',
} as const;

export const SHARED_GEOMETRY: SharedGeometrySpec = {
  slabThicknessM: 0.16,
  roofThicknessM: 0.18,
  builtDepthM: 14.8,
  rearYardDepthM: 2.0,
  rearYardAreaM2: 8.2,
  facade: {
    style: 'minimalist-modern',
    balconyZStart: 0.0,
    balconyZEnd: 1.0,
    parapetHeightM: 1.05,
    louvers: {
      count: 7,
      xStart: 0.38,
      stepX: 0.16,
      z: 0.14,
      widthM: 0.04,
      depthM: 0.1,
      heightM: 2.95,
      yStart: 3.45,
    },
  },
  corridorSkylight: {
    xStart: 3.0,
    xEnd: 4.3,
    zStart: 8.8,
    zEnd: 11.9,
    y: 6.6,
    material: 'polycarbonate',
  },
  coreEastSkylight: {
    xStart: 3.4,
    xEnd: 4.3,
    zStart: 5.0,
    zEnd: 8.8,
    y: 6.6,
    material: 'polycarbonate',
    slopePct: 5,
    gutterZ: 11.9,
  },
  rearLoggiaCanopy: {
    xStart: 0.2,
    xEnd: 4.3,
    zStart: 14.8,
    zEnd: 15.55,
    y: 6.6,
    purlinXs: [0.25, 1.55, 2.95, 4.25],
  },
  t3FloorExtent: {
    xStart: 0.02,
    xEnd: 4.48,
    zStart: 0.02,
    zEnd: 11.4,
  },
  tumRoofSlabs: [
    { id: 'roof-tum-core', xStart: 0.2, xEnd: 3.4, zStart: 5.0, zEnd: 8.8 },
    { id: 'roof-tum-worship', xStart: 0.2, xEnd: 3.0, zStart: 8.8, zEnd: 11.4 },
  ],
  tumRoofParapets: [
    { id: 'parapet-tum-south', x0: 0.0, x1: 3.4, z0: 4.89, z1: 5.05, heightM: 0.2 },
    { id: 'parapet-tum-west', x0: 0.0, x1: 0.16, z0: 5.05, z1: 11.4, heightM: 0.2 },
    { id: 'parapet-tum-core-east', x0: 3.29, x1: 3.4, z0: 5.05, z1: 8.8, heightM: 0.2 },
    { id: 'parapet-tum-core-step', x0: 3.0, x1: 3.4, z0: 8.66, z1: 8.8, heightM: 0.2 },
    { id: 'parapet-tum-worship-east', x0: 2.95, x1: 3.11, z0: 8.8, z1: 11.4, heightM: 0.2 },
    { id: 'parapet-tum-worship-north', x0: 0.0, x1: 3.11, z0: 11.24, z1: 11.4, heightM: 0.2 },
  ],
  waterTankPad: {
    xStart: 2.26,
    xEnd: 3.22,
    zStart: 6.15,
    zEnd: 7.11,
    y: 9.5,
  },
  guardrails: [
    {
      id: 'rail-t3-stair',
      floor: 'T3',
      x0: 2.03,
      x1: 2.05,
      z0: 5.9,
      z1: 8.8,
      heightM: 0.92,
      kind: 'glass',
      label: 'Lan can kính lồng thang Tum dọc X=2,05 (chừa cửa thoát Nam 5,00..5,90)',
    },
    {
      id: 'rail-t3-stair-south',
      floor: 'T3',
      x0: 0.2,
      x1: 1.2,
      z0: 5.88,
      z1: 5.92,
      heightM: 1.05,
      kind: 'glass',
      label: 'Lan can kính an toàn mép Nam giếng thang T3 (Z=5,90, X=0,20..1,20)',
    },
    {
      id: 'rail-t2-loggia-north',
      floor: 'T2',
      x0: 0.2,
      x1: 4.3,
      z0: 15.51,
      z1: 15.55,
      heightM: 1.05,
      kind: 'steel',
      label: 'Lan can thép lô gia phơi T2 trước khe thoáng 0,45 m (15,55..16,00)',
    },
  ],
  floorFinishes: [
    // T1
    { id: 'fin-t1-porch', floor: 'T1', kind: 'porchTile', x0: 0.2, x1: 4.3, z0: 0.0, z1: 1.945 },
    { id: 'fin-t1-living', floor: 'T1', kind: 'marbleFloor', x0: 0.2, x1: 4.3, z0: 1.945, z1: 6.09 },
    { id: 'fin-t1-core-stair-pass', floor: 'T1', kind: 'marbleFloor', x0: 0.2, x1: 2.05, z0: 6.09, z1: 8.8 },
    { id: 'fin-t1-core-pass-east', floor: 'T1', kind: 'marbleFloor', x0: 3.4, x1: 4.3, z0: 6.09, z1: 8.8 },
    { id: 'fin-t1-wc', floor: 'T1', kind: 'wetTile', x0: 2.05, x1: 3.4, z0: 6.09, z1: 8.8 },
    { id: 'fin-t1-kitchen-dining', floor: 'T1', kind: 'marbleFloor', x0: 0.2, x1: 4.3, z0: 8.8, z1: 13.745 },
    { id: 'fin-t1-garden', floor: 'T1', kind: 'courtyardGround', x0: 0.2, x1: 4.3, z0: 13.745, z1: 15.8 },
    // T2
    { id: 'fin-t2-balcony', floor: 'T2', kind: 'terraceTile', x0: 0.2, x1: 4.3, z0: 0.02, z1: 0.945 },
    { id: 'fin-t2-pn1', floor: 'T2', kind: 'woodFloor', x0: 0.2, x1: 4.3, z0: 0.945, z1: 4.89 },
    { id: 'fin-t2-hall', floor: 'T2', kind: 'woodFloor', x0: 0.2, x1: 4.3, z0: 4.89, z1: 5.9 },
    { id: 'fin-t2-wc', floor: 'T2', kind: 'wetTile', x0: 2.05, x1: 3.4, z0: 5.9, z1: 8.69 },
    { id: 'fin-t2-core-east', floor: 'T2', kind: 'woodFloor', x0: 3.4, x1: 4.3, z0: 5.9, z1: 8.69 },
    { id: 'fin-t2-pn2', floor: 'T2', kind: 'woodFloor', x0: 0.2, x1: 3.29, z0: 8.69, z1: 11.79 },
    { id: 'fin-t2-east-corridor', floor: 'T2', kind: 'terraceTile', x0: 3.29, x1: 4.3, z0: 8.69, z1: 14.69 },
    { id: 'fin-t2-pn3', floor: 'T2', kind: 'woodFloor', x0: 0.2, x1: 3.29, z0: 11.79, z1: 14.69 },
    { id: 'fin-t2-loggia', floor: 'T2', kind: 'terraceTile', x0: 0.2, x1: 4.3, z0: 14.69, z1: 15.55 },
    // T3
    { id: 'fin-t3-terrace', floor: 'T3', kind: 'terraceTile', x0: 0.2, x1: 4.3, z0: 0.15, z1: 4.89 },
    { id: 'fin-t3-hall-south', floor: 'T3', kind: 'woodFloor', x0: 0.2, x1: 3.4, z0: 4.89, z1: 5.9 },
    { id: 'fin-t3-hall-east', floor: 'T3', kind: 'woodFloor', x0: 2.05, x1: 3.29, z0: 5.9, z1: 8.69 },
    { id: 'fin-t3-worship', floor: 'T3', kind: 'woodFloor', x0: 0.2, x1: 3.0, z0: 8.69, z1: 11.29 },
  ],
  sectionCuts: {
    aaX: 2.6,
    bbZ: 7.7,
    clipLongX: 0.205,
    clipCrossZ: 7.7,
  },
  neighbors: {
    widthM: 4.5,
    depthM: 14.8,
    westHeightM: 9.8,
    eastHeightM: 9.2,
  },
} as const;

export const ROOMS_BY_FLOOR: Record<FloorId, readonly RoomZoneSpec[]> = {
  T1: [
    {
      id: 't1-porch',
      floor: 'T1',
      bay: 1,
      name: 'Sân trước xanh & Xe máy',
      nameEn: 'Front Green Yard & Motorbike Parking',
      x: 0.2,
      z: 0.0,
      w: 4.1,
      d: 2.0,
      areaM2: 8.2,
      netAreaM2: 7.9,
      category: 'outdoor',
      description: 'Sân sâu 2,00 m (1,00 m dưới mái ban công T2 + 1,00 m đón nắng mưa nhẹ), đậu gọn 2–3 xe máy phía Tây, bồn cây xanh dọc tường Đông.',
      features: ['Sâu 2,00 m thoáng sáng', 'Đậu xe máy gọn phía Tây', 'Bồn cây xanh lọc bụi mặt tiền'],
    },
    {
      id: 't1-living',
      floor: 'T1',
      bay: 1,
      name: 'Phòng khách mở',
      nameEn: 'Open Living Room',
      x: 0.2,
      z: 2.0,
      w: 4.1,
      d: 3.0,
      areaM2: 12.3,
      netAreaM2: 12.1,
      category: 'living',
      description: 'Không gian mở nối liền sảnh thang, cửa lùa 2 cánh giữa + 2 vách kính cố định kinh tế (khổ 3,80 m) ra sân trước.',
      features: ['Bỏ vách kín ngăn thang, cực thoáng mắt', 'Sofa + kệ TV gọn gàng', 'Cửa 2 cánh lùa + 2 vách cố định'],
    },
    {
      id: 't1-stair-core',
      floor: 'T1',
      bay: 2,
      name: 'Thang U BTCT & Kho gầm',
      nameEn: 'Concrete U-Stair & Under-Landing Storage',
      x: 0.2,
      z: 5.0,
      w: 1.85,
      d: 3.8,
      areaM2: 7.03,
      netAreaM2: 7.03,
      category: 'circulation',
      description: 'Thang BTCT kín cổ bậc ốp gỗ/SPC (vế 0,80 m + khe sáng giữa 0,25 m), triệt tiêu khe hở trẻ em và tối ưu chi phí < 1 tỷ. Gầm chiếu nghỉ làm tủ kho.',
      features: ['19 bậc kín cổ an toàn cho bé 4t', 'Khe giếng sáng giữa 0,25 m từ mái Tum', 'Tủ kho thấp dưới chiếu nghỉ (Z=7,92..8,67)'],
    },
    {
      id: 't1-wc',
      floor: 'T1',
      bay: 2,
      name: 'WC trệt đủ sen (xếp chồng)',
      nameEn: 'Ground Stacked Full WC',
      x: 2.16,
      z: 6.2,
      w: 1.13,
      d: 2.49,
      areaM2: 2.81,
      netAreaM2: 2.65,
      category: 'wet',
      description: 'Xếp thẳng trục dưới WC chung T2 (Lavabo → Bồn cầu X=2,18..2,84 → Sen dự phòng cuối Z=7,65..8,69) + hộp kỹ thuật Tây–Bắc đấu lưng Bếp.',
      features: ['Có sen tắm dự phòng cho giờ cao điểm 5 người', 'Cửa lùa treo ngoài phía Đông tiết kiệm diện tích', 'Trùng 100% trục bồn cầu & hộp gen T2'],
      doorDirection: 'west',
      doorOpensInto: 't1-wc',
    },
    {
      id: 't1-east-passage',
      floor: 'T1',
      bay: 2,
      name: 'Lối đi Đông thông thoáng',
      nameEn: 'East Spine Passage',
      x: 3.4,
      z: 5.0,
      w: 0.9,
      d: 3.8,
      areaM2: 3.42,
      netAreaM2: 3.42,
      category: 'circulation',
      description: 'Trục giao thông thẳng 0,90 m nối Phòng khách sang Bếp–Ăn, hút gió mát từ mặt tiền Nam xuyên thẳng ra vườn sau.',
      features: ['Trục gió thẳng Nam → Bắc', 'Sảnh đệm mở rộng 5,00..6,20 nối thang'],
    },
    {
      id: 't1-kitchen',
      floor: 'T1',
      bay: 3,
      name: 'Bếp chữ L mở',
      nameEn: 'Open L-Shaped Kitchen',
      x: 0.2,
      z: 8.8,
      w: 4.1,
      d: 3.1,
      areaM2: 12.71,
      netAreaM2: 12.4,
      category: 'living',
      description: 'Chậu rửa áp tường Z=8,80 dùng chung hộp kỹ thuật với WC trệt/T2, nối liền không gian bàn ăn thành khu sinh hoạt ẩm thực sâu 5,00 m.',
      features: ['Chung hộp kỹ thuật nước tại Z=8,80', 'Liên thông Bàn ăn 5,00 m không vách ngăn', 'Tủ bếp chữ L tối giản dễ lau chùi'],
    },
    {
      id: 't1-dining',
      floor: 'T1',
      bay: 4,
      name: 'Phòng ăn 6 ghế',
      nameEn: 'Open Dining Area',
      x: 0.2,
      z: 11.9,
      w: 4.1,
      d: 1.9,
      areaM2: 7.79,
      netAreaM2: 7.6,
      category: 'living',
      description: 'Bàn ăn 6 ghế cho 5 thành viên nhìn qua vách kính 2 cánh lùa + 2 vách cố định (khổ 3,60 m) ra tiểu cảnh vườn sau.',
      features: ['Vách kính 2 lùa + 2 cố định kinh tế', 'Đón ánh sáng tự nhiên & gió Bắc'],
    },
    {
      id: 't1-rear-courtyard',
      floor: 'T1',
      bay: 5,
      name: 'Vườn sau cây ưa bóng',
      nameEn: 'Full-Width Shade-Tolerant Rear Garden',
      x: 0.2,
      z: 13.8,
      w: 4.1,
      d: 2.0,
      areaM2: 8.2,
      netAreaM2: 8.2,
      category: 'outdoor',
      description: 'Sân vườn rộng 4,10×2,00 m (8,20 m² thông thủy), không bị WC chắn, trồng cây ưa bóng (trầu bà, lưỡi hổ), đón gió qua lam bão Y > 2,10 m.',
      features: ['Full ngang 4,10 m (8,20 m²) không vướng WC', 'Cây ưa bóng dưới khe thoáng Bắc 0,45 m', 'Lam chắn bão tường hậu Y > 2,10 m'],
    },
  ],
  T2: [
    {
      id: 't2-balcony',
      floor: 'T2',
      bay: 1,
      name: 'Ban công vuông tối giản',
      nameEn: 'Minimalist Rectangular Balcony',
      x: 0.2,
      z: 0.0,
      w: 4.1,
      d: 1.0,
      areaM2: 4.1,
      netAreaM2: 4.1,
      category: 'outdoor',
      description: 'Hình khối vuông tối giản (bỏ vòm cong đắt tiền), kết hợp bồn cây xây gạch và 7 thanh lam thép hộp chắn nắng Tây–Nam.',
      features: ['Hình khối vuông vức tiết kiệm chi phí', '7 lam thép hộp cắt nắng Tây–Nam', 'Bồn cây xanh rủ giảm nhiệt'],
    },
    {
      id: 't2-pn1',
      floor: 'T2',
      bay: 1,
      name: 'PN1 — Bố mẹ (+ góc bé 4t)',
      nameEn: 'Master Bedroom (Parents + 4yo)',
      x: 0.2,
      z: 1.0,
      w: 4.1,
      d: 3.89,
      areaM2: 15.95,
      netAreaM2: 15.95,
      category: 'bedroom',
      description: 'Full bề ngang 4,10 m nhờ bỏ WC riêng; kê thoải mái giường 1,8×2,0 m + bàn làm việc/góc nhỏ cho bé 4 tuổi, mở thẳng ra ban công Nam.',
      features: ['15,95 m² vuông vức cực thoáng', 'Cửa lùa 3,00 m ra ban công xanh', 'Đủ rộng cho bố mẹ + góc bé 4t'],
      doorDirection: 'south',
      doorOpensInto: 't2-pn1',
    },
    {
      id: 't2-hall',
      floor: 'T2',
      bay: 2,
      name: 'Chiếu tới Nam & Sảnh T2',
      nameEn: 'T2 South Top Landing & Hall',
      x: 0.2,
      z: 5.0,
      w: 4.1,
      d: 0.9,
      areaM2: 3.69,
      netAreaM2: 3.69,
      category: 'circulation',
      description: 'Bản sàn BTCT thực 0,90 m (Z=5,00..5,90) ngay đầu cầu thang, phân phối thẳng vào PN1, khu Lavabo khô và hành lang Đông — 0 đi xuyên phòng.',
      features: ['Sảnh chiếu tới thực 0,90 m', 'Phân luồng độc lập 3 phòng & WC', 'Đón ánh sáng từ giếng trời thang'],
    },
    {
      id: 't2-stair-well',
      floor: 'T2',
      bay: 2,
      name: 'Lồng thang BTCT & Khe sáng T2',
      nameEn: 'T2 Concrete Stairwell & Light Gap',
      x: 0.2,
      z: 5.9,
      w: 1.85,
      d: 2.9,
      areaM2: 5.37,
      netAreaM2: 5.37,
      category: 'circulation',
      description: 'Ô thang BTCT kín cổ an toàn trẻ nhỏ, chừa khe giếng sáng giữa 0,25 m nhận sáng trực tiếp từ mái kính Tum xuống Tầng 1.',
      features: ['19 bậc kín cổ an toàn', 'Khe giếng sáng giữa 0,25 m xuyên tầng', 'Hút khí nóng lên mái Tum'],
    },
    {
      id: 't2-wc-dry',
      floor: 'T2',
      bay: 2,
      name: 'Khu Khô WC (Lavabo tách riêng)',
      nameEn: 'T2 Split WC Dry Zone (Vanity)',
      x: 2.16,
      z: 6.01,
      w: 1.13,
      d: 0.88,
      areaM2: 0.99,
      netAreaM2: 0.99,
      category: 'wet',
      description: 'Vùng khô Lavabo tách ngoài (máy giặt đã chuyển ra Lô gia), cửa d-t2-wc-dry mở quay Nam ra sảnh T2 rộng rãi, chừa lối đứng 0,67 m.',
      features: ['Tách khô–ướt không kẹt buổi sáng 5 người', 'Cửa mở quay ra sảnh T2 thoáng rộng', 'Ngăn khu ướt bằng cửa lùa/xếp 1 cánh (0 quét cánh)'],
    },
    {
      id: 't2-wc-wet',
      floor: 'T2',
      bay: 2,
      name: 'Khu Ướt WC (Cầu + Sen rộng 1,04 m)',
      nameEn: 'T2 Split WC Wet Zone (Toilet & 1.04m Shower)',
      x: 2.16,
      z: 6.95,
      w: 1.13,
      d: 1.74,
      areaM2: 1.97,
      netAreaM2: 1.97,
      category: 'wet',
      description: 'Bố trí thuận: vào cửa gặp Bồn cầu (Z=7,08) trước rồi tới khoang Sen tắm cuối (Z=7,65..8,69 = 1,04×1,13 m), không phải bước xuyên sen. Trùng trục T1.',
      features: ['Khoang sen rộng rãi 1,04 × 1,13 m', 'Bồn cầu & hộp gen 0,22×0,35 m thẳng trục T1', 'Cửa lùa/xếp 1 cánh không vướng bồn cầu'],
    },
    {
      id: 't2-core-corridor',
      floor: 'T2',
      bay: 2,
      name: 'Hành lang lõi Đông',
      nameEn: 'Core East Corridor',
      x: 3.4,
      z: 5.9,
      w: 0.9,
      d: 2.9,
      areaM2: 2.61,
      netAreaM2: 2.61,
      category: 'circulation',
      description: 'Hành lang rộng 0,90 m có mái poly lấy sáng ở cao độ +6,60 m (Tum đã lùi về X=3,40), dẫn thẳng sang PN2, PN3 và Lô gia.',
      features: ['Rộng 0,90 m thoáng sáng từ mái poly', 'Dẫn thẳng sang PN2, PN3 & Lô gia'],
    },
    {
      id: 't2-pn2',
      floor: 'T2',
      bay: 3,
      name: 'PN2 — Bé gái 11 tuổi',
      nameEn: 'Bedroom 2 (11yo Daughter)',
      x: 0.2,
      z: 8.8,
      w: 3.09,
      d: 2.99,
      areaM2: 9.24,
      netAreaM2: 9.24,
      category: 'bedroom',
      description: 'Phòng riêng bé gái 11t: mở cửa lùa kính mờ 2,00 m + ô bông gió nhìn ra Hành lang mái lấy sáng Đông (đã bít kín mép mái poly X=3,00..4,30).',
      features: ['Cửa lùa kính mờ giữ riêng tư & đón sáng', 'Giường 1,2×1,95 m + Bàn học 1,2 m thoáng >0,95 m ghế', 'Tủ quần áo riêng biệt'],
      doorDirection: 'west',
      doorOpensInto: 't2-pn2',
    },
    {
      id: 't2-east-corridor',
      floor: 'T2',
      bay: 3,
      name: 'Hành lang kính Đông xuyên Lô gia',
      nameEn: 'Continuous Daylit East Corridor to Loggia',
      x: 3.4,
      z: 8.8,
      w: 0.9,
      d: 5.89,
      areaM2: 5.3,
      netAreaM2: 5.3,
      category: 'circulation',
      description: 'Hành lang Đông rộng 0,90 m kéo xuyên Khoang 3–4 ra thẳng cửa d-t2-corridor-loggia tại Z=14,75, giúp cả nhà đi giặt phơi KHÔNG phải xuyên phòng PN3.',
      features: ['Mái poly dốc 5% có lam thoát khí, chống dột 100%', 'Đi thẳng ra máy giặt & Lô gia không xuyên PN3', 'Cấp sáng & đối lưu cho PN2'],
    },
    {
      id: 't2-pn3',
      floor: 'T2',
      bay: 4,
      name: 'PN3 — Anh 16t (dự phòng em 4t sau 6t)',
      nameEn: 'Bedroom 3 (16yo Son)',
      x: 0.2,
      z: 11.9,
      w: 3.09,
      d: 2.79,
      areaM2: 8.62,
      netAreaM2: 8.62,
      category: 'bedroom',
      description: 'Phòng yên tĩnh cho anh 16t ôn thi (tách khỏi hành lang ra lô gia bằng vách ngăn), giường tầng 1,0×2,0 m + bàn đôi 1,50 m (ghế 1,40 m) + cửa lùa 1,80 m.',
      features: ['Tách biệt hoàn toàn khỏi lối đi giặt phơi', 'Giường tầng + Tủ áo + Bàn học thoáng 1,40 m', 'Cửa lùa 1,80 m ra lô gia gió Bắc'],
      doorDirection: 'west',
      doorOpensInto: 't2-pn3',
    },
    {
      id: 't2-rear-loggia',
      floor: 'T2',
      bay: 5,
      name: 'Lô gia giặt phơi & Khe thoáng 0,45 m',
      nameEn: 'Rear Laundry Loggia & 0.45m Vent Slot',
      x: 0.2,
      z: 14.8,
      w: 4.1,
      d: 0.75,
      areaM2: 3.08,
      netAreaM2: 3.08,
      category: 'outdoor',
      description: 'Sàn gạch chống trơn 4,10×0,75 m (Z=14,80..15,55) lợp mái poly khớp mép + khe thoáng 0,45 m (15,55..16,00). Đặt máy giặt mở Đông ngay cửa hành lang (khoảng đứng 1,03 m) + ổ cắm ELCB + phễu thu + ống Ø60.',
      features: ['Vào trực tiếp từ hành lang Đông (0 xuyên PN3)', 'Khoảng thao tác cửa máy giặt 1,03 m rộng rãi', 'Khe thoáng mở rộng 0,45 m thông gió hậu'],
    },
  ],
  T3: [
    {
      id: 't3-front-terrace',
      floor: 'T3',
      bay: 1,
      name: 'Sân thượng trồng rau (chờ lên tầng)',
      nameEn: 'Open Vegetable Rooftop Terrace',
      x: 0.2,
      z: 0.15,
      w: 4.1,
      d: 4.74,
      areaM2: 19.43,
      netAreaM2: 19.43,
      category: 'outdoor',
      description: 'Sân thượng tối giản không làm giàn pergola đắt tiền; trồng rau xanh trong chậu nhẹ và chừa sẵn thép chờ cột để sau có tiền lên thêm phòng.',
      features: ['Không pergola — tiết kiệm chi phí', 'Vườn rau xanh giảm nhiệt mái T2', 'Chừa thép chờ cột lên tầng tương lai'],
    },
    {
      id: 't3-stair-enclosure',
      floor: 'T3',
      bay: 2,
      name: 'Lồng thang & Mái kính Tum',
      nameEn: 'Tum Stairwell & Skylight Shaft',
      x: 0.2,
      z: 5.9,
      w: 1.85,
      d: 2.9,
      areaM2: 5.37,
      netAreaM2: 5.37,
      category: 'circulation',
      description: 'Ô thông tầng 1,85×2,90 m có mái kính trên đỉnh +9,85 m kèm lam thoát khí nóng & van đóng mùa đông.',
      features: ['Mái kính 5,37 m² sáng xuống tận T1', 'Van cách nhiệt mùa đông + lam thoát khí nóng', 'Lan can kính an toàn dọc X=2,05'],
    },
    {
      id: 't3-hall',
      floor: 'T3',
      bay: 2,
      name: 'Sảnh Tum gọn & Chiếu tới Nam',
      nameEn: 'Compact Tum Hall & South Top Landing',
      x: 0.2,
      z: 5.0,
      w: 3.2,
      d: 3.8,
      areaM2: 6.79,
      netAreaM2: 6.79,
      category: 'circulation',
      description: 'Thu gọn mép Đông về X=3,40 m (sảnh rộng 1,24 m: X=2,05..3,29) mở ra Sân thượng trồng rau và Phòng thờ; mái trên đặt bồn inox đứng 1.000 L + bơm tăng áp.',
      features: ['Chiếu tới Nam có lan can rail-t3-stair-south', 'Mái đặt bồn đứng 1.000 L Ø0,96 m đối xứng 7 cm', 'Nhường hoàn toàn dải Đông X=3,40..4,30 cho ánh sáng T2'],
    },
    {
      id: 't3-worship',
      floor: 'T3',
      bay: 3,
      name: 'Phòng thờ gọn (chừa sáng Đông)',
      nameEn: 'Compact Worship Room',
      x: 0.2,
      z: 8.8,
      w: 2.8,
      d: 2.49,
      areaM2: 6.97,
      netAreaM2: 6.97,
      category: 'worship',
      description: 'Thu gọn phía Tây (X=0,20..3,00; Z=8,80..11,29) để chừa hoàn toàn mảng Đông X=3,00..4,30 hở trời lấy sáng cho Hành lang PN2 bên dưới. Mái đặt bồn 1.000 L.',
      features: ['Bàn thờ tựa Bắc nhìn hướng Nam', 'Chừa hở phía Đông cấp sáng cho PN2', 'Mái BTCT đặt gọn bồn nước 1.000 L'],
      doorDirection: 'north',
      doorOpensInto: 't3-worship',
    },
  ],
} as const;

export const WALL_SEGMENTS: readonly WallSegmentSpec[] = [
  // T1 Walls (Y = 0.00..3.40)
  { id: 'w-t1-west', floor: 'T1', x: 0.0, z: 0.0, w: 0.2, d: 16.0, yBase: 0.0, heightM: 3.4, kind: 'exterior' },
  { id: 'w-t1-east', floor: 'T1', x: 4.3, z: 0.0, w: 0.2, d: 16.0, yBase: 0.0, heightM: 3.4, kind: 'exterior' },
  { id: 'w-t1-front-living', floor: 'T1', x: 0.2, z: 1.945, w: 4.1, d: 0.11, yBase: 0.0, heightM: 3.24, kind: 'partition' },
  { id: 'w-t1-wc-south', floor: 'T1', x: 2.05, z: 6.09, w: 1.35, d: 0.11, yBase: 0.0, heightM: 3.24, kind: 'partition' },
  { id: 'w-t1-wc-west', floor: 'T1', x: 2.05, z: 6.2, w: 0.11, d: 2.49, yBase: 0.0, heightM: 3.24, kind: 'partition' },
  { id: 'w-t1-wc-east', floor: 'T1', x: 3.29, z: 6.2, w: 0.11, d: 2.49, yBase: 0.0, heightM: 3.24, kind: 'partition' },
  { id: 'w-t1-stair-north', floor: 'T1', x: 0.2, z: 8.69, w: 1.85, d: 0.11, yBase: 0.0, heightM: 3.24, kind: 'partition' },
  { id: 'w-t1-wc-north', floor: 'T1', x: 2.05, z: 8.69, w: 1.35, d: 0.11, yBase: 0.0, heightM: 3.24, kind: 'partition' },
  { id: 'w-t1-mep-chase', floor: 'T1', x: 2.16, z: 8.47, w: 0.35, d: 0.22, yBase: 0.0, heightM: 3.24, kind: 'partition' },
  { id: 'w-t1-bay4-5', floor: 'T1', x: 0.2, z: 13.745, w: 4.1, d: 0.11, yBase: 0.0, heightM: 3.24, kind: 'partition' },
  { id: 'w-t1-rear', floor: 'T1', x: 0.2, z: 15.8, w: 4.1, d: 0.2, yBase: 0.0, heightM: 3.4, kind: 'exterior' },

  // T2 Walls (Y = 3.40..6.60)
  { id: 'w-t2-west', floor: 'T2', x: 0.0, z: 0.0, w: 0.2, d: 16.0, yBase: 3.4, heightM: 3.2, kind: 'exterior' },
  { id: 'w-t2-east', floor: 'T2', x: 4.3, z: 0.0, w: 0.2, d: 16.0, yBase: 3.4, heightM: 3.2, kind: 'exterior' },
  { id: 'w-t2-balcony-parapet', floor: 'T2', x: 0.2, z: 0.0, w: 4.1, d: 0.12, yBase: 3.4, heightM: 1.05, kind: 'parapet' },
  { id: 'w-t2-balcony-wall', floor: 'T2', x: 0.2, z: 0.945, w: 4.1, d: 0.11, yBase: 3.4, heightM: 3.04, kind: 'partition' },
  { id: 'w-t2-bay1-2', floor: 'T2', x: 0.2, z: 4.89, w: 4.1, d: 0.11, yBase: 3.4, heightM: 3.04, kind: 'partition' },
  { id: 'w-t2-wc-south', floor: 'T2', x: 2.05, z: 5.9, w: 1.35, d: 0.11, yBase: 3.4, heightM: 3.04, kind: 'partition' },
  { id: 'w-t2-wc-west', floor: 'T2', x: 2.05, z: 6.01, w: 0.11, d: 2.68, yBase: 3.4, heightM: 3.04, kind: 'partition' },
  { id: 'w-t2-wc-east', floor: 'T2', x: 3.29, z: 6.01, w: 0.11, d: 2.68, yBase: 3.4, heightM: 3.04, kind: 'partition' },
  { id: 'w-t2-wc-divider', floor: 'T2', x: 2.16, z: 6.89, w: 1.13, d: 0.06, yBase: 3.4, heightM: 2.6, kind: 'partition' },
  { id: 'w-t2-mep-chase', floor: 'T2', x: 2.16, z: 8.47, w: 0.35, d: 0.22, yBase: 3.4, heightM: 3.04, kind: 'partition' },
  { id: 'w-t2-bay2-3', floor: 'T2', x: 0.2, z: 8.69, w: 3.2, d: 0.11, yBase: 3.4, heightM: 3.04, kind: 'partition' },
  { id: 'w-t2-pn2-corridor', floor: 'T2', x: 3.29, z: 8.8, w: 0.11, d: 2.99, yBase: 3.4, heightM: 3.04, kind: 'breezeblock' },
  { id: 'w-t2-bay3-4', floor: 'T2', x: 0.2, z: 11.79, w: 3.2, d: 0.11, yBase: 3.4, heightM: 3.04, kind: 'partition' },
  { id: 'w-t2-pn3-corridor', floor: 'T2', x: 3.29, z: 11.9, w: 0.11, d: 2.79, yBase: 3.4, heightM: 3.04, kind: 'partition' },
  { id: 'w-t2-bay4-5', floor: 'T2', x: 0.2, z: 14.69, w: 4.1, d: 0.11, yBase: 3.4, heightM: 3.04, kind: 'partition' },
  { id: 'w-t2-rear-parapet', floor: 'T2', x: 0.2, z: 15.88, w: 4.1, d: 0.12, yBase: 3.4, heightM: 1.05, kind: 'parapet' },

  // T3 / Tum Walls (Y = 6.60..9.50) — Cut back East edge to X=3.40; East strip X=3.40..4.30 & Bay 4-5 stay OPEN!
  { id: 'w-t3-west-terrace', floor: 'T3', x: 0.0, z: 0.0, w: 0.2, d: 5.0, yBase: 6.6, heightM: 1.05, kind: 'parapet' },
  { id: 'w-t3-east-terrace', floor: 'T3', x: 4.3, z: 0.0, w: 0.2, d: 5.0, yBase: 6.6, heightM: 1.05, kind: 'parapet' },
  { id: 'w-t3-front-parapet', floor: 'T3', x: 0.0, z: 0.0, w: 4.5, d: 0.15, yBase: 6.6, heightM: 1.05, kind: 'parapet' },
  { id: 'w-t3-west-core', floor: 'T3', x: 0.0, z: 5.0, w: 0.2, d: 6.4, yBase: 6.6, heightM: 2.9, kind: 'exterior' },
  { id: 'w-t3-east-core', floor: 'T3', x: 3.29, z: 5.0, w: 0.11, d: 3.8, yBase: 6.6, heightM: 2.9, kind: 'exterior' },
  { id: 'w-t3-bay1-2', floor: 'T3', x: 0.2, z: 4.89, w: 3.2, d: 0.11, yBase: 6.6, heightM: 2.74, kind: 'partition' },
  { id: 'w-t3-terrace-east-rail', floor: 'T3', x: 3.4, z: 4.89, w: 0.9, d: 0.11, yBase: 6.6, heightM: 1.05, kind: 'parapet' },
  { id: 'w-t3-bay2-3', floor: 'T3', x: 0.2, z: 8.69, w: 2.8, d: 0.11, yBase: 6.6, heightM: 2.74, kind: 'partition' },
  { id: 'w-t3-bay2-east-rail', floor: 'T3', x: 3.0, z: 8.69, w: 0.4, d: 0.11, yBase: 6.6, heightM: 1.05, kind: 'parapet' },
  { id: 'w-t3-worship-east', floor: 'T3', x: 3.0, z: 8.69, w: 0.11, d: 2.6, yBase: 6.6, heightM: 2.74, kind: 'partition' },
  { id: 'w-t3-worship-north', floor: 'T3', x: 0.2, z: 11.29, w: 2.91, d: 0.11, yBase: 6.6, heightM: 2.9, kind: 'exterior' },
] as const;

export const DOOR_OPENINGS: readonly DoorOpeningSpec[] = [
  // T1
  {
    id: 'sd-t1-front',
    floor: 'T1',
    wallId: 'w-t1-front-living',
    axis: 'x',
    x: 0.35,
    z: 2.0,
    widthM: 3.8,
    heightM: 2.8,
    kind: 'sliding',
    panels: 4,
    opensInto: 't1-living',
    label: 'Vách kính 2 cánh lùa giữa + 2 vách cố định phòng khách',
  },
  {
    id: 'd-t1-wc',
    floor: 'T1',
    wallId: 'w-t1-wc-east',
    axis: 'z',
    x: 3.345,
    z: 6.25,
    widthM: 0.7,
    heightM: 2.15,
    kind: 'sliding',
    panels: 1,
    opensInto: 't1-wc',
    label: 'Cửa lùa treo ngoài WC trệt (mặt Đông X=3,40)',
  },
  {
    id: 'sd-t1-rear',
    floor: 'T1',
    wallId: 'w-t1-bay4-5',
    axis: 'x',
    x: 0.45,
    z: 13.8,
    widthM: 3.6,
    heightM: 2.8,
    kind: 'sliding',
    panels: 4,
    opensInto: 't1-rear-courtyard',
    label: 'Vách kính 2 cánh lùa + 2 vách cố định ra Vườn sau',
  },

  // T2
  {
    id: 'sd-t2-balcony',
    floor: 'T2',
    wallId: 'w-t2-balcony-wall',
    axis: 'x',
    x: 0.75,
    z: 1.0,
    widthM: 3.0,
    heightM: 2.55,
    kind: 'sliding',
    panels: 3,
    opensInto: 't2-balcony',
    label: 'Cửa kính lùa PN1 ra ban công vuông',
  },
  {
    id: 'd-t2-pn1',
    floor: 'T2',
    wallId: 'w-t2-bay1-2',
    axis: 'x',
    x: 2.25,
    z: 4.945,
    widthM: 0.85,
    heightM: 2.2,
    kind: 'swing',
    hingeX: 2.25,
    hingeZ: 4.89,
    closedDirDeg: 0,
    openDirDeg: 270,
    opensInto: 't2-pn1',
    label: 'Cửa PN1 mở Nam vào phòng từ sảnh T2',
  },
  {
    id: 'd-t2-wc-dry',
    floor: 'T2',
    wallId: 'w-t2-wc-south',
    axis: 'x',
    x: 2.59,
    z: 5.955,
    widthM: 0.7,
    heightM: 2.15,
    kind: 'swing',
    hingeX: 3.29,
    hingeZ: 5.9,
    closedDirDeg: 180,
    openDirDeg: 270,
    opensInto: 't2-hall',
    label: 'Cửa mở quay 0,70 m khu Khô WC T2 (mở Nam ra sảnh trống)',
  },
  {
    id: 'sd-t2-wc-wet',
    floor: 'T2',
    wallId: 'w-t2-wc-divider',
    axis: 'x',
    x: 2.65,
    z: 6.92,
    widthM: 0.62,
    heightM: 2.15,
    kind: 'sliding',
    panels: 1,
    opensInto: 't2-wc-wet',
    label: 'Cửa kính lùa/xếp 1 cánh 0,62 m (+ vách cố định 0,51 m) ngăn Khô–Ướt',
  },
  {
    id: 'd-t2-pn2',
    floor: 'T2',
    wallId: 'w-t2-pn2-corridor',
    axis: 'z',
    x: 3.345,
    z: 8.85,
    widthM: 0.8,
    heightM: 2.2,
    kind: 'swing',
    hingeX: 3.29,
    hingeZ: 8.85,
    closedDirDeg: 90,
    openDirDeg: 180,
    opensInto: 't2-pn2',
    label: 'Cửa PN2 (bé gái 11t) từ hành lang Đông',
  },
  {
    id: 'sd-t2-pn2-corridor',
    floor: 'T2',
    wallId: 'w-t2-pn2-corridor',
    axis: 'z',
    x: 3.345,
    z: 9.75,
    widthM: 2.0,
    heightM: 2.4,
    kind: 'sliding',
    panels: 2,
    opensInto: 't2-east-corridor',
    label: 'Cửa lùa kính dán decal mờ 2,00 m PN2 ra Hành lang sáng Đông',
  },
  {
    id: 'd-t2-pn3',
    floor: 'T2',
    wallId: 'w-t2-pn3-corridor',
    axis: 'z',
    x: 3.345,
    z: 12.0,
    widthM: 0.8,
    heightM: 2.2,
    kind: 'swing',
    hingeX: 3.29,
    hingeZ: 12.0,
    closedDirDeg: 90,
    openDirDeg: 180,
    opensInto: 't2-pn3',
    label: 'Cửa PN3 (anh 16t) mở vào từ hành lang Đông',
  },
  {
    id: 'sd-t2-pn3-loggia',
    floor: 'T2',
    wallId: 'w-t2-bay4-5',
    axis: 'x',
    x: 0.75,
    z: 14.745,
    widthM: 1.8,
    heightM: 2.55,
    kind: 'sliding',
    panels: 2,
    opensInto: 't2-rear-loggia',
    label: 'Cửa lùa kính 1,80 m PN3 ra Lô gia thoáng gió Bắc',
  },
  {
    id: 'd-t2-corridor-loggia',
    floor: 'T2',
    wallId: 'w-t2-bay4-5',
    axis: 'x',
    x: 3.42,
    z: 14.745,
    widthM: 0.8,
    heightM: 2.2,
    kind: 'swing',
    hingeX: 4.22,
    hingeZ: 14.69,
    closedDirDeg: 180,
    openDirDeg: 270,
    opensInto: 't2-east-corridor',
    label: 'Cửa hành lang Đông đi thẳng ra Máy giặt & Lô gia (0 xuyên PN3)',
  },

  // T3 / Tum
  {
    id: 'sd-t3-terrace',
    floor: 'T3',
    wallId: 'w-t3-bay1-2',
    axis: 'x',
    x: 2.1,
    z: 4.945,
    widthM: 1.14,
    heightM: 2.35,
    kind: 'sliding',
    panels: 2,
    opensInto: 't3-front-terrace',
    label: 'Cửa lùa 1,14 m sảnh Tum ra Sân thượng trồng rau',
  },
  {
    id: 'd-t3-worship',
    floor: 'T3',
    wallId: 'w-t3-bay2-3',
    axis: 'x',
    x: 2.05,
    z: 8.745,
    widthM: 0.8,
    heightM: 2.2,
    kind: 'swing',
    hingeX: 2.05,
    hingeZ: 8.8,
    closedDirDeg: 0,
    openDirDeg: 90,
    opensInto: 't3-worship',
    label: 'Cửa Phòng thờ từ sảnh Tum',
  },
] as const;

export const WINDOW_OPENINGS: readonly WindowOpeningSpec[] = [
  {
    id: 'win-t1-rear-louvers',
    floor: 'T1',
    wallId: 'w-t1-rear',
    axis: 'x',
    x: 0.45,
    z: 15.9,
    widthM: 3.6,
    sillY: 2.1,
    headY: 3.2,
    kind: 'louver',
    label: 'Lam chắn bão tường hậu (Y > 2,10 m, full ngang)',
  },
  {
    id: 'win-t2-pn2-clerestory',
    floor: 'T2',
    wallId: 'w-t2-pn2-corridor',
    axis: 'z',
    x: 3.345,
    z: 9.75,
    widthM: 2.0,
    sillY: 2.45,
    headY: 2.95,
    kind: 'breezeblock',
    label: 'Ô bông gió thông khí trên cao PN2',
  },
  {
    id: 'win-t3-worship-east',
    floor: 'T3',
    wallId: 'w-t3-worship-east',
    axis: 'z',
    x: 3.055,
    z: 9.35,
    widthM: 1.4,
    sillY: 0.85,
    headY: 2.35,
    kind: 'sliding',
    label: 'Cửa sổ lấy sáng Phòng thờ nhìn hướng Đông',
  },
] as const;

export const SLAB_CUTOUTS: readonly SlabCutoutSpec[] = [
  {
    id: 'cutout-t2-stairwell',
    floor: 'T2',
    level: 'floor',
    x: 0.2,
    z: 5.9,
    w: 1.85,
    d: 2.9,
    openToSky: false,
    label: 'Ô thông tầng thang T2 (Z=5,90..8,80; chừa chiếu tới Nam 5,00..5,90)',
  },
  {
    id: 'cutout-t2-rear-vent',
    floor: 'T2',
    level: 'floor',
    x: 0.2,
    z: 15.55,
    w: 4.1,
    d: 0.45,
    openToSky: true,
    label: 'Khe thoáng sáng & gió Bắc mở rộng 0,45 m xuống Vườn sau T1 (15,55..16,00)',
  },
  {
    id: 'cutout-t3-stairwell',
    floor: 'T3',
    level: 'floor',
    x: 0.2,
    z: 5.9,
    w: 1.85,
    d: 2.9,
    openToSky: false,
    label: 'Ô thông tầng lồng thang Tum (Z=5,90..8,80; chừa chiếu tới Nam 5,00..5,90)',
  },
  {
    id: 'cutout-t3-east-core-void',
    floor: 'T3',
    level: 'floor',
    x: 3.4,
    z: 5.0,
    w: 0.9,
    d: 3.8,
    openToSky: true,
    label: 'Ô trời mở hoàn toàn trên Hành lang lõi Đông T2 (X=3,40..4,30)',
  },
  {
    id: 'cutout-t3-east-corridor-void',
    floor: 'T3',
    level: 'floor',
    x: 3.0,
    z: 8.8,
    w: 1.3,
    d: 2.6,
    openToSky: true,
    label: 'Ô trời mở hoàn toàn trên Hành lang Đông T2 (cấp sáng cho PN2)',
  },
  {
    id: 'cutout-t3-skylight-roof',
    floor: 'T3',
    level: 'roof',
    x: 0.2,
    z: 5.9,
    w: 1.85,
    d: 2.9,
    openToSky: true,
    label: 'Mái kính giếng trời trên lồng thang (1,85 × 2,90 m = 5,37 m²)',
  },
] as const;

export const FURNITURE_ITEMS: readonly FurnitureItemSpec[] = [
  // ================= T1 (y = 0.00) =================
  {
    id: 't1-motorbike-1',
    floor: 'T1',
    roomId: 't1-porch',
    label: 'Xe máy 1',
    kind: 'motorbike',
    facing: 'east',
    x: 0.3,
    z: 0.22,
    w: 1.8,
    d: 0.62,
    h: 1.08,
    y: 0.0,
    color: '#334155',
  },
  {
    id: 't1-motorbike-2',
    floor: 'T1',
    roomId: 't1-porch',
    label: 'Xe máy 2',
    kind: 'motorbike',
    facing: 'east',
    x: 0.3,
    z: 1.02,
    w: 1.8,
    d: 0.62,
    h: 1.08,
    y: 0.0,
    color: '#475569',
  },
  {
    id: 't1-porch-planter',
    floor: 'T1',
    roomId: 't1-porch',
    label: 'Bồn cây xanh sân trước',
    kind: 'planter',
    facing: 'west',
    x: 3.7,
    z: 0.15,
    w: 0.55,
    d: 1.7,
    h: 0.9,
    y: 0.0,
    color: '#2e6f40',
  },
  {
    id: 't1-sofa-main',
    floor: 'T1',
    roomId: 't1-living',
    label: 'Sofa phòng khách',
    kind: 'sofa',
    facing: 'east',
    x: 0.25,
    z: 2.35,
    w: 0.92,
    d: 2.35,
    h: 0.82,
    y: 0.0,
    color: '#7a6e5d',
  },
  {
    id: 't1-coffee-table',
    floor: 'T1',
    roomId: 't1-living',
    label: 'Bàn trà kính',
    kind: 'table',
    facing: 'east',
    x: 1.48,
    z: 2.95,
    w: 0.68,
    d: 1.15,
    h: 0.42,
    y: 0.0,
    color: '#94a3b8',
  },
  {
    id: 't1-living-cabinet',
    floor: 'T1',
    roomId: 't1-living',
    label: 'Kệ TV tối giản tường Đông',
    kind: 'cabinet',
    facing: 'west',
    x: 3.85,
    z: 2.45,
    w: 0.42,
    d: 2.2,
    h: 0.52,
    y: 0.0,
    color: '#ece5d8',
  },
  {
    id: 't1-living-tv',
    floor: 'T1',
    roomId: 't1-living',
    label: 'TV 65 inch',
    kind: 'tv',
    facing: 'west',
    x: 4.18,
    z: 2.82,
    w: 0.06,
    d: 1.45,
    h: 0.86,
    y: 0.82,
    color: '#0f172a',
  },
  {
    id: 't1-living-art',
    floor: 'T1',
    roomId: 't1-living',
    label: 'Tranh tối giản',
    kind: 'art',
    facing: 'east',
    x: 0.21,
    z: 2.88,
    w: 0.03,
    d: 1.2,
    h: 0.88,
    y: 1.38,
    color: '#e6b8c4',
  },
  {
    id: 't1-understair-storage',
    floor: 'T1',
    roomId: 't1-stair-core',
    label: 'Tủ kho thấp dưới chiếu nghỉ (Z=7,92..8,67)',
    kind: 'storage',
    facing: 'south',
    x: 0.25,
    z: 7.92,
    w: 1.75,
    d: 0.75,
    h: 1.3,
    y: 0.0,
    color: '#d6cfc2',
  },
  {
    id: 't1-wc-lavabo',
    floor: 'T1',
    roomId: 't1-wc',
    label: 'Lavabo WC trệt',
    kind: 'sanitary',
    facing: 'east',
    x: 2.18,
    z: 6.25,
    w: 0.44,
    d: 0.55,
    h: 0.82,
    y: 0.0,
    color: '#f8fafc',
  },
  {
    id: 't1-wc-toilet',
    floor: 'T1',
    roomId: 't1-wc',
    label: 'Bồn cầu WC trệt (thẳng trục T2)',
    kind: 'sanitary',
    facing: 'east',
    x: 2.18,
    z: 7.08,
    w: 0.66,
    d: 0.42,
    h: 0.76,
    y: 0.0,
    color: '#f8fafc',
  },
  {
    id: 't1-kitchen-south',
    floor: 'T1',
    roomId: 't1-kitchen',
    label: 'Tủ bếp & chậu rửa (áp trục nước Z=8,80)',
    kind: 'kitchen-counter',
    facing: 'north',
    x: 0.22,
    z: 8.85,
    w: 3.13,
    d: 0.62,
    h: 0.86,
    y: 0.0,
    color: '#64748b',
  },
  {
    id: 't1-kitchen-west',
    floor: 'T1',
    roomId: 't1-kitchen',
    label: 'Tủ bếp Tây & bếp từ',
    kind: 'kitchen-counter',
    facing: 'east',
    x: 0.22,
    z: 9.47,
    w: 0.62,
    d: 1.5,
    h: 0.86,
    y: 0.0,
    color: '#64748b',
  },
  {
    id: 't1-fridge',
    floor: 'T1',
    roomId: 't1-kitchen',
    label: 'Tủ lạnh gia đình 5 người',
    kind: 'fridge',
    facing: 'east',
    x: 0.22,
    z: 11.02,
    w: 0.68,
    d: 0.72,
    h: 1.82,
    y: 0.0,
    color: '#94a3b8',
  },
  {
    id: 't1-dining-table',
    floor: 'T1',
    roomId: 't1-dining',
    label: 'Bàn ăn 6 ghế gia đình',
    kind: 'table',
    facing: 'east',
    x: 1.8,
    z: 11.68,
    w: 0.95,
    d: 1.6,
    h: 0.75,
    y: 0.0,
    color: '#e2e8f0',
  },
  {
    id: 't1-dining-chairs-west',
    floor: 'T1',
    roomId: 't1-dining',
    label: '3 ghế ăn Tây',
    kind: 'chair',
    facing: 'east',
    x: 1.3,
    z: 11.76,
    w: 0.42,
    d: 1.44,
    h: 0.85,
    y: 0.0,
    color: '#94a3b8',
  },
  {
    id: 't1-dining-chairs-east',
    floor: 'T1',
    roomId: 't1-dining',
    label: '3 ghế ăn Đông',
    kind: 'chair',
    facing: 'west',
    x: 2.83,
    z: 11.76,
    w: 0.42,
    d: 1.44,
    h: 0.85,
    y: 0.0,
    color: '#94a3b8',
  },
  {
    id: 't1-rear-garden-bed',
    floor: 'T1',
    roomId: 't1-rear-courtyard',
    label: 'Vườn cây xanh sau nhà',
    kind: 'planter',
    facing: 'south',
    x: 0.28,
    z: 15.05,
    w: 3.94,
    d: 0.68,
    h: 0.95,
    y: 0.0,
    color: '#2e6f40',
  },
  {
    id: 't1-rear-bench',
    floor: 'T1',
    roomId: 't1-rear-courtyard',
    label: 'Băng ghế thư giãn vườn sau',
    kind: 'bench',
    facing: 'north',
    x: 0.45,
    z: 14.1,
    w: 1.6,
    d: 0.48,
    h: 0.46,
    y: 0.0,
    color: '#b48a60',
  },

  // ================= T2 (y = 3.40) =================
  {
    id: 't2-balcony-planter',
    floor: 'T2',
    roomId: 't2-balcony',
    label: 'Bồn cây ban công tối giản',
    kind: 'planter',
    facing: 'north',
    x: 1.75,
    z: 0.14,
    w: 2.45,
    d: 0.36,
    h: 0.68,
    y: 3.4,
    color: '#2e6f40',
  },
  {
    id: 't2-pn1-bed',
    floor: 'T2',
    roomId: 't2-pn1',
    label: 'Giường Bố mẹ 1,80×2,00 m',
    kind: 'bed',
    facing: 'east',
    x: 0.24,
    z: 1.8,
    w: 2.0,
    d: 1.8,
    h: 0.95,
    y: 3.4,
    color: '#d6cbb8',
  },
  {
    id: 't2-pn1-child-bed',
    floor: 'T2',
    roomId: 't2-pn1',
    label: 'Giường phụ nhỏ bé 4t (1,20×0,68 m)',
    kind: 'bed',
    facing: 'south',
    x: 0.24,
    z: 4.15,
    w: 1.2,
    d: 0.68,
    h: 0.7,
    y: 3.4,
    color: '#93c5fd',
  },
  {
    id: 't2-pn1-wardrobe',
    floor: 'T2',
    roomId: 't2-pn1',
    label: 'Tủ áo PN1 (2,40 m)',
    kind: 'wardrobe',
    facing: 'west',
    x: 3.68,
    z: 1.35,
    w: 0.58,
    d: 2.4,
    h: 2.6,
    y: 3.4,
    color: '#ece5d8',
  },
  {
    id: 't2-pn1-vanity',
    floor: 'T2',
    roomId: 't2-pn1',
    label: 'Bàn làm việc / trang điểm PN1',
    kind: 'table',
    facing: 'south',
    x: 3.16,
    z: 4.24,
    w: 1.1,
    d: 0.55,
    h: 0.75,
    y: 3.4,
    color: '#c7c2b8',
  },
  {
    id: 't2-wc-lavabo',
    floor: 'T2',
    roomId: 't2-wc-dry',
    label: 'Lavabo khô T2',
    kind: 'sanitary',
    facing: 'east',
    x: 2.18,
    z: 6.12,
    w: 0.44,
    d: 0.62,
    h: 0.85,
    y: 3.4,
    color: '#f8fafc',
  },
  {
    id: 't2-wc-toilet',
    floor: 'T2',
    roomId: 't2-wc-wet',
    label: 'Bồn cầu WC chung T2 (thẳng trục T1)',
    kind: 'sanitary',
    facing: 'east',
    x: 2.18,
    z: 7.08,
    w: 0.66,
    d: 0.42,
    h: 0.76,
    y: 3.4,
    color: '#f8fafc',
  },
  {
    id: 't2-pn2-bed',
    floor: 'T2',
    roomId: 't2-pn2',
    label: 'Giường đơn bé gái 11t (1,20×1,95 m)',
    kind: 'bed',
    facing: 'east',
    x: 0.24,
    z: 10.54,
    w: 1.95,
    d: 1.2,
    h: 0.9,
    y: 3.4,
    color: '#e6b8c4',
  },
  {
    id: 't2-pn2-desk',
    floor: 'T2',
    roomId: 't2-pn2',
    label: 'Bàn học bé gái 11t (1,20×0,60 m)',
    kind: 'desk',
    facing: 'north',
    x: 0.24,
    z: 8.84,
    w: 1.2,
    d: 0.6,
    h: 0.75,
    y: 3.4,
    color: '#c7c2b8',
  },
  {
    id: 't2-pn2-wardrobe',
    floor: 'T2',
    roomId: 't2-pn2',
    label: 'Tủ áo bé gái',
    kind: 'wardrobe',
    facing: 'north',
    x: 1.5,
    z: 8.84,
    w: 0.9,
    d: 0.55,
    h: 2.4,
    y: 3.4,
    color: '#ece5d8',
  },
  {
    id: 't2-pn3-bunk-bed',
    floor: 'T2',
    roomId: 't2-pn3',
    label: 'Giường tầng PN3 (1,00×2,00 m)',
    kind: 'bed',
    facing: 'east',
    x: 0.24,
    z: 11.94,
    w: 1.0,
    d: 2.0,
    h: 1.65,
    y: 3.4,
    color: '#93c5fd',
  },
  {
    id: 't2-pn3-wardrobe',
    floor: 'T2',
    roomId: 't2-pn3',
    label: 'Tủ áo PN3 (1,15 m)',
    kind: 'wardrobe',
    facing: 'north',
    x: 1.3,
    z: 11.94,
    w: 1.15,
    d: 0.55,
    h: 2.4,
    y: 3.4,
    color: '#ece5d8',
  },
  {
    id: 't2-pn3-double-desk',
    floor: 'T2',
    roomId: 't2-pn3',
    label: 'Bàn học đôi 1,50×0,60 m (PN3)',
    kind: 'desk',
    facing: 'west',
    x: 2.64,
    z: 13.05,
    w: 0.6,
    d: 1.5,
    h: 0.75,
    y: 3.4,
    color: '#c7c2b8',
  },
  {
    id: 't2-wc-washer',
    floor: 'T2',
    roomId: 't2-rear-loggia',
    label: 'Máy giặt 9 kg Lô gia (mở Đông, ổ ELCB + ống Ø60)',
    kind: 'appliance',
    facing: 'east',
    x: 2.65,
    z: 14.85,
    w: 0.6,
    d: 0.6,
    h: 0.86,
    y: 3.4,
    color: '#e2e8f0',
  },
  {
    id: 't2-loggia-rack',
    floor: 'T2',
    roomId: 't2-rear-loggia',
    label: 'Giàn phơi thông minh lô gia T2',
    kind: 'storage',
    facing: 'south',
    x: 0.75,
    z: 14.9,
    w: 1.75,
    d: 0.48,
    h: 1.85,
    y: 3.4,
    color: '#94a3b8',
  },
  {
    id: 't2-loggia-planter',
    floor: 'T2',
    roomId: 't2-rear-loggia',
    label: 'Chậu cây lô gia sau',
    kind: 'planter',
    facing: 'south',
    x: 0.24,
    z: 14.85,
    w: 0.42,
    d: 0.58,
    h: 0.65,
    y: 3.4,
    color: '#3f8f54',
  },

  // ================= T3 / Tum (y = 6.60) & Roof Tank (y = 9.50) =================
  {
    id: 't3-veg-planter-west',
    floor: 'T3',
    roomId: 't3-front-terrace',
    label: 'Luống rau sạch Tây',
    kind: 'planter',
    facing: 'east',
    x: 0.3,
    z: 0.5,
    w: 0.9,
    d: 3.6,
    h: 0.5,
    y: 6.6,
    color: '#3f8f54',
  },
  {
    id: 't3-veg-planter-east',
    floor: 'T3',
    roomId: 't3-front-terrace',
    label: 'Luống rau sạch Đông',
    kind: 'planter',
    facing: 'west',
    x: 3.3,
    z: 0.5,
    w: 0.9,
    d: 3.6,
    h: 0.5,
    y: 6.6,
    color: '#2e6f40',
  },
  {
    id: 't3-tea-bench',
    floor: 'T3',
    roomId: 't3-front-terrace',
    label: 'Ghế dài thư giãn sân thượng',
    kind: 'bench',
    facing: 'south',
    x: 1.5,
    z: 4.15,
    w: 1.5,
    d: 0.5,
    h: 0.45,
    y: 6.6,
    color: '#b48a60',
  },
  {
    id: 't3-altar',
    floor: 'T3',
    roomId: 't3-worship',
    label: 'Bàn thờ gia tiên (tựa Bắc nhìn Nam)',
    kind: 'altar',
    facing: 'south',
    x: 0.9,
    z: 10.65,
    w: 1.4,
    d: 0.6,
    h: 1.27,
    y: 6.6,
    color: '#78350f',
  },
  {
    id: 't3-water-tank',
    floor: 'T3',
    roomId: 't3-hall',
    label: 'Bồn nước đứng Inox 1.000 L Ø0,96 m (+9,50 m)',
    kind: 'tank',
    facing: 'south',
    x: 2.26,
    z: 6.15,
    w: 0.96,
    d: 0.96,
    h: 1.45,
    y: 9.5,
    color: '#cbd5e1',
  },
] as const;

export const AREA_SUMMARY: readonly AreaSummaryRow[] = [
  { zone: 'Tổng diện tích lô đất', floor: 'ALL', dimensions: '4,50 × 16,00 m', areaM2: 72.0, notes: 'Mặt tiền hướng Nam, thông thủy rộng 4,10 m' },
  { zone: 'Tổng sàn xây dựng quy đổi (< 1 tỷ)', floor: 'ALL', dimensions: 'T1 + T2 + Tum cắt lùi + hệ số sân/mái 30–35%', areaM2: 163.6, notes: 'T1 (~57,6) + sân (3,7) + T2 (65,3) + Tum có mái (24,2) + sân thượng (6,8) + mái Tum (6,0); thang BTCT + thu cửa T1 đạt ~950–995 tr Phủ Lý (cần khảo sát địa chất)' },
  { zone: 'Sân trước xanh & Xe máy', floor: 'T1', dimensions: '4,10 × 2,00 m', areaM2: 8.2, notes: 'Đậu 2–3 xe máy + bồn cây' },
  { zone: 'Phòng khách mở', floor: 'T1', dimensions: '4,10 × 3,00 m', areaM2: 12.3, notes: 'Thông liền sảnh thang 0,90 m, không vách ngăn' },
  { zone: 'Lõi Thang U BTCT + WC trệt + Lối Đông', floor: 'T1', dimensions: '4,10 × 3,80 m', areaM2: 15.58, notes: 'Thang BTCT 19 bậc + kho gầm + WC đủ sen 2,81 m²' },
  { zone: 'Bếp chữ L Nam–Tây & Bàn ăn mở', floor: 'T1', dimensions: '4,10 × 5,00 m', areaM2: 20.5, notes: 'Liên hoàn 5,00 m mở thông hành lang Đông, cửa kính 2 lùa + 2 cố định' },
  { zone: 'Vườn sau cây ưa bóng', floor: 'T1', dimensions: '4,10 × 2,00 m', areaM2: 8.2, notes: 'Thông thủy 8,20 m², không vướng WC, trồng cây ưa bóng' },
  { zone: 'Ban công vuông tối giản', floor: 'T2', dimensions: '4,10 × 1,00 m', areaM2: 4.1, notes: 'Lam thép hộp chắn nắng Tây–Nam + bồn cây' },
  { zone: 'PN1 — Bố mẹ (+ giường nhỏ bé 4t)', floor: 'T2', dimensions: '4,10 × 3,89 m', areaM2: 15.95, notes: 'Full bề ngang + giường phụ 1,20×0,68 m cho bé 4t giai đoạn đầu' },
  { zone: 'WC chung tách Khô – Ướt', floor: 'T2', dimensions: '1,13 × 2,68 m', areaM2: 2.96, notes: 'Khô Lavabo (0,99 m²) + Ướt Cầu & Sen 1,04 m (1,97 m²), cửa lùa/xếp 1 cánh' },
  { zone: 'PN2 — Bé gái 11 tuổi', floor: 'T2', dimensions: '3,09 × 2,99 m', areaM2: 9.24, notes: 'Cửa lùa kính mờ 2,00 m ra Hành lang mái poly dốc 5% lấy sáng' },
  { zone: 'PN3 — Anh 16t (dự phòng bé 4t sau 6t)', floor: 'T2', dimensions: '3,09 × 2,79 m', areaM2: 8.62, notes: 'Tách khỏi hành lang ra lô gia: giường tầng + bàn đôi 1,50 m + cửa lùa 1,80 m' },
  { zone: 'Lô gia giặt phơi T2', floor: 'T2', dimensions: '4,10 × 0,75 m', areaM2: 3.08, notes: 'Vào thẳng từ hành lang Đông, đặt máy giặt quay Đông (1,03 m đứng) + khe thoáng 0,45 m' },
  { zone: 'Sân thượng trồng rau Tum', floor: 'T3', dimensions: '4,10 × 4,74 m', areaM2: 19.43, notes: 'Chừa thép chờ cột sau lên thêm tầng' },
  { zone: 'Phòng thờ gọn Tum', floor: 'T3', dimensions: '2,80 × 2,49 m', areaM2: 6.97, notes: 'Tum lùi mép Đông về X=3,40; mái trên lõi WC đặt bồn đứng Ø0,96 m đối xứng 7 cm' },
] as const;

export const CONFLICT_RESOLUTIONS: readonly ConflictResolutionSpec[] = [
  {
    id: 'res-v3-1',
    topic: '1. Giữ ngân sách < 1 tỷ (BTCT & cắt lùi Tum)',
    draftIssue: '2 thang xương thép hở cổ (lọt khe 139 mm cho bé 4t) + 6 cửa lùa lớn + sàn Tum rộng đẩy tổng chi phí vượt 1 tỷ.',
    lockedResolution: 'Chuyển cả 2 thang sang BTCT kín cổ lát SPC (an toàn + tiết kiệm lớn), thu 2 bộ cửa kính T1 thành 2 lùa + 2 cố định, cắt lùi mép Đông Tum về X=3,40 m (~163,6 m² quy đổi, khảo sát địa chất Phủ Lý trước chốt móng).',
    impactedBaysOrFloors: 'Toàn nhà V3.1',
  },
  {
    id: 'res-v3-2',
    topic: '2. WC 2 tầng xếp chồng đủ 2 sen & Lô gia không xuyên PN3',
    draftIssue: 'T1 thiếu sen, bồn cầu T1–T2 lệch 0,40 m, cửa lùa 2 cánh 0,78 m chui lọt < 0,40 m, máy giặt cấn lối 0,49 m hoặc phải đi xuyên PN3.',
    lockedResolution: 'Kéo hành lang Đông xuyên Khoang 4 ra thẳng Lô gia (cửa 0,80 m) để đặt máy giặt quay Đông; WC T1/T2 xếp thẳng Lavabo → Bồn cầu (X=2,18) → Sen (Z=7,65..8,69) + hộp gen 0,22×0,35 m, cửa khô T2 mở Nam & vách lùa/xếp 1 cánh.',
    impactedBaysOrFloors: 'T1 & T2 Khoang 2–5',
  },
  {
    id: 'res-v3-3',
    topic: '3. Bịt dột trần PN2 & Dời bồn nước khỏi bàn thờ',
    draftIssue: 'Khe hở mái poly (X=3,00..3,40) gây dột 1,04 m² trần PN2 và bồn nước (Z=9,75..10,85) đặt đè lên bàn thờ.',
    lockedResolution: 'Lùi mép sàn/mái Tum về X=3,40 m, lợp mái poly liên tục X=3,00..4,30 (Z=8,8..11,9) & X=3,40..4,30 (Z=5,0..8,8) dốc 5% có lam thoát khí; dời bồn đứng Ø0,96 m lên mái lõi WC (X=2,26..3,22, đối xứng 7 cm) + bơm tăng áp.',
    impactedBaysOrFloors: 'T2 & Tum Khoang 2–3',
  },
  {
    id: 'res-v3-4',
    topic: '4. An toàn bé 4 tuổi & Phân bổ PN1/PN3',
    draftIssue: 'Thang hở cổ 139 mm, T3 mép Nam giếng thang hở rơi 3,20 m, bé 4t bị ghi chung cả PN1 lẫn PN3.',
    lockedResolution: 'Thang BTCT kín cổ (khe sáng giữa 0,25 m), bổ sung rail-t3-stair-south 1,05 m, bỏ rail-t2-stair thừa; bố trí giường phụ 1,20×0,68 m cho bé 4t trong PN1 và giữ yên tĩnh cho anh 16t tại PN3.',
    impactedBaysOrFloors: 'T2 & T3',
  },
  {
    id: 'res-v3-5',
    topic: '5. Đồng bộ tuyệt đối 2D ↔ 3D (SSOT)',
    draftIssue: 'Mái lô gia chờm khe thoáng (15,7 vs 15,55), còn số hardcode xà/parapet/nhà hàng xóm & diện tích vườn sau lệch (8,2 vs 9,02 m²).',
    lockedResolution: 'Đồng bộ rearLoggiaCanopy.zEnd=15,55, nới khe thoáng 0,45 m, đưa tumRoofParapets, coreEastSkylight, purlinXs, builtDepthM và rearYardAreaM2 (8,20 m²) vào SHARED_GEOMETRY.',
    impactedBaysOrFloors: 'Viewer2D & Viewer3D',
  },
] as const;

export const MATERIAL_PALETTE: readonly MaterialSpec[] = [
  {
    id: 'mat-white-stucco',
    name: 'Sơn ngoại thất trắng sứ & xám nhạt',
    role: 'Mặt tiền tối giản vuông vức, chi phí thấp bền màu',
    hex: '#f1ece1',
    finish: 'Sơn mịn chống thấm ngoài trời',
    zones: ['Mặt tiền Nam', 'Tường bao', 'Sân thượng'],
  },
  {
    id: 'mat-steel-louver',
    name: 'Lam thép hộp 40×100 sơn tĩnh điện',
    role: 'Chắn nắng Tây–Nam thay vòm cong & nhôm đắt tiền',
    hex: '#334155',
    finish: 'Thép hộp sơn tĩnh điện xám đậm',
    zones: ['Ban công T2', 'Lan can lô gia'],
  },
  {
    id: 'mat-tile-grey',
    name: 'Gạch Granite 60×60 xám sáng satin',
    role: 'Sàn thông thủy T1 bền đẹp, dễ lau cho nhà 5 người',
    hex: '#b8bec5',
    finish: 'Granite bán bóng kinh tế',
    zones: ['Khách mở', 'Bếp – Ăn', 'Lối đi'],
  },
  {
    id: 'mat-wood-spc',
    name: 'Sàn nhựa hèm khóa SPC vân sồi / gỗ thang',
    role: 'Ấm chân cho 3 phòng ngủ T2 với chi phí hợp lý',
    hex: '#c7c2b8',
    finish: 'SPC chống nước 6 mm',
    zones: ['PN1', 'PN2', 'PN3', 'Bậc thang'],
  },
  {
    id: 'mat-poly-roof',
    name: 'Tấm Polycarbonate đặc lấy sáng 5 mm',
    role: 'Che mưa lấy sáng cho Hành lang Đông & Lô gia phơi T2',
    hex: '#bae6fd',
    finish: 'Polycarbonate chống UV',
    zones: ['Hành lang Đông T2', 'Lô gia phơi T2'],
  },
] as const;

export const HOUSE_SPEC = {
  slug: 'mau-nha-2-tang-4-5x16m',
  version: 'V3.1',
  title: 'Nhà Phố Xanh Tối Giản 4,5 × 16 m — Ngân sách < 1 Tỷ (V3.1)',
  location: {
    city: 'Phủ Lý, Ninh Bình (Hà Nam cũ)',
    latitudeDeg: PHU_LY_LATITUDE,
    facing: 'South' as const,
    facingLabel: 'Hướng Nam',
    climateZone: 'Miền Bắc (Hè đón gió Đông–Nam, Đông đóng van giếng trời chắn gió Bắc)',
  },
  lot: {
    widthM: 4.5,
    depthM: 16.0,
    areaM2: 72.0,
    builtDepthM: SHARED_GEOMETRY.builtDepthM,
    builtFootprintM2: 66.6,
    westWallX: { start: 0.0, end: 0.2, thickness: 0.2 },
    eastWallX: { start: 4.3, end: 4.5, thickness: 0.2 },
    clearInteriorWidthM: 4.1,
    partitionThicknessM: 0.11,
  },
  structuralReserve: {
    currentScope: '2 tầng + Tum cắt lùi (< 1 tỷ, ~163,6 m² quy đổi, 3 PN tại T2 cho 5 người, 2 WC đủ sen xếp chồng, thang BTCT kín cổ)',
    reserveCapacity: 'Dự phòng kết cấu móng, cột, dầm cho quy mô tối đa 3 tầng đủ + 1 tum khi mở rộng sau',
    requiresStructuralEngineerSignOff: true,
  },
  disclaimer:
    'Bản vẽ & mô hình 3D ý tưởng kiến trúc V3.1 (Concept Design tối ưu ngân sách < 1 tỷ; bắt buộc khảo sát địa chất Phủ Lý trước khi chốt móng). Không thay thế hồ sơ xin phép xây dựng, bản vẽ kết cấu/M&E hay hồ sơ thi công có dấu của kiến trúc sư / kỹ sư hành nghề.',
  t2CoreCrossSectionX: {
    bayIndex: 2,
    cutZ: 7.7,
    westWall: 0.2,
    stairWell: 1.85,
    partitionWest: 0.11,
    wcZone: 1.13,
    partitionEast: 0.11,
    eastCorridor: 0.9,
    eastWall: 0.2,
    totalM: 4.5,
    wcSubdivisionsZ: {
      southLanding: { zStart: 5.0, zEnd: 5.9, lengthM: 0.9 },
      southWall: { zStart: 5.9, zEnd: 6.01, thicknessM: 0.11 },
      dryZone: { zStart: 6.01, zEnd: 6.89, lengthM: 0.88, widthM: 1.13 },
      glassDivider: { zStart: 6.89, zEnd: 6.95, thicknessM: 0.06 },
      wetZone: { zStart: 6.95, zEnd: 8.69, lengthM: 1.74, widthM: 1.13 },
      plumbingWall: { zStart: 8.69, zEnd: 8.8, thicknessM: 0.11 },
    },
  },
  bays: BAYS,
  elevations: ELEVATIONS,
  stairs: STAIRS,
  skylight: SKYLIGHT,
  sharedGeometry: SHARED_GEOMETRY,
  roomsByFloor: ROOMS_BY_FLOOR,
  wallSegments: WALL_SEGMENTS,
  doorOpenings: DOOR_OPENINGS,
  windowOpenings: WINDOW_OPENINGS,
  slabCutouts: SLAB_CUTOUTS,
  furnitureItems: FURNITURE_ITEMS,
  areaSummary: AREA_SUMMARY,
  conflictResolutions: CONFLICT_RESOLUTIONS,
  materialPalette: MATERIAL_PALETTE,
} as const;
