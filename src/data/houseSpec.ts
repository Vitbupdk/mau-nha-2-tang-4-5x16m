/**
 * Single Source of Truth (SSOT) — V2-B Architectural Specification:
 * "Nhà 2 Tầng + 1 Tum Xanh 4,5 × 16 m — Phủ Lý, hướng Nam"
 *
 * Coordinate Convention (meters):
 * - X: West (0.00) -> East (4.50). Exterior walls: West 0.00..0.20, East 4.30..4.50.
 *      Clear interior width: 4.10 m. Standard interior partitions: 0.11 m.
 * - Z: South/Front (0.00) -> North/Rear (16.00).
 *      5 bays (V2-B): 5.00 + 3.80 + 2.80 + 2.90 + 1.50 = 16.00 m.
 * - Y: Vertical elevation (m), Sidewalk = -0.20, T1 = 0.00, T2 = 3.50, T3/Tum = 6.80,
 *      Tum Roof = 9.80, Skylight Glass = 10.15.
 *
 * IMPORTANT: Concept-design model only. Not a stamped construction or permit drawing set.
 * Structural reserve capacity is sized for future expansion up to 3 full floors + 1 tum
 * (pending certified structural engineer calculation & foundation check).
 */

export const PHU_LY_LATITUDE = 20.5 as const;

export type FloorId = 'T1' | 'T2' | 'T3';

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
  midLandingZStart: number;
  midLandingZEnd: number;
  flightZStart: number;
  flightZEnd: number;
  topLandingZStart: number;
  topLandingZEnd: number;
  hasMidStep: boolean;
  winders: number;
  blondelMm: number;
  openRiser?: boolean;
  stringerType?: string;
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
  doorDirection?: 'north' | 'south' | 'east' | 'west';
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
    name: 'Khoang 1 — Mặt tiền Nam',
    zStart: 0.0,
    zEnd: 5.0,
    depth: 5.0,
    summaryT1: 'Hiên xanh & đậu xe máy (0.00..1.50) + Phòng khách độc lập (1.50..5.00, sofa chữ L, TV, tranh mộc lan)',
    summaryT2: 'Ban công vòm xanh & lam nắng Tây–Nam (0.00..1.10) + Ngủ chính (1.10..5.00, giường 2.00×1.80, WC riêng 2.28m² cửa đặt phía sảnh thay đồ mở Đông vào trong)',
    summaryT3: 'Sân thượng xanh phía trước ~20.1 m² (pergola, chậu cây viền, bếp BBQ, bàn trà hướng Nam)',
  },
  {
    id: 'bay2',
    index: 2,
    name: 'Khoang 2 — Giếng trời & Lõi thang giữa nhà',
    zStart: 5.0,
    zEnd: 8.8,
    depth: 3.8,
    summaryT1: 'Thang xương thép bậc gỗ hở cổ 19 bậc (0.20..2.05) + Vườn xanh thông trời (0.45..2.65) + Lối đi Đông 1.65m tách Khách–Ăn',
    summaryT2: 'Mặt cắt 4.50m: Thang hở cổ 19 bậc + Sảnh chiếu tới thực 0.90m (Z=7.90..8.80) + Sảnh giữa (0.99m) + Vách (0.11m) + WC chung 2.07m² / Lavabo khô 0.85m² / Lối rẽ 1.15m',
    summaryT3: 'Lồng thang 19 bậc + Sảnh chiếu tới thực (Z=7.90..8.80) + Mái kính giếng trời 2.20×2.20m (4.84 m²) tại +10.15m có van kín mùa đông',
  },
  {
    id: 'bay3',
    index: 3,
    name: 'Khoang 3 — Khu Ăn / PN2 / Phòng thờ',
    zStart: 8.8,
    zEnd: 11.6,
    depth: 2.8,
    summaryT1: 'Phòng ăn mở 6 ghế (8.80..11.60) liên thông trực tiếp Bếp Khoang 4 thành đại sảnh ẩm thực 5.70 m',
    summaryT2: 'Phòng ngủ 2 (~8.04m², cửa sổ giếng trời, bàn học 1.15×0.60 nhận sáng trái, trống ghế 0.90m) + Hành lang Đông 1.00m vách bông gió',
    summaryT3: 'Phòng thờ (tựa tường Bắc kín 11.49..11.60 hướng Nam) + Hành lang Đông 1.00m; mái trên đặt Pin NLMT 12°',
  },
  {
    id: 'bay4',
    index: 4,
    name: 'Khoang 4 — Bếp mở / PN3 / Giặt phơi & Bồn nước',
    zStart: 11.6,
    zEnd: 14.5,
    depth: 2.9,
    summaryT1: 'Bếp mở chữ L + đảo bếp nhỏ (11.60..14.50) nối liền Phòng ăn nhìn thẳng ra Vườn sau thông trời',
    summaryT2: 'Phòng ngủ 3 (~11.44m², giường tầng Tây, bàn học đôi 1.90×0.60 Đông nhận sáng trái từ lô gia, cửa lùa 2.20m)',
    summaryT3: 'Sân giặt phơi có mái che lấy sáng + Bồn nước 1.000L nâng cao trên sàn mái kỹ thuật Y=+9.80m (cột áp 4.20m)',
  },
  {
    id: 'bay5',
    index: 5,
    name: 'Khoang 5 — Vườn sau thông trời & Giếng thoáng Bắc',
    zStart: 14.5,
    zEnd: 16.0,
    depth: 1.5,
    summaryT1: 'Vườn xanh sau thông trời (X=0.20..2.70, 3.25m²) + WC trệt Đông–Bắc (2.81..4.30, cửa mở Tây ra vườn) + lam chắn bão Y>2.20m',
    summaryT2: 'Ô thông trời thẳng xuống vườn T1 (X=0.20..2.30, 3.15m²) + Sàn lô gia xanh đi dạo (X=2.30..4.30)',
    summaryT3: 'Giếng thoáng đứng hở hoàn toàn (không đổ sàn mái)',
  },
] as const;

export const ELEVATIONS: {
  readonly sidewalk: ElevationSpec;
  readonly t1: ElevationSpec;
  readonly t2: ElevationSpec;
  readonly t3: ElevationSpec;
  readonly tumRoof: ElevationSpec;
  readonly skylightGlass: ElevationSpec;
  readonly solarPv: {
    readonly yMin: number;
    readonly yMax: number;
    readonly tiltDeg: number;
    readonly facing: 'South';
    readonly location: string;
  };
} = {
  sidewalk: {
    id: 'sidewalk',
    label: 'Vỉa hè / Mặt đường',
    y: -0.2,
    notes: 'Nền Tầng 1 cao hơn vỉa hè +0.20 m (>= 0.15 m theo TCVN 9411:2012)',
  },
  t1: {
    id: 't1',
    label: 'Cốt sàn Tầng 1 (±0,00)',
    y: 0.0,
    floorToFloorHeight: 3.5,
    clearHeightApprox: 3.25,
    notes: 'Hiên xe – Khách độc lập – Lõi thang hở cổ 19 bậc & Vườn giếng trời – Ăn & Bếp 5,70 m – Vườn sau thông trời',
  },
  t2: {
    id: 't2',
    label: 'Cốt sàn Tầng 2 (+3,50)',
    y: 3.5,
    floorToFloorHeight: 3.3,
    clearHeightApprox: 3.05,
    notes: 'Ngủ chính (WC riêng mở sảnh thay đồ) – Chiếu tới thực 0,90 m & WC chung – PN2 & Hành lang bông gió 1,00 m – PN3 – Lô gia & Ô thông trời',
  },
  t3: {
    id: 't3',
    label: 'Cốt sàn Tầng Tum (+6,80)',
    y: 6.8,
    floorToFloorHeight: 3.0,
    clearHeightApprox: 2.75,
    notes: 'Sân thượng xanh trước – Lồng thang & Sảnh chiếu tới + Giếng trời 4,84 m² – Phòng thờ – Sân giặt phơi – Bồn nước nâng +9,80 m',
  },
  tumRoof: {
    id: 'tumRoof',
    label: 'Mái Tum & Sàn bồn nước (+9,80)',
    y: 9.8,
    notes: 'Mái BTCT chống nóng (XPS/gạch mát) & sàn kỹ thuật bồn nước 1.000 L tại Khoang 4 (+4,20 m áp lực tĩnh trên sen T2)',
  },
  skylightGlass: {
    id: 'skylightGlass',
    label: 'Đỉnh mái kính giếng trời (+10,15)',
    y: 10.15,
    notes: 'Giếng trời 2,20 × 2,20 m (4,84 m²), gờ +0,35 m có van cách nhiệt đóng kín mùa đông + lam chắn bão',
  },
  solarPv: {
    yMin: 9.95,
    yMax: 10.55,
    tiltDeg: 12,
    facing: 'South',
    location: 'Trên mái Phòng thờ Tum (Khoang 3, Z = 8.80..11.60)',
  },
} as const;

export const STAIRS: {
  readonly t1ToT2: StairFlightSpec;
  readonly t2ToT3: StairFlightSpec;
} = {
  t1ToT2: {
    id: 'stair-t1-t2',
    label: 'Cầu thang Tầng 1 → Tầng 2 (hở cổ xương thép)',
    fromFloor: 'T1',
    toFloor: 'T2',
    totalRiseM: 3.5,
    risers: 19,
    riserHeightM: Number((3.5 / 19).toFixed(4)),
    treadDepthM: 0.25,
    treadsPerFlight: 8,
    treadsLengthM: 2.0,
    landingLengthM: 0.9,
    totalLengthM: 3.8,
    xStart: 0.2,
    xEnd: 2.05,
    totalWidthM: 1.85,
    westFlightWidthM: 0.9,
    railingGapM: 0.05,
    railingGlassThicknessMm: 10,
    eastFlightWidthM: 0.9,
    zStart: 5.0,
    zEnd: 8.8,
    midLandingZStart: 5.0,
    midLandingZEnd: 5.9,
    flightZStart: 5.9,
    flightZEnd: 7.9,
    topLandingZStart: 7.9,
    topLandingZEnd: 8.8,
    hasMidStep: true,
    winders: 0,
    blondelMm: Math.round((2 * (3.5 / 19) + 0.25) * 1000),
    openRiser: true,
    stringerType: 'Xương thép mảnh + bậc gỗ sồi hở cổ xuyên sáng (chiếu nghỉ lệch 1 bậc giữa Z=5,00..5,90 + chiếu tới BTCT Z=7,90..8,80)',
  },
  t2ToT3: {
    id: 'stair-t2-t3',
    label: 'Cầu thang Tầng 2 → Tum (hở cổ xương thép)',
    fromFloor: 'T2',
    toFloor: 'T3',
    totalRiseM: 3.3,
    risers: 19,
    riserHeightM: Number((3.3 / 19).toFixed(4)),
    treadDepthM: 0.25,
    treadsPerFlight: 8,
    treadsLengthM: 2.0,
    landingLengthM: 0.9,
    totalLengthM: 3.8,
    xStart: 0.2,
    xEnd: 2.05,
    totalWidthM: 1.85,
    westFlightWidthM: 0.9,
    railingGapM: 0.05,
    railingGlassThicknessMm: 10,
    eastFlightWidthM: 0.9,
    zStart: 5.0,
    zEnd: 8.8,
    midLandingZStart: 5.0,
    midLandingZEnd: 5.9,
    flightZStart: 5.9,
    flightZEnd: 7.9,
    topLandingZStart: 7.9,
    topLandingZEnd: 8.8,
    hasMidStep: true,
    winders: 0,
    blondelMm: Math.round((2 * (3.3 / 19) + 0.25) * 1000),
    openRiser: true,
    stringerType: 'Xương thép mảnh + bậc gỗ sồi hở cổ xuyên sáng (chiếu nghỉ lệch 1 bậc giữa Z=5,00..5,90 + chiếu tới BTCT Z=7,90..8,80)',
  },
} as const;

export const SKYLIGHT: SkylightSpec = {
  xStart: 0.45,
  xEnd: 2.65,
  zStart: 5.4,
  zEnd: 7.6,
  widthX: 2.2,
  depthZ: 2.2,
  areaM2: 4.84,
  roofElevationM: 10.15,
  curbHeightM: 0.35,
  hasHotAirExhaustLouvers: true,
  hasOperableWinterSeal: true,
  glazing: 'Kính an toàn chống UV 2,20×2,20 m (4,84 m²), gờ +0,35 m có van cách nhiệt đóng kín mùa đông + lam chắn bão',
} as const;

export const ROOMS_BY_FLOOR: Record<FloorId, readonly RoomZoneSpec[]> = {
  T1: [
    {
      id: 't1-porch',
      floor: 'T1',
      bay: 1,
      name: 'Hiên xanh & đậu xe máy',
      nameEn: 'Front Green Porch & Motorbike Parking',
      x: 0.2,
      z: 0.0,
      w: 4.1,
      d: 1.5,
      areaM2: 6.15,
      netAreaM2: 5.9,
      category: 'outdoor',
      description: 'Hiên sâu 1,50 m có mái che dưới ban công Tầng 2, đậu 2 xe máy gọn phía Tây, lối đi rộng 1,35 m & bồn cây mặt tiền Nam.',
      features: ['Sâu 1,50 m dưới ban công T2', 'Đậu xe máy gọn phía Tây', 'Cửa kính lùa 4 cánh vào phòng khách'],
    },
    {
      id: 't1-living',
      floor: 'T1',
      bay: 1,
      name: 'Phòng khách độc lập',
      nameEn: 'Independent Living Room',
      x: 0.2,
      z: 1.5,
      w: 4.1,
      d: 3.5,
      areaM2: 14.35,
      netAreaM2: 14.1,
      category: 'living',
      description: 'Tách biệt hoàn toàn khỏi bàn ăn nhờ lõi giếng trời Khoang 2; sofa chữ L tường Tây, tranh mộc lan, TV & tủ be sát trần tường Đông.',
      features: ['Độc lập, không dính bàn ăn sau lưng sofa', 'Sofa chữ L + ghế xoay + tranh mộc lan', 'TV & hệ tủ be sát trần tường Đông'],
    },
    {
      id: 't1-stair-core',
      floor: 'T1',
      bay: 2,
      name: 'Thang hở cổ 19 bậc',
      nameEn: 'Open-Riser Stair Core',
      x: 0.2,
      z: 5.0,
      w: 1.85,
      d: 3.8,
      areaM2: 7.03,
      netAreaM2: 7.03,
      category: 'circulation',
      description: 'Thang xương thép bậc gỗ sồi hở cổ 19 bậc thẳng (0,90+0,05+0,90 m), chiếu nghỉ Nam Z=5,00..5,90 có 1 bậc thẳng giữa, 0 bậc chéo, xuyên sáng xuống vườn giếng trời.',
      features: ['19 bậc hở cổ xuyên sáng tự nhiên', 'Xương thép mảnh + lan can kính 10 mm', 'Không bậc chéo (0 winders)'],
    },
    {
      id: 't1-atrium-passage',
      floor: 'T1',
      bay: 2,
      name: 'Vườn giếng trời & lối đi Đông',
      nameEn: 'Sky-Lit Indoor Green Garden & East Passage',
      x: 2.05,
      z: 5.0,
      w: 2.25,
      d: 3.8,
      areaM2: 8.55,
      netAreaM2: 8.55,
      category: 'circulation',
      description: 'Vườn xanh thông trời trực tiếp dưới giếng trời 4,84 m² (X=0,45..2,65; Z=5,30..7,70) và lối đi Đông rộng 1,65 m (X=2,65..4,30) tách Khách với Ăn.',
      features: ['Vườn xanh đón sáng trực tiếp từ mái kính 4,84 m²', 'Lối đi Đông rộng 1,65 m thoáng đãng', 'Khoảng đệm sinh thái giữa Khách & Bếp–Ăn'],
    },
    {
      id: 't1-dining',
      floor: 'T1',
      bay: 3,
      name: 'Phòng ăn mở',
      nameEn: 'Open Dining Room',
      x: 0.2,
      z: 8.8,
      w: 4.1,
      d: 2.8,
      areaM2: 11.48,
      netAreaM2: 11.2,
      category: 'living',
      description: 'Đặt tại Khoang 3 liền kề trực tiếp với Bếp Khoang 4 tạo đại sảnh Ăn–Bếp liên hoàn 5,70 m, chỉ cách đảo bếp 1,35 m không qua cầu thang.',
      features: ['Trục Ăn–Bếp liên hoàn 5,70 m', 'Bàn ăn đá 6 ghế nỉ xám', 'Nhìn thẳng vườn giếng trời Nam & vườn sau Bắc'],
    },
    {
      id: 't1-kitchen',
      floor: 'T1',
      bay: 4,
      name: 'Bếp mở chữ L & đảo bếp',
      nameEn: 'Open L-Shaped Kitchen & Island',
      x: 0.2,
      z: 11.6,
      w: 4.1,
      d: 2.9,
      areaM2: 11.89,
      netAreaM2: 11.5,
      category: 'living',
      description: 'Tủ chữ L cánh xám bóng, kính xanh ngọc, đá đen, đảo bếp nhỏ; cửa lùa 2,20 m mở thẳng ra vườn sau thông trời đón ánh sáng thật.',
      features: ['Tủ chữ L xám bóng + kính xanh ngọc', 'Đảo bếp nối liền bàn ăn Khoang 3', 'Mở thẳng ra vườn sau thông trời'],
    },
    {
      id: 't1-rear-courtyard',
      floor: 'T1',
      bay: 5,
      name: 'Vườn sau thông trời',
      nameEn: 'True Sky-Lit Rear Green Garden',
      x: 0.2,
      z: 14.5,
      w: 2.5,
      d: 1.3,
      areaM2: 3.25,
      netAreaM2: 3.25,
      category: 'outdoor',
      description: 'Sân vườn sau nhận ánh sáng trời trực tiếp qua ô thông tầng T2 (X=0,20..2,30) và lam chắn bão tường hậu phía trên Y=2,20 m.',
      features: ['Thông trời thực qua ô cắt sàn T2 (3,15 m²)', 'Lam chắn bão tường hậu trên cao độ +2,20 m', 'Cấp sáng & thoát mùi trực tiếp cho Bếp'],
    },
    {
      id: 't1-wc',
      floor: 'T1',
      bay: 5,
      name: 'WC trệt cuối nhà',
      nameEn: 'Ground Floor Rear WC',
      x: 2.81,
      z: 14.61,
      w: 1.49,
      d: 1.19,
      areaM2: 1.94,
      netAreaM2: 1.77,
      category: 'wet',
      description: 'Đặt góc Đông–Bắc cuối nhà; cửa mở hướng Tây ra Vườn sau thông trời (tuyệt đối không mở vào bếp).',
      features: ['Cửa mở hướng Tây ra vườn sau', 'Không mở thẳng vào bếp', 'Cửa chớp thoáng gió hậu'],
      doorDirection: 'west',
      doorOpensInto: 't1-rear-courtyard',
    },
  ],
  T2: [
    {
      id: 't2-balcony',
      floor: 'T2',
      bay: 1,
      name: 'Ban công vòm xanh & lam nắng',
      nameEn: 'Arched Green Balcony & Sun Louvers',
      x: 0.2,
      z: 0.0,
      w: 4.1,
      d: 1.1,
      areaM2: 4.51,
      netAreaM2: 4.51,
      category: 'outdoor',
      description: 'Ban công mặt tiền vòm cong 1,10 m kết hợp lam dọc gỗ/nhôm chắn nắng Tây–Nam và bồn cây rủ xanh.',
      features: ['Vòm cong mặt tiền Nam', 'Lam dọc chắn nắng Tây–Nam', 'Bồn cây rủ che nắng'],
    },
    {
      id: 't2-master-bedroom',
      floor: 'T2',
      bay: 1,
      name: 'Phòng ngủ chính',
      nameEn: 'Master Bedroom',
      x: 0.2,
      z: 1.1,
      w: 4.1,
      d: 3.9,
      areaM2: 15.99,
      netAreaM2: 13.1,
      category: 'bedroom',
      description: 'Giường 2,00×1,80 m tựa tường Tây, trống ≥0,55 m ba phía; cửa vào mở trực tiếp từ sảnh giữa Khoang 2; khu thay đồ phía Bắc.',
      features: ['Giường 1,80×2,00 m thoáng ≥0,55 m quanh giường', 'Vào thẳng từ sảnh giữa (không qua hành lang dài)', 'Sảnh đệm thay đồ tách riêng cửa WC'],
      doorDirection: 'north',
      doorOpensInto: 't2-landing',
    },
    {
      id: 't2-master-wc',
      floor: 'T2',
      bay: 1,
      name: 'WC riêng ngủ chính',
      nameEn: 'Master En-Suite WC',
      x: 2.95,
      z: 3.2,
      w: 1.35,
      d: 1.69,
      areaM2: 2.43,
      netAreaM2: 2.28,
      category: 'wet',
      description: 'WC khép kín 1,35×1,69 m (2,28 m² thông thủy) ở góc Đông–Bắc Khoang 1; cửa đặt phía sảnh thay đồ (không đối diện giường) mở Đông vào trong WC & chung hộp kỹ thuật với WC chung tại Z=5,00.',
      features: ['Diện tích thông thủy 2,28 m²', 'Cửa mở Đông vào trong WC tại sảnh thay đồ, không chiếu giường', 'Chung hộp trục đứng Đông tại Z=5,00'],
      doorDirection: 'east',
      doorOpensInto: 't2-master-wc',
    },
    {
      id: 't2-stair-well',
      floor: 'T2',
      bay: 2,
      name: 'Lồng thang hở cổ T2',
      nameEn: 'T2 Open-Riser Stairwell',
      x: 0.2,
      z: 5.0,
      w: 1.85,
      d: 2.9,
      areaM2: 5.37,
      netAreaM2: 5.37,
      category: 'circulation',
      description: 'Thang xương thép bậc hở cổ 19 bậc (h=0,1737 m, b=0,25 m) đi lên Tum dưới giếng trời 4,84 m² (Z=5,00..7,90).',
      features: ['19 bậc hở cổ lên Tum', 'Lan can kính 10 mm dọc X=2,05 (Z=5,00..7,90)', 'Đón sáng trực tiếp từ giếng trời 4,84 m²'],
    },
    {
      id: 't2-landing',
      floor: 'T2',
      bay: 2,
      name: 'Sảnh giữa & chiếu tới T2',
      nameEn: 'T2 Center & Top Landing',
      x: 2.05,
      z: 5.0,
      w: 0.99,
      d: 3.8,
      areaM2: 5.43,
      netAreaM2: 5.43,
      category: 'circulation',
      description: 'Sảnh phân phối trung tâm rộng 0,99 m nối liền bản chiếu tới BTCT thực 0,90 m (X=0,20..3,04; Z=7,90..8,80), kết nối trực tiếp Ngủ chính, WC chung, Lavabo khô, PN2 và hành lang tới PN3.',
      features: ['Chiếu tới BTCT thực Z=7,90..8,80 đón bước từ vế 2', 'Lan can kính bên giếng trời sáng rực (Z=5,00..7,90)', 'Kết nối trực tiếp 3 phòng ngủ độc lập'],
    },
    {
      id: 't2-wc-common',
      floor: 'T2',
      bay: 2,
      name: 'WC & tắm kín T2',
      nameEn: 'T2 Enclosed WC & Shower',
      x: 3.15,
      z: 5.0,
      w: 1.15,
      d: 1.8,
      areaM2: 2.07,
      netAreaM2: 2.07,
      category: 'wet',
      description: 'Khoang WC & tắm đứng 1,15×1,80 m (2,07 m²) đấu lưng trực tiếp WC Master tại Z=5,00, cửa Z=5,95..6,65 mở Đông vào trong WC.',
      features: ['Kích thước 1,15 × 1,80 m = 2,07 m²', 'Đấu lưng trục cấp thoát nước với WC Master', 'Quạt hút khí thải trục kỹ thuật Đông'],
      doorDirection: 'west',
      doorOpensInto: 't2-landing',
    },
    {
      id: 't2-lavabo-alcove',
      floor: 'T2',
      bay: 2,
      name: 'Hốc Lavabo khô T2',
      nameEn: 'T2 Dry Lavabo Alcove',
      x: 3.15,
      z: 6.91,
      w: 1.15,
      d: 0.74,
      areaM2: 0.85,
      netAreaM2: 0.85,
      category: 'wet',
      description: 'Bồn rửa mặt khô 1,15×0,74 m mở thẳng ra sảnh giữa, tách khô–ướt tiện dụng cho gia đình 5 người.',
      features: ['Thiết kế khô–ướt tách rời', 'Mở ra sảnh giữa không chiếm lối đi'],
    },
    {
      id: 't2-east-turn',
      floor: 'T2',
      bay: 2,
      name: 'Lối rẽ hành lang Đông T2',
      nameEn: 'T2 East Corridor Turn',
      x: 3.15,
      z: 7.65,
      w: 1.15,
      d: 1.15,
      areaM2: 1.32,
      netAreaM2: 1.32,
      category: 'circulation',
      description: 'Khoang rẽ rộng 1,15×1,15 m chuyển hướng mượt từ sảnh giữa sang hành lang Đông Khoang 3.',
      features: ['Rộng 1,15 × 1,15 m', 'Nối liền sảnh giữa → hành lang Khoang 3'],
    },
    {
      id: 't2-bedroom-2',
      floor: 'T2',
      bay: 3,
      name: 'Phòng ngủ 2',
      nameEn: 'Bedroom 2',
      x: 0.2,
      z: 8.8,
      w: 2.99,
      d: 2.69,
      areaM2: 8.04,
      netAreaM2: 8.04,
      category: 'bedroom',
      description: 'Giường 1,40×1,88 m, tủ lùa, bàn học 1,15×0,60 m tựa tường Tây nhận sáng TRÁI từ cửa sổ 1,50 m nhìn thẳng giếng trời, khoảng kéo ghế 0,90 m; vách Đông có bông gió & cấp khí tươi.',
      features: ['Bàn học 1,15×0,60 m sáng TRÁI, trống ghế 0,90 m', 'Cửa sổ rộng 1,50 m nhìn thẳng giếng trời', 'Bông gió trên cao & ống khí tươi điều hòa đêm'],
      doorDirection: 'south',
      doorOpensInto: 't2-landing',
    },
    {
      id: 't2-east-corridor',
      floor: 'T2',
      bay: 3,
      name: 'Hành lang Đông T2',
      nameEn: 'T2 East Corridor',
      x: 3.3,
      z: 8.8,
      w: 1.0,
      d: 2.8,
      areaM2: 2.8,
      netAreaM2: 2.8,
      category: 'circulation',
      description: 'Hành lang rộng 1,00 m đi tới Phòng ngủ 3; vách ngăn với PN2 có ô gạch bông gió trên cao mượn sáng giếng trời.',
      features: ['Rộng thông thủy 1,00 m', 'Vách bông gió trên cao thoáng sáng', 'Dẫn thẳng tới cửa PN3 (X=3,35..4,15)'],
    },
    {
      id: 't2-bedroom-3',
      floor: 'T2',
      bay: 4,
      name: 'Phòng ngủ 3',
      nameEn: 'Bedroom 3',
      x: 0.2,
      z: 11.6,
      w: 4.1,
      d: 2.79,
      areaM2: 11.44,
      netAreaM2: 11.44,
      category: 'bedroom',
      description: 'Giường tầng 1,00×2,00 m sát tường Tây, tủ 1,60×0,55 m, bàn học đôi 1,90×0,60 m tường Đông nhận sáng TRÁI từ cửa lùa lô gia 2,20 m, trống 2,40 m tới giường.',
      features: ['Bàn học đôi 1,90×0,60 m sáng TRÁI, không chắn cửa', 'Khoảng trống ghế 2,40 m tới giường tầng', 'Cửa lùa 2,20 m ra lô gia xanh Bắc'],
      doorDirection: 'south',
      doorOpensInto: 't2-east-corridor',
    },
    {
      id: 't2-rear-loggia',
      floor: 'T2',
      bay: 5,
      name: 'Lô gia xanh & ô thông trời sau',
      nameEn: 'Rear Green Loggia & Sky-Lit Void',
      x: 0.2,
      z: 14.5,
      w: 4.1,
      d: 1.5,
      areaM2: 6.15,
      netAreaM2: 2.6,
      category: 'outdoor',
      description: 'Nửa Tây (X=0,20..2,30; 3,15 m²) là ô thông trời xuống Vườn sau T1; nửa Đông (X=2,30..4,30) là sàn lô gia xanh đón gió Bắc cho PN3.',
      features: ['Ô thông trời 2,10×1,50 m xuống vườn T1', 'Sàn lô gia đi dạo 2,00×1,50 m phía Đông', 'Lan can kính an toàn & bồn cây xanh'],
    },
  ],
  T3: [
    {
      id: 't3-front-terrace',
      floor: 'T3',
      bay: 1,
      name: 'Sân thượng xanh trước',
      nameEn: 'Front Green Rooftop Terrace',
      x: 0.2,
      z: 0.0,
      w: 4.1,
      d: 5.0,
      areaM2: 20.5,
      netAreaM2: 20.1,
      category: 'outdoor',
      description: 'Sân thượng ~20,1 m² có giàn lam pergola, bồn cây quanh chu vi, quầy BBQ có chậu rửa và bàn trà hướng Nam; vào thẳng từ sảnh Tum.',
      features: ['Giàn pergola che nắng nhẹ', 'Quầy BBQ + bồn rửa ngoài trời', 'Bàn trà hướng Nam tiếp cận trực tiếp từ sảnh Tum'],
    },
    {
      id: 't3-stair-enclosure',
      floor: 'T3',
      bay: 2,
      name: 'Lồng thang & giếng trời Tum',
      nameEn: 'Tum Stair Enclosure & Enlarged Skylight',
      x: 0.2,
      z: 5.0,
      w: 1.85,
      d: 2.9,
      areaM2: 5.37,
      netAreaM2: 5.37,
      category: 'circulation',
      description: 'Ô thang lên tum kết hợp giếng trời mở rộng 2,20×2,20 m (4,84 m²) tại +10,15 m, có van cách nhiệt đóng kín mùa đông + lam chắn bão.',
      features: ['Giếng trời 2,20×2,20 m = 4,84 m²', 'Van cách nhiệt đóng kín gió bấc mùa đông', 'Lam chắn bão +0,35 m thoát khí nóng mùa hè'],
    },
    {
      id: 't3-hall',
      floor: 'T3',
      bay: 2,
      name: 'Sảnh Tum & chiếu tới thực',
      nameEn: 'Tum Hall & Concrete Top Landing',
      x: 2.05,
      z: 5.0,
      w: 2.25,
      d: 3.8,
      areaM2: 10.22,
      netAreaM2: 10.22,
      category: 'circulation',
      description: 'Sảnh trung tâm tầng Tum nối liền bản chiếu tới BTCT thực 0,90 m (Z=7,90..8,80), mở thẳng ra Sân thượng xanh phía Nam, dẫn sang Phòng thờ và Hành lang Đông Khoang 3.',
      features: ['Chiếu tới BTCT thực Z=7,90..8,80 hoàn toàn thông thoáng', 'Kết nối thẳng sân thượng BBQ phía Nam', 'Thông sang hành lang Đông Khoang 3'],
    },
    {
      id: 't3-worship',
      floor: 'T3',
      bay: 3,
      name: 'Phòng thờ',
      nameEn: 'Worship Room',
      x: 0.2,
      z: 8.8,
      w: 2.99,
      d: 2.69,
      areaM2: 8.04,
      netAreaM2: 8.04,
      category: 'worship',
      description: 'Phòng thờ trang nghiêm ~8,04 m², bàn thờ gỗ tựa tường Bắc kín (Z=11,49..11,60) nhìn hướng Nam; mái trên đặt giàn pin mặt trời 12°.',
      features: ['Bàn thờ tựa tường Bắc kín nhìn Nam', 'Không đặt WC hay bồn nước phía trên', 'Mái trên lắp giàn pin NLMT 12° hướng Nam'],
    },
    {
      id: 't3-east-corridor',
      floor: 'T3',
      bay: 3,
      name: 'Hành lang Đông Tum',
      nameEn: 'Tum East Corridor',
      x: 3.3,
      z: 8.8,
      w: 1.0,
      d: 2.8,
      areaM2: 2.8,
      netAreaM2: 2.8,
      category: 'circulation',
      description: 'Hành lang rộng 1,00 m nối từ sảnh Tum ra sân giặt phơi phía Bắc mà không đi xuyên qua Phòng thờ.',
      features: ['Rộng thông thủy 1,00 m (>= 0,95 m)', 'Không đi xuyên phòng thờ', 'Kết nối sảnh Tum → sân giặt phơi'],
    },
    {
      id: 't3-laundry',
      floor: 'T3',
      bay: 4,
      name: 'Sân giặt phơi & bệ kỹ thuật (+9,80 m)',
      nameEn: 'Covered Laundry Terrace & Elevated Tank Slab',
      x: 0.2,
      z: 11.6,
      w: 4.1,
      d: 2.9,
      areaM2: 11.89,
      netAreaM2: 11.6,
      category: 'utility',
      description: 'Sân giặt phơi có mái lấy sáng; bồn nước inox 1.000 L đặt nâng trên sàn mái kỹ thuật tại cao độ Y = +9,80 m (tạo cột áp tĩnh 4,20 m trên sen tắm T2).',
      features: ['Bồn nước 1.000 L nâng cao tại Y=+9,80 m', 'Áp lực nước tự nhiên 4,20 m trên sen T2', 'Máy giặt/sấy + giàn phơi thông thoáng'],
    },
    {
      id: 't3-rear-shaft',
      floor: 'T3',
      bay: 5,
      name: 'Giếng thoáng đứng sau',
      nameEn: 'Open Vertical Rear Shaft',
      x: 0.2,
      z: 14.5,
      w: 4.1,
      d: 1.5,
      areaM2: 6.15,
      netAreaM2: 6.15,
      category: 'outdoor',
      description: 'Khoảng thông tầng đứng phía Bắc (không đổ sàn) nối liền với ô cắt sàn T2 giúp Vườn sau T1 đón ánh nắng trời trực tiếp.',
      features: ['Không đổ sàn mái', 'Cấp sáng & đối lưu thẳng xuống vườn T1'],
    },
  ],
} as const;

export const WALL_SEGMENTS: readonly WallSegmentSpec[] = [
  // T1 Walls (Y = 0.00..3.50)
  { id: 'w-t1-west', floor: 'T1', x: 0.0, z: 0.0, w: 0.2, d: 16.0, yBase: 0.0, heightM: 3.5, kind: 'exterior' },
  { id: 'w-t1-east', floor: 'T1', x: 4.3, z: 0.0, w: 0.2, d: 16.0, yBase: 0.0, heightM: 3.5, kind: 'exterior' },
  { id: 'w-t1-front-living', floor: 'T1', x: 0.2, z: 1.44, w: 4.1, d: 0.11, yBase: 0.0, heightM: 3.36, kind: 'partition' },
  { id: 'w-t1-bay4-5', floor: 'T1', x: 0.2, z: 14.39, w: 2.5, d: 0.11, yBase: 0.0, heightM: 3.36, kind: 'partition' },
  { id: 'w-t1-wc-south', floor: 'T1', x: 2.7, z: 14.5, w: 1.6, d: 0.11, yBase: 0.0, heightM: 3.36, kind: 'partition' },
  { id: 'w-t1-wc-west', floor: 'T1', x: 2.7, z: 14.61, w: 0.11, d: 1.19, yBase: 0.0, heightM: 3.36, kind: 'partition' },
  { id: 'w-t1-rear', floor: 'T1', x: 0.2, z: 15.8, w: 4.1, d: 0.2, yBase: 0.0, heightM: 3.5, kind: 'exterior' },

  // T2 Walls (Y = 3.50..6.80)
  { id: 'w-t2-west', floor: 'T2', x: 0.0, z: 0.0, w: 0.2, d: 16.0, yBase: 3.5, heightM: 3.3, kind: 'exterior' },
  { id: 'w-t2-east', floor: 'T2', x: 4.3, z: 0.0, w: 0.2, d: 16.0, yBase: 3.5, heightM: 3.3, kind: 'exterior' },
  { id: 'w-t2-balcony-parapet', floor: 'T2', x: 0.2, z: 0.0, w: 4.1, d: 0.12, yBase: 3.5, heightM: 1.05, kind: 'parapet' },
  { id: 'w-t2-balcony-wall', floor: 'T2', x: 0.2, z: 0.99, w: 4.1, d: 0.11, yBase: 3.5, heightM: 3.16, kind: 'partition' },
  { id: 'w-t2-master-wc-south', floor: 'T2', x: 2.84, z: 3.09, w: 1.46, d: 0.11, yBase: 3.5, heightM: 3.16, kind: 'partition' },
  { id: 'w-t2-master-wc-west', floor: 'T2', x: 2.84, z: 3.2, w: 0.11, d: 1.69, yBase: 3.5, heightM: 3.16, kind: 'partition' },
  { id: 'w-t2-bay1-2', floor: 'T2', x: 0.2, z: 4.89, w: 4.1, d: 0.11, yBase: 3.5, heightM: 3.16, kind: 'partition' },
  { id: 'w-t2-core-wc-west', floor: 'T2', x: 3.04, z: 5.0, w: 0.11, d: 1.91, yBase: 3.5, heightM: 3.16, kind: 'partition' },
  { id: 'w-t2-core-wc-lavabo', floor: 'T2', x: 3.15, z: 6.8, w: 1.15, d: 0.11, yBase: 3.5, heightM: 3.16, kind: 'partition' },
  { id: 'w-t2-bay2-3', floor: 'T2', x: 0.2, z: 8.69, w: 3.1, d: 0.11, yBase: 3.5, heightM: 3.16, kind: 'partition' },
  { id: 'w-t2-pn2-corridor', floor: 'T2', x: 3.19, z: 8.8, w: 0.11, d: 2.69, yBase: 3.5, heightM: 3.16, kind: 'breezeblock' },
  { id: 'w-t2-bay3-4', floor: 'T2', x: 0.2, z: 11.49, w: 4.1, d: 0.11, yBase: 3.5, heightM: 3.16, kind: 'partition' },
  { id: 'w-t2-bay4-5', floor: 'T2', x: 0.2, z: 14.39, w: 4.1, d: 0.11, yBase: 3.5, heightM: 3.16, kind: 'partition' },
  { id: 'w-t2-loggia-void-rail', floor: 'T2', x: 2.25, z: 14.5, w: 0.1, d: 1.38, yBase: 3.5, heightM: 1.05, kind: 'parapet' },
  { id: 'w-t2-loggia-rear-parapet', floor: 'T2', x: 2.25, z: 15.88, w: 2.05, d: 0.12, yBase: 3.5, heightM: 1.05, kind: 'parapet' },

  // T3 / Tum Walls (Y = 6.80..9.80)
  { id: 'w-t3-west', floor: 'T3', x: 0.0, z: 0.0, w: 0.2, d: 14.5, yBase: 6.8, heightM: 3.0, kind: 'exterior' },
  { id: 'w-t3-east', floor: 'T3', x: 4.3, z: 0.0, w: 0.2, d: 14.5, yBase: 6.8, heightM: 3.0, kind: 'exterior' },
  { id: 'w-t3-front-parapet', floor: 'T3', x: 0.0, z: 0.0, w: 4.5, d: 0.15, yBase: 6.8, heightM: 1.05, kind: 'parapet' },
  { id: 'w-t3-bay1-2', floor: 'T3', x: 0.2, z: 4.89, w: 4.1, d: 0.11, yBase: 6.8, heightM: 2.86, kind: 'partition' },
  { id: 'w-t3-bay2-3', floor: 'T3', x: 0.2, z: 8.69, w: 3.1, d: 0.11, yBase: 6.8, heightM: 2.86, kind: 'partition' },
  { id: 'w-t3-worship-corridor', floor: 'T3', x: 3.19, z: 8.8, w: 0.11, d: 2.69, yBase: 6.8, heightM: 2.86, kind: 'partition' },
  { id: 'w-t3-bay3-4', floor: 'T3', x: 0.2, z: 11.49, w: 4.1, d: 0.11, yBase: 6.8, heightM: 2.86, kind: 'partition' },
  { id: 'w-t3-bay4-5-rail', floor: 'T3', x: 0.2, z: 14.4, w: 4.1, d: 0.1, yBase: 6.8, heightM: 1.05, kind: 'parapet' },
] as const;

export const DOOR_OPENINGS: readonly DoorOpeningSpec[] = [
  // T1
  {
    id: 'sd-t1-front',
    floor: 'T1',
    wallId: 'w-t1-front-living',
    axis: 'x',
    x: 0.35,
    z: 1.495,
    widthM: 3.8,
    heightM: 2.85,
    kind: 'sliding',
    panels: 4,
    opensInto: 't1-living',
    label: 'Cửa kính lùa phòng khách',
  },
  {
    id: 'sd-t1-rear',
    floor: 'T1',
    wallId: 'w-t1-bay4-5',
    axis: 'x',
    x: 0.35,
    z: 14.445,
    widthM: 2.2,
    heightM: 2.65,
    kind: 'sliding',
    panels: 2,
    opensInto: 't1-rear-courtyard',
    label: 'Cửa lùa bếp ra vườn sau',
  },
  {
    id: 'd-t1-wc',
    floor: 'T1',
    wallId: 'w-t1-wc-west',
    axis: 'z',
    x: 2.755,
    z: 14.75,
    widthM: 0.7,
    heightM: 2.15,
    kind: 'swing',
    hingeX: 2.7,
    hingeZ: 14.75,
    closedDirDeg: 90,
    openDirDeg: 180,
    opensInto: 't1-rear-courtyard',
    label: 'Cửa WC trệt mở Tây ra vườn sau',
  },

  // T2
  {
    id: 'sd-t2-balcony',
    floor: 'T2',
    wallId: 'w-t2-balcony-wall',
    axis: 'x',
    x: 1.0,
    z: 1.045,
    widthM: 2.5,
    heightM: 2.55,
    kind: 'sliding',
    panels: 3,
    opensInto: 't2-balcony',
    label: 'Cửa kính ban công vòm',
  },
  {
    id: 'd-t2-master',
    floor: 'T2',
    wallId: 'w-t2-bay1-2',
    axis: 'x',
    x: 2.04,
    z: 4.945,
    widthM: 0.8,
    heightM: 2.2,
    kind: 'swing',
    hingeX: 2.04,
    hingeZ: 4.89,
    closedDirDeg: 0,
    openDirDeg: 270,
    opensInto: 't2-master-bedroom',
    label: 'Cửa phòng ngủ chính từ sảnh giữa',
  },
  {
    id: 'd-t2-master-wc',
    floor: 'T2',
    wallId: 'w-t2-master-wc-west',
    axis: 'z',
    x: 2.895,
    z: 4.05,
    widthM: 0.7,
    heightM: 2.15,
    kind: 'swing',
    hingeX: 2.95,
    hingeZ: 4.75,
    closedDirDeg: 270,
    openDirDeg: 0,
    opensInto: 't2-master-wc',
    label: 'Cửa WC Master mở Đông vào trong WC (tại sảnh thay đồ)',
  },
  {
    id: 'd-t2-wc-common',
    floor: 'T2',
    wallId: 'w-t2-core-wc-west',
    axis: 'z',
    x: 3.095,
    z: 5.95,
    widthM: 0.7,
    heightM: 2.15,
    kind: 'swing',
    hingeX: 3.15,
    hingeZ: 6.65,
    closedDirDeg: 270,
    openDirDeg: 0,
    opensInto: 't2-wc-common',
    label: 'Cửa WC chung mở Đông vào trong',
  },
  {
    id: 'd-t2-pn2',
    floor: 'T2',
    wallId: 'w-t2-bay2-3',
    axis: 'x',
    x: 2.2,
    z: 8.745,
    widthM: 0.78,
    heightM: 2.2,
    kind: 'swing',
    hingeX: 2.98,
    hingeZ: 8.8,
    closedDirDeg: 180,
    openDirDeg: 90,
    opensInto: 't2-bedroom-2',
    label: 'Cửa PN2 từ sảnh chiếu tới',
  },
  {
    id: 'd-t2-pn3',
    floor: 'T2',
    wallId: 'w-t2-bay3-4',
    axis: 'x',
    x: 3.35,
    z: 11.545,
    widthM: 0.8,
    heightM: 2.2,
    kind: 'swing',
    hingeX: 4.15,
    hingeZ: 11.6,
    closedDirDeg: 180,
    openDirDeg: 90,
    opensInto: 't2-bedroom-3',
    label: 'Cửa PN3 từ hành lang Đông',
  },
  {
    id: 'sd-t2-pn3-loggia',
    floor: 'T2',
    wallId: 'w-t2-bay4-5',
    axis: 'x',
    x: 1.35,
    z: 14.445,
    widthM: 2.2,
    heightM: 2.55,
    kind: 'sliding',
    panels: 2,
    opensInto: 't2-rear-loggia',
    label: 'Cửa kính lùa PN3 ra lô gia Bắc',
  },

  // T3 / Tum
  {
    id: 'sd-t3-terrace',
    floor: 'T3',
    wallId: 'w-t3-bay1-2',
    axis: 'x',
    x: 2.7,
    z: 4.945,
    widthM: 1.45,
    heightM: 2.35,
    kind: 'sliding',
    panels: 2,
    opensInto: 't3-front-terrace',
    label: 'Cửa lùa sảnh Tum ra sân thượng',
  },
  {
    id: 'd-t3-worship',
    floor: 'T3',
    wallId: 'w-t3-bay2-3',
    axis: 'x',
    x: 2.3,
    z: 8.745,
    widthM: 0.78,
    heightM: 2.2,
    kind: 'swing',
    hingeX: 3.08,
    hingeZ: 8.8,
    closedDirDeg: 180,
    openDirDeg: 90,
    opensInto: 't3-worship',
    label: 'Cửa Phòng thờ từ sảnh Tum',
  },
  {
    id: 'd-t3-laundry',
    floor: 'T3',
    wallId: 'w-t3-bay3-4',
    axis: 'x',
    x: 3.35,
    z: 11.545,
    widthM: 0.8,
    heightM: 2.2,
    kind: 'swing',
    hingeX: 4.15,
    hingeZ: 11.6,
    closedDirDeg: 180,
    openDirDeg: 90,
    opensInto: 't3-laundry',
    label: 'Cửa hành lang Đông ra sân giặt phơi',
  },
] as const;

export const WINDOW_OPENINGS: readonly WindowOpeningSpec[] = [
  {
    id: 'win-t1-rear-louvers',
    floor: 'T1',
    wallId: 'w-t1-rear',
    axis: 'x',
    x: 0.35,
    z: 15.9,
    widthM: 2.3,
    sillY: 2.2,
    headY: 3.25,
    kind: 'louver',
    label: 'Lam chắn bão tường hậu (Y > 2,20 m)',
  },
  {
    id: 'win-t1-wc-rear',
    floor: 'T1',
    wallId: 'w-t1-rear',
    axis: 'x',
    x: 3.25,
    z: 15.9,
    widthM: 0.65,
    sillY: 1.85,
    headY: 2.6,
    kind: 'louver',
    label: 'Ô gió WC trệt',
  },
  {
    id: 'win-t2-pn2-atrium',
    floor: 'T2',
    wallId: 'w-t2-bay2-3',
    axis: 'x',
    x: 0.35,
    z: 8.745,
    widthM: 1.5,
    sillY: 0.85,
    headY: 2.45,
    kind: 'sliding',
    label: 'Cửa sổ giếng trời PN2 (1,50 m)',
  },
  {
    id: 'win-t2-pn2-clerestory',
    floor: 'T2',
    wallId: 'w-t2-pn2-corridor',
    axis: 'z',
    x: 3.245,
    z: 9.1,
    widthM: 2.1,
    sillY: 2.2,
    headY: 2.95,
    kind: 'breezeblock',
    label: 'Ô bông gió & ống cấp khí tươi trên cao PN2',
  },
  {
    id: 'win-t3-worship-south',
    floor: 'T3',
    wallId: 'w-t3-bay2-3',
    axis: 'x',
    x: 0.55,
    z: 8.745,
    widthM: 1.45,
    sillY: 0.85,
    headY: 2.35,
    kind: 'sliding',
    label: 'Cửa sổ lấy sáng Phòng thờ hướng Nam',
  },
] as const;

export const SLAB_CUTOUTS: readonly SlabCutoutSpec[] = [
  {
    id: 'cutout-t2-stair-atrium',
    floor: 'T2',
    level: 'floor',
    x: 0.2,
    z: 5.0,
    w: 1.85,
    d: 2.9,
    openToSky: false,
    label: 'Ô thông tầng thang & giếng trời T2 (chừa chiếu tới Z=7,90..8,80)',
  },
  {
    id: 'cutout-t2-bay5-garden-void',
    floor: 'T2',
    level: 'floor',
    x: 0.2,
    z: 14.5,
    w: 2.1,
    d: 1.5,
    openToSky: true,
    label: 'Ô thông trời xuống Vườn sau T1',
  },
  {
    id: 'cutout-t3-stair-atrium',
    floor: 'T3',
    level: 'floor',
    x: 0.2,
    z: 5.0,
    w: 1.85,
    d: 2.9,
    openToSky: false,
    label: 'Ô thông tầng lồng thang Tum (chừa chiếu tới Z=7,90..8,80)',
  },
  {
    id: 'cutout-t3-skylight-roof',
    floor: 'T3',
    level: 'roof',
    x: 0.45,
    z: 5.4,
    w: 2.2,
    d: 2.2,
    openToSky: true,
    label: 'Lỗ mái kính giếng trời 2,20 × 2,20 m (4,84 m²)',
  },
  {
    id: 'cutout-t3-bay5-shaft',
    floor: 'T3',
    level: 'floor',
    x: 0.2,
    z: 14.5,
    w: 4.1,
    d: 1.5,
    openToSky: true,
    label: 'Giếng thoáng đứng sau (không đổ sàn)',
  },
] as const;

export const FURNITURE_ITEMS: readonly FurnitureItemSpec[] = [
  // T1 (y = 0.00)
  {
    id: 't1-motorbike-1',
    floor: 'T1',
    roomId: 't1-porch',
    label: 'Xe máy 1',
    kind: 'motorbike',
    x: 0.35,
    z: 0.12,
    w: 1.8,
    d: 0.6,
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
    x: 0.35,
    z: 0.78,
    w: 1.8,
    d: 0.6,
    h: 1.08,
    y: 0.0,
    color: '#475569',
  },
  {
    id: 't1-porch-planter',
    floor: 'T1',
    roomId: 't1-porch',
    label: 'Bồn cây hiên trước',
    kind: 'planter',
    x: 3.55,
    z: 0.15,
    w: 0.65,
    d: 1.18,
    h: 0.55,
    y: 0.0,
    color: '#3f7d4d',
  },
  {
    id: 't1-living-sofa',
    floor: 'T1',
    roomId: 't1-living',
    label: 'Sofa chữ L vải be',
    kind: 'sofa',
    x: 0.25,
    z: 1.95,
    w: 0.95,
    d: 2.45,
    h: 0.78,
    y: 0.0,
    color: '#e5dccb',
  },
  {
    id: 't1-living-sofa-chaise',
    floor: 'T1',
    roomId: 't1-living',
    label: 'Phần góc L sofa',
    kind: 'sofa',
    x: 1.2,
    z: 1.95,
    w: 0.85,
    d: 0.95,
    h: 0.78,
    y: 0.0,
    color: '#e5dccb',
  },
  {
    id: 't1-living-coffee-table',
    floor: 'T1',
    roomId: 't1-living',
    label: 'Bàn trà kính chân tối',
    kind: 'table',
    x: 1.45,
    z: 3.05,
    w: 0.75,
    d: 1.05,
    h: 0.4,
    y: 0.0,
    color: '#4b5563',
  },
  {
    id: 't1-living-swivel-chair',
    floor: 'T1',
    roomId: 't1-living',
    label: 'Ghế xoay vải hoa nâu',
    kind: 'chair',
    x: 1.48,
    z: 4.2,
    w: 0.75,
    d: 0.7,
    h: 0.78,
    y: 0.0,
    color: '#8c6b53',
  },
  {
    id: 't1-living-magnolia-art',
    floor: 'T1',
    roomId: 't1-living',
    label: 'Tranh hoa mộc lan lớn',
    kind: 'art',
    x: 0.21,
    z: 2.3,
    w: 0.04,
    d: 1.8,
    h: 1.2,
    y: 1.15,
    color: '#e6b8c4',
  },
  {
    id: 't1-living-east-cabinet',
    floor: 'T1',
    roomId: 't1-living',
    label: 'Hệ tủ kệ be sát trần',
    kind: 'cabinet',
    x: 3.85,
    z: 1.85,
    w: 0.42,
    d: 2.85,
    h: 3.1,
    y: 0.0,
    color: '#dfd5c3',
  },
  {
    id: 't1-living-tv',
    floor: 'T1',
    roomId: 't1-living',
    label: 'TV phòng khách 65"',
    kind: 'tv',
    x: 3.78,
    z: 2.6,
    w: 0.06,
    d: 1.35,
    h: 0.8,
    y: 1.05,
    color: '#111827',
  },
  {
    id: 't1-atrium-fern-bed',
    floor: 'T1',
    roomId: 't1-stair-core',
    label: 'Thảm cây dương xỉ dưới giếng trời',
    kind: 'planter',
    x: 0.45,
    z: 5.3,
    w: 1.55,
    d: 1.75,
    h: 0.22,
    y: 0.0,
    color: '#3f7d4d',
  },
  {
    id: 't1-interior-garden',
    floor: 'T1',
    roomId: 't1-atrium-passage',
    label: 'Vườn xanh thông trời Khoang 2',
    kind: 'planter',
    x: 2.08,
    z: 5.4,
    w: 0.57,
    d: 2.2,
    h: 0.22,
    y: 0.0,
    color: '#3f7d4d',
  },
  {
    id: 't1-reading-bench',
    floor: 'T1',
    roomId: 't1-atrium-passage',
    label: 'Băng ghế thư giãn cạnh vườn',
    kind: 'bench',
    x: 2.08,
    z: 7.72,
    w: 0.57,
    d: 0.65,
    h: 0.45,
    y: 0.0,
    color: '#b48a60',
  },
  {
    id: 't1-dining-table',
    floor: 'T1',
    roomId: 't1-dining',
    label: 'Bàn ăn mặt đá 6 ghế',
    kind: 'table',
    x: 1.35,
    z: 9.3,
    w: 1.0,
    d: 1.8,
    h: 0.75,
    y: 0.0,
    color: '#cbd5e1',
  },
  {
    id: 't1-dining-chairs-west',
    floor: 'T1',
    roomId: 't1-dining',
    label: 'Dãy 3 ghế nỉ xám (Tây)',
    kind: 'chair',
    x: 0.85,
    z: 9.4,
    w: 0.45,
    d: 1.6,
    h: 0.85,
    y: 0.0,
    color: '#6b7280',
  },
  {
    id: 't1-dining-chairs-east',
    floor: 'T1',
    roomId: 't1-dining',
    label: 'Dãy 3 ghế nỉ xám (Đông)',
    kind: 'chair',
    x: 2.4,
    z: 9.4,
    w: 0.45,
    d: 1.6,
    h: 0.85,
    y: 0.0,
    color: '#6b7280',
  },
  {
    id: 't1-dining-cabinet',
    floor: 'T1',
    roomId: 't1-dining',
    label: 'Tủ trưng bày đèn ấm',
    kind: 'cabinet',
    x: 3.85,
    z: 9.15,
    w: 0.42,
    d: 2.05,
    h: 2.6,
    y: 0.0,
    color: '#dfd5c3',
  },
  {
    id: 't1-kitchen-fridge',
    floor: 'T1',
    roomId: 't1-kitchen',
    label: 'Tủ lạnh Side-by-Side',
    kind: 'fridge',
    x: 3.58,
    z: 11.65,
    w: 0.7,
    d: 0.68,
    h: 1.85,
    y: 0.0,
    color: '#64748b',
  },
  {
    id: 't1-kitchen-l-east',
    floor: 'T1',
    roomId: 't1-kitchen',
    label: 'Hệ bếp chữ L cánh xám (Đông)',
    kind: 'kitchen-counter',
    x: 3.66,
    z: 12.38,
    w: 0.62,
    d: 2.0,
    h: 0.85,
    y: 0.0,
    color: '#1b8a85',
  },
  {
    id: 't1-kitchen-l-north',
    floor: 'T1',
    roomId: 't1-kitchen',
    label: 'Nhánh bếp chữ L (Bắc)',
    kind: 'kitchen-counter',
    x: 2.72,
    z: 13.76,
    w: 0.94,
    d: 0.62,
    h: 0.85,
    y: 0.0,
    color: '#1b8a85',
  },
  {
    id: 't1-kitchen-island',
    floor: 'T1',
    roomId: 't1-kitchen',
    label: 'Đảo bếp nhỏ mặt đá đen',
    kind: 'island',
    x: 2.05,
    z: 12.45,
    w: 0.75,
    d: 1.0,
    h: 0.85,
    y: 0.0,
    color: '#1f2937',
  },
  {
    id: 't1-rear-planter',
    floor: 'T1',
    roomId: 't1-rear-courtyard',
    label: 'Bồn cây vườn sau thông trời',
    kind: 'planter',
    x: 0.25,
    z: 15.32,
    w: 1.4,
    d: 0.45,
    h: 0.4,
    y: 0.0,
    color: '#3f7d4d',
  },
  {
    id: 't1-wc1-toilet',
    floor: 'T1',
    roomId: 't1-wc',
    label: 'Bồn cầu WC trệt',
    kind: 'sanitary',
    x: 3.7,
    z: 14.68,
    w: 0.42,
    d: 0.68,
    h: 0.78,
    y: 0.0,
    color: '#f8fafc',
  },
  {
    id: 't1-wc1-lavabo',
    floor: 'T1',
    roomId: 't1-wc',
    label: 'Lavabo WC trệt',
    kind: 'sanitary',
    x: 3.72,
    z: 15.38,
    w: 0.48,
    d: 0.36,
    h: 0.82,
    y: 0.0,
    color: '#f8fafc',
  },

  // T2 (y = 3.50)
  {
    id: 't2-balcony-planter',
    floor: 'T2',
    roomId: 't2-balcony',
    label: 'Bồn cây rủ ban công vòm',
    kind: 'planter',
    x: 0.3,
    z: 0.14,
    w: 3.9,
    d: 0.32,
    h: 0.45,
    y: 3.5,
    color: '#3f7d4d',
  },
  {
    id: 't2-master-bed',
    floor: 'T2',
    roomId: 't2-master-bedroom',
    label: 'Giường ngủ chính 1,80×2,00 m',
    kind: 'bed',
    x: 0.22,
    z: 1.65,
    w: 2.0,
    d: 1.8,
    h: 0.55,
    y: 3.5,
    color: '#e2d9c8',
  },
  {
    id: 't2-master-wardrobe',
    floor: 'T2',
    roomId: 't2-master-bedroom',
    label: 'Tủ áo khu thay đồ ngủ chính',
    kind: 'wardrobe',
    x: 0.25,
    z: 3.55,
    w: 0.6,
    d: 1.33,
    h: 2.55,
    y: 3.5,
    color: '#dfd5c3',
  },
  {
    id: 't2-master-wc-toilet',
    floor: 'T2',
    roomId: 't2-master-wc',
    label: 'Bồn cầu WC riêng (chung hộp trục Z=5,00)',
    kind: 'sanitary',
    x: 3.78,
    z: 4.25,
    w: 0.46,
    d: 0.6,
    h: 0.78,
    y: 3.5,
    color: '#f8fafc',
  },
  {
    id: 't2-master-wc-lavabo',
    floor: 'T2',
    roomId: 't2-master-wc',
    label: 'Lavabo WC riêng',
    kind: 'sanitary',
    x: 3.75,
    z: 3.55,
    w: 0.5,
    d: 0.62,
    h: 0.82,
    y: 3.5,
    color: '#f8fafc',
  },
  {
    id: 't2-wc2-toilet',
    floor: 'T2',
    roomId: 't2-wc-common',
    label: 'Bồn cầu WC chung T2 (đấu lưng trục Z=5,00)',
    kind: 'sanitary',
    x: 3.78,
    z: 5.15,
    w: 0.46,
    d: 0.6,
    h: 0.78,
    y: 3.5,
    color: '#f8fafc',
  },
  {
    id: 't2-lavabo-alcove',
    floor: 'T2',
    roomId: 't2-lavabo-alcove',
    label: 'Lavabo khô sảnh T2',
    kind: 'sanitary',
    x: 3.75,
    z: 6.98,
    w: 0.5,
    d: 0.58,
    h: 0.82,
    y: 3.5,
    color: '#f8fafc',
  },
  {
    id: 't2-pn2-desk',
    floor: 'T2',
    roomId: 't2-bedroom-2',
    label: 'Bàn học PN2 1,15×0,60 m (sáng trái giếng trời)',
    kind: 'desk',
    x: 0.25,
    z: 8.9,
    w: 0.6,
    d: 1.15,
    h: 0.75,
    y: 3.5,
    color: '#b48a60',
  },
  {
    id: 't2-pn2-wardrobe',
    floor: 'T2',
    roomId: 't2-bedroom-2',
    label: 'Tủ áo cửa lùa PN2 0,55×1,30 m',
    kind: 'wardrobe',
    x: 0.25,
    z: 10.15,
    w: 0.55,
    d: 1.3,
    h: 2.4,
    y: 3.5,
    color: '#dfd5c3',
  },
  {
    id: 't2-pn2-bed',
    floor: 'T2',
    roomId: 't2-bedroom-2',
    label: 'Giường PN2 1,40×1,88 m',
    kind: 'bed',
    x: 1.75,
    z: 9.6,
    w: 1.4,
    d: 1.88,
    h: 0.52,
    y: 3.5,
    color: '#e2d9c8',
  },
  {
    id: 't2-pn3-bunk-bed',
    floor: 'T2',
    roomId: 't2-bedroom-3',
    label: 'Giường tầng PN3 1,00×2,00 m',
    kind: 'bed',
    x: 0.25,
    z: 11.85,
    w: 1.0,
    d: 2.0,
    h: 1.75,
    y: 3.5,
    color: '#d6ccb8',
  },
  {
    id: 't2-pn3-wardrobe',
    floor: 'T2',
    roomId: 't2-bedroom-3',
    label: 'Tủ áo lớn PN3 1,60×0,55 m',
    kind: 'wardrobe',
    x: 1.45,
    z: 11.68,
    w: 1.6,
    d: 0.55,
    h: 2.4,
    y: 3.5,
    color: '#dfd5c3',
  },
  {
    id: 't2-pn3-dual-desk',
    floor: 'T2',
    roomId: 't2-bedroom-3',
    label: 'Bàn học đôi PN3 1,90×0,60 m (sáng trái lô gia)',
    kind: 'desk',
    x: 3.65,
    z: 12.45,
    w: 0.6,
    d: 1.9,
    h: 0.75,
    y: 3.5,
    color: '#b48a60',
  },
  {
    id: 't2-loggia-planter',
    floor: 'T2',
    roomId: 't2-rear-loggia',
    label: 'Bồn cây lô gia Bắc',
    kind: 'planter',
    x: 2.4,
    z: 15.4,
    w: 1.85,
    d: 0.42,
    h: 0.45,
    y: 3.5,
    color: '#3f7d4d',
  },

  // T3 / Tum (y = 6.80, elevated tank y = 9.80)
  {
    id: 't3-terrace-planter-south',
    floor: 'T3',
    roomId: 't3-front-terrace',
    label: 'Bồn cây chu vi Nam sân thượng',
    kind: 'planter',
    x: 0.3,
    z: 0.18,
    w: 3.9,
    d: 0.45,
    h: 0.5,
    y: 6.8,
    color: '#3f7d4d',
  },
  {
    id: 't3-terrace-planter-west',
    floor: 'T3',
    roomId: 't3-front-terrace',
    label: 'Bồn cây chu vi Tây sân thượng',
    kind: 'planter',
    x: 0.25,
    z: 0.72,
    w: 0.45,
    d: 3.4,
    h: 0.5,
    y: 6.8,
    color: '#3f7d4d',
  },
  {
    id: 't3-terrace-bbq',
    floor: 'T3',
    roomId: 't3-front-terrace',
    label: 'Quầy BBQ & chậu rửa ngoài trời',
    kind: 'bbq',
    x: 3.55,
    z: 2.0,
    w: 0.65,
    d: 1.9,
    h: 0.9,
    y: 6.8,
    color: '#57534e',
  },
  {
    id: 't3-terrace-tea-table',
    floor: 'T3',
    roomId: 't3-front-terrace',
    label: 'Bàn trà & đọc sách hướng Nam',
    kind: 'table',
    x: 1.55,
    z: 1.75,
    w: 0.9,
    d: 1.2,
    h: 0.72,
    y: 6.8,
    color: '#a16207',
  },
  {
    id: 't3-worship-altar',
    floor: 'T3',
    roomId: 't3-worship',
    label: 'Bàn thờ gỗ tựa tường Bắc nhìn Nam',
    kind: 'altar',
    x: 0.95,
    z: 10.85,
    w: 1.5,
    d: 0.6,
    h: 1.27,
    y: 6.8,
    color: '#78350f',
  },
  {
    id: 't3-laundry-washer',
    floor: 'T3',
    roomId: 't3-laundry',
    label: 'Máy giặt & máy sấy',
    kind: 'appliance',
    x: 0.3,
    z: 11.85,
    w: 0.65,
    d: 1.35,
    h: 0.85,
    y: 6.8,
    color: '#e2e8f0',
  },
  {
    id: 't3-laundry-rack',
    floor: 'T3',
    roomId: 't3-laundry',
    label: 'Giàn phơi thông thoáng',
    kind: 'storage',
    x: 1.6,
    z: 12.2,
    w: 1.4,
    d: 0.7,
    h: 1.45,
    y: 6.8,
    color: '#94a3b8',
  },
  {
    id: 't3-water-tank',
    floor: 'T3',
    roomId: 't3-laundry',
    label: 'Bồn nước inox 1.000 L (nâng trên mái kỹ thuật Y=+9,80 m)',
    kind: 'tank',
    x: 2.85,
    z: 13.3,
    w: 1.2,
    d: 0.95,
    h: 1.45,
    y: 9.8,
    color: '#cbd5e1',
  },
] as const;

export const AREA_SUMMARY: readonly AreaSummaryRow[] = [
  { zone: 'Tổng lô đất (4,50 × 16,00 m)', floor: 'ALL', dimensions: '4,50 × 16,00 m', areaM2: 72.0, notes: 'Hướng Nam, mặt tiền Phủ Lý' },
  { zone: 'Phần xây dựng chính (4,50 × 14,50 m)', floor: 'ALL', dimensions: '4,50 × 14,50 m', areaM2: 65.25, notes: 'Chừa khoang 5 (1,50 m) vườn sau thông trời & giếng thoáng' },
  { zone: 'Hiên trước & đậu xe máy', floor: 'T1', dimensions: '4,10 × 1,50 m', areaM2: 6.15, notes: 'Dưới ban công T2, đậu 2 xe máy gọn phía Tây' },
  { zone: 'Phòng khách độc lập', floor: 'T1', dimensions: '4,10 × 3,50 m', areaM2: 14.35, notes: 'Tách biệt khỏi bàn ăn qua lõi giếng trời' },
  { zone: 'Lõi thang hở cổ 19 bậc & vườn giếng trời T1', floor: 'T1', dimensions: '4,10 × 3,80 m', areaM2: 15.58, notes: 'Thang 1,85 m + Vườn xanh + Lối đi Đông 1,65 m' },
  { zone: 'Phòng ăn mở (liền Bếp Khoang 4)', floor: 'T1', dimensions: '4,10 × 2,80 m', areaM2: 11.48, notes: 'Hợp nhất với Bếp thành đại sảnh 5,70 m' },
  { zone: 'Bếp mở chữ L + đảo bếp', floor: 'T1', dimensions: '4,10 × 2,90 m', areaM2: 11.89, notes: '~11,5 m² thông thủy, nhìn thẳng vườn sau' },
  { zone: 'Vườn sau thông trời & WC trệt', floor: 'T1', dimensions: '2,50×1,30 + 1,49×1,19 m', areaM2: 5.02, notes: 'Thông trời qua T2; cửa WC mở Tây ra vườn' },
  { zone: 'Ban công vòm xanh T2', floor: 'T2', dimensions: '4,10 × 1,10 m', areaM2: 4.51, notes: 'Lam nắng Tây–Nam + cây rủ' },
  { zone: 'Phòng ngủ chính + WC riêng', floor: 'T2', dimensions: '4,10 × 3,90 m', areaM2: 15.99, notes: 'Ngủ ~13,1 m² + WC riêng 2,28 m² mở vào sảnh thay đồ' },
  { zone: 'Lõi thang + Chiếu tới thực + Sảnh + WC chung + Lavabo T2', floor: 'T2', dimensions: '4,10 × 3,80 m', areaM2: 15.04, notes: 'Chiếu tới BTCT Z=7,90..8,80 + WC 1,80m + Lavabo 0,74m + Lối rẽ 1,15m' },
  { zone: 'Phòng ngủ 2 + Hành lang bông gió Đông', floor: 'T2', dimensions: '2,99×2,69 + 1,00×2,80 m', areaM2: 10.84, notes: 'PN2 8,04 m² (cửa sổ 1,50 m) + hành lang 1,00 m' },
  { zone: 'Phòng ngủ 3', floor: 'T2', dimensions: '4,10 × 2,79 m', areaM2: 11.44, notes: 'Bàn học đôi 1,90×0,60 sáng trái, cửa lùa 2,20 m' },
  { zone: 'Lô gia sau & Ô thông trời (Khoang 5)', floor: 'T2', dimensions: '2,10×1,50 (void) + 2,00×1,50 m', areaM2: 6.15, notes: '3,15 m² ô thông trời + 3,00 m² sàn lô gia xanh' },
  { zone: 'Sân thượng xanh trước (Tum)', floor: 'T3', dimensions: '4,10 × 5,00 m', areaM2: 20.5, notes: '~20,1 m² sử dụng, BBQ & pergola' },
  { zone: 'Lồng thang & Sảnh chiếu tới Tum', floor: 'T3', dimensions: '4,10 × 3,80 m', areaM2: 15.58, notes: 'Giếng trời 2,20 × 2,20 m (4,84 m²) tại +10,15 m + chiếu tới Z=7,90..8,80' },
  { zone: 'Phòng thờ + Hành lang Đông Tum', floor: 'T3', dimensions: '2,99×2,69 + 1,00×2,80 m', areaM2: 10.84, notes: 'Phòng thờ 8,04 m² tựa tường Bắc + Pin NLMT 12° trên mái' },
  { zone: 'Sân giặt phơi & bệ bồn nước (+9,80 m)', floor: 'T3', dimensions: '4,10 × 2,90 m', areaM2: 11.89, notes: 'Bồn 1.000 L đặt nâng +9,80 m (cột áp 4,20 m)' },
] as const;

export const CONFLICT_RESOLUTIONS: readonly ConflictResolutionSpec[] = [
  {
    id: 'CR-01',
    topic: 'Đưa lõi thang & chiếu tới thực về Khoang 2 (5,00 + 3,80 + 2,80 + 2,90 + 1,50 = 16,00 m)',
    draftIssue: 'V1 đặt khu Ăn sau lưng sofa Phòng khách (cách 0,70 m) và tách rời Bếp qua lõi thang; V2-A dài 3,40 m chưa chừa bản chiếu tới thực tại đỉnh vế 2.',
    lockedResolution: 'Chuyển lõi thang + giếng trời sang Khoang 2 rộng 3,80 m (Z=5,00..8,80 m) gồm 19 bậc (chiếu nghỉ lệch 1 bậc Z=5,00..5,90 + 2 vế 2,00 m + chiếu tới BTCT thực 0,90 m tại Z=7,90..8,80), hợp nhất Ăn+Bếp 5,70 m.',
    impactedBaysOrFloors: 'Toàn bộ Khoang 1–4 trên T1, T2, Tum',
  },
  {
    id: 'CR-02',
    topic: 'Thang xương thép bậc hở cổ 19 bậc & giếng trời mở rộng 4,84 m²',
    draftIssue: 'Giếng trời V1 nhỏ (2,80 m²) và vế thang kết thúc sát mép vách gây nghẽn bước tại chiếu tới.',
    lockedResolution: 'Mở rộng giếng trời lên 2,20 × 2,20 m = 4,84 m² (Z=5,40..7,60), chuyển cả 2 nhịp thang sang 19 bậc hở cổ (0 bậc chéo, 1 bậc thẳng ở chiếu nghỉ Nam) bước thẳng lên chiếu tới BTCT Z=7,90..8,80.',
    impactedBaysOrFloors: 'Khoang 2 xuyên suốt T1 → Tum → Mái',
  },
  {
    id: 'CR-03',
    topic: 'Thông trời thực sự cho Vườn sau & hướng mở WC trệt',
    draftIssue: 'V1 đổ kín sàn lô gia T2 trên Khoang 5, biến sân vườn sau T1 thành hốc tối bí khí; bản nháp cũ còn mở cửa WC trệt vào bếp.',
    lockedResolution: 'Cắt ô thông trời 2,10 × 1,50 m (X=0,20..2,30) trên sàn T2 Khoang 5 ngay trên Vườn sau T1, bổ sung lam chắn bão tường hậu (Y>2,20 m) và giữ cửa WC trệt mở Tây ra vườn sau.',
    impactedBaysOrFloors: 'Khoang 5 Tầng 1 & Tầng 2',
  },
  {
    id: 'CR-04',
    topic: 'Công thái học giường Ngủ chính & cửa WC Master đấu lưng trục nước',
    draftIssue: 'V1 kê giường Master hở 0,15–0,20 m hai bên, cửa WC có nguy cơ chiếu vào giường và tách rời hành lang tối dài 3 m.',
    lockedResolution: 'Kê giường Master 2,00×1,80 m tựa tường Tây (trống 0,55 m Nam, 0,62 m Đông, 1,44 m Bắc), mở cửa Master thẳng từ sảnh Khoang 2; WC Master (1,35×1,69 m) đấu lưng trục nước với WC chung tại Z=5,00 m, cửa đặt phía sảnh thay đồ mở Đông vào trong WC.',
    impactedBaysOrFloors: 'Khoang 1–2 Tầng 2',
  },
  {
    id: 'CR-05',
    topic: 'Chuẩn hóa bàn học 3 con, sáng tay trái & thông gió đêm PN2',
    draftIssue: 'Bàn học V1 sâu 0,50–0,52 m và kê sát đuôi giường (kẹt ghế -0,11..-0,21 m), chắn cửa lô gia và đổ bóng tay phải.',
    lockedResolution: 'PN2: bàn 1,15×0,60 m tựa tường Tây nhận sáng TRÁI từ cửa sổ giếng trời 1,50 m, trống ghế 0,90 m, vách Đông có bông gió & cấp khí tươi đêm. PN3: bàn đôi 1,90×0,60 m tựa tường Đông nhận sáng TRÁI từ cửa lùa lô gia 2,20 m, trống 2,40 m tới giường tầng.',
    impactedBaysOrFloors: 'Khoang 3–4 Tầng 2',
  },
  {
    id: 'CR-06',
    topic: 'Nâng bồn nước 1.000 L lên +9,80 m & van kín mùa đông giếng trời',
    draftIssue: 'Đặt bồn nước ở sàn Tum +6,80 m chỉ đạt cột áp 1,20 m cho sen T2; giếng trời mở cố định gây lạnh ẩm nồm mùa đông Phủ Lý.',
    lockedResolution: 'Đặt bồn nước inox 1.000 L trên sàn mái kỹ thuật Khoang 4 tại Y=+9,80 m (cột áp tĩnh 4,20 m trên sen T2); trang bị van cách nhiệt đóng kín mùa đông sau lam chắn bão đỉnh giếng trời +10,15 m.',
    impactedBaysOrFloors: 'Khoang 2 & 4 Tầng Tum – Mái',
  },
  {
    id: 'CR-07',
    topic: 'Vị trí Phòng thờ & Pin NLMT 12° khi đảo Khoang 2–3',
    draftIssue: 'Khi đưa lõi thang về Khoang 2, Phòng thờ chuyển sang Khoang 3 cần tránh ồn/ẩm từ sân giặt phơi và tránh bồn nước trên mái.',
    lockedResolution: 'Đặt Phòng thờ tại Khoang 3 (8,80..11,49 m), bàn thờ tựa tường Bắc kín cách ly với Giặt phơi Khoang 4; mái trên Phòng thờ lắp giàn Pin NLMT 12° hướng Nam (bồn nước đặt riêng trên mái Khoang 4).',
    impactedBaysOrFloors: 'Khoang 3 Tầng Tum & Mái',
  },
  {
    id: 'CR-08',
    topic: 'Dự phòng kết cấu nâng tầng trong tương lai',
    draftIssue: 'Chưa chốt rõ khả năng lên 3 tầng khi gia đình mở rộng nhu cầu.',
    lockedResolution: 'Ghi nhận dự phòng tải trọng móng, cột và dầm cho quy mô tối đa 3 tầng đủ + 1 tum khi lập hồ sơ kết cấu chính thức.',
    impactedBaysOrFloors: 'Kết cấu tổng thể',
  },
] as const;

export const MATERIAL_PALETTE: readonly MaterialSpec[] = [
  {
    id: 'mat-marble-grey',
    name: 'Đá cẩm thạch xám vân mây satin',
    role: 'Sàn nền chính Tầng 1',
    hex: '#b8bec5',
    finish: 'Bóng mờ / Satin khổ lớn',
    zones: ['Phòng khách', 'Vườn giếng trời', 'Phòng ăn', 'Bếp mở'],
  },
  {
    id: 'mat-wood-light-grey',
    name: 'Sàn gỗ xám nhạt & bậc gỗ sồi',
    role: 'Sàn khu vực nghỉ ngơi T2 & mặt bậc thang hở cổ',
    hex: '#c7c2b8',
    finish: 'Vân gỗ mờ chống trầy',
    zones: ['Phòng ngủ chính', 'Phòng ngủ 2', 'Phòng ngủ 3', 'Cầu thang hở cổ'],
  },
  {
    id: 'mat-beige-cabinet',
    name: 'Tủ & tường trắng/be ấm',
    role: 'Màu sáng chủ đạo mở rộng không gian 4,5 m',
    hex: '#ece5d8',
    finish: 'Sơn mịn / Laminate mờ',
    zones: ['Tường nội thất', 'Hệ tủ sát trần', 'Cửa phòng'],
  },
  {
    id: 'mat-kitchen-grey-gloss',
    name: 'Cánh tủ bếp xám bóng',
    role: 'Hệ tủ bếp chữ L hiện đại',
    hex: '#64748b',
    finish: 'Acrylic / Melamine xám',
    zones: ['Bếp mở T1'],
  },
  {
    id: 'mat-turquoise-glass',
    name: 'Kính cường lực xanh ngọc',
    role: 'Điểm nhấn màu duy nhất tại mảng ốp bếp',
    hex: '#14b8a6',
    finish: 'Kính cường lực sơn màu ốp full mảng',
    zones: ['Bếp mở T1'],
  },
  {
    id: 'mat-black-stone',
    name: 'Đá đen mặt bếp & đảo bếp',
    role: 'Bề mặt thao tác bếp chống ố',
    hex: '#1f2937',
    finish: 'Đá Granite/Quartz đen mờ',
    zones: ['Bếp mở T1', 'Quầy BBQ sân thượng'],
  },
  {
    id: 'mat-stair-glass',
    name: 'Kính cường lực 10 mm + xương thép mảnh',
    role: 'Lan can & kết cấu thang hở cổ không cản sáng',
    hex: '#cbd5e1',
    finish: 'Kính trong 10 mm + thép sơn tĩnh điện',
    zones: ['Lõi thang & giếng trời Khoang 2'],
  },
  {
    id: 'mat-magnolia-pink',
    name: 'Điểm nhấn hồng phấn mộc lan',
    role: 'Duy nhất tại tranh treo tường Tây phòng khách',
    hex: '#e6b8c4',
    finish: 'Tranh canvas khung mảnh',
    zones: ['Phòng khách T1'],
  },
  {
    id: 'mat-warm-led',
    name: 'Đèn LED gián tiếp ấm 3000K',
    role: 'Tạo chiều sâu ấm áp cho kệ, trần và bàn ăn',
    hex: '#fbbf24',
    finish: 'LED hắt khe trần & tủ',
    zones: ['Toàn nhà'],
  },
  {
    id: 'mat-sun-louver',
    name: 'Lam dọc nhôm giả gỗ chắn nắng Tây–Nam',
    role: 'Cắt nắng chiều xiên vào Phòng ngủ chính',
    hex: '#92623a',
    finish: 'Nhôm sơn vân gỗ ngoài trời',
    zones: ['Ban công T2 mặt tiền Nam'],
  },
] as const;

export const HOUSE_SPEC = {
  slug: 'mau-nha-2-tang-4-5x16m',
  version: 'V2-B',
  title: 'Nhà 2 Tầng + 1 Tum Xanh 4,5 × 16 m (V2-B)',
  location: {
    city: 'Phủ Lý, Ninh Bình (Hà Nam cũ)',
    latitudeDeg: PHU_LY_LATITUDE,
    facing: 'South' as const,
    facingLabel: 'Hướng Nam',
    climateZone: 'Miền Bắc (Hè nóng ẩm gió Đông–Nam, Đông lạnh ẩm gió Đông–Bắc)',
  },
  lot: {
    widthM: 4.5,
    depthM: 16.0,
    areaM2: 72.0,
    builtDepthM: 14.5,
    builtFootprintM2: 65.25,
    westWallX: { start: 0.0, end: 0.2, thickness: 0.2 },
    eastWallX: { start: 4.3, end: 4.5, thickness: 0.2 },
    clearInteriorWidthM: 4.1,
    partitionThicknessM: 0.11,
  },
  structuralReserve: {
    currentScope: '2 tầng + 1 tum xanh V2-B (3 phòng ngủ, 3 WC + 1 hốc lavabo khô, 2 giếng thông trời, chiếu tới thực 0,90 m)',
    reserveCapacity: 'Dự phòng kết cấu móng, cột, dầm cho quy mô tối đa 3 tầng đủ + 1 tum trong tương lai',
    requiresStructuralEngineerSignOff: true,
  },
  disclaimer:
    'Bản vẽ & mô hình 3D ý tưởng kiến trúc (Concept Design V2-B). Không thay thế hồ sơ xin phép xây dựng, bản vẽ kết cấu/M&E hay hồ sơ thi công có dấu của kiến trúc sư / kỹ sư có chứng chỉ hành nghề.',
  t2CoreCrossSectionX: {
    bayIndex: 2,
    cutZ: 6.92,
    westWall: 0.2,
    stairWell: 1.85,
    centerLanding: 0.99,
    partition: 0.11,
    eastWcZone: 1.15,
    eastWall: 0.2,
    totalM: 4.5,
    eastZoneSubdivisionsZ: {
      wcShower: { zStart: 5.0, zEnd: 6.8, lengthM: 1.8, widthM: 1.15, enclosed: true },
      partition: { zStart: 6.8, zEnd: 6.91, thicknessM: 0.11 },
      lavaboAlcove: { zStart: 6.91, zEnd: 7.65, lengthM: 0.74, widthM: 1.15, openToLanding: true },
      corridorTurn: { zStart: 7.65, zEnd: 8.8, lengthM: 1.15 },
    },
  },
  bays: BAYS,
  elevations: ELEVATIONS,
  stairs: STAIRS,
  skylight: SKYLIGHT,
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
