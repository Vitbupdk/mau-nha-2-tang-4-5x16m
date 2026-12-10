/**
 * Single Source of Truth (SSOT) for:
 * "Nhà 2 Tầng + 1 Tum Xanh 4,5 × 16 m — Phủ Lý, hướng Nam"
 *
 * Coordinate Convention (meters):
 * - X: West (0.00) -> East (4.50). Exterior walls: West 0.00..0.20, East 4.30..4.50.
 *      Clear interior width: 4.10 m. Standard interior partitions: 0.11 m.
 * - Z: South/Front (0.00) -> North/Rear (16.00).
 *      5 bays: 5.10 + 3.00 + 3.40 + 3.00 + 1.50 = 16.00 m.
 * - Y: Vertical elevation (m), Sidewalk = -0.20, T1 = 0.00, T2 = 3.60, T3/Tum = 7.00, Tum Roof = 10.00.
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
  winders: number;
  blondelMm: number;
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
  kind: 'exterior' | 'partition';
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
    zEnd: 5.1,
    depth: 5.1,
    summaryT1: 'Hiên xanh + đậu 2–3 xe máy (0.00..1.50) + Phòng khách mở (1.50..5.10)',
    summaryT2: 'Ban công vòm xanh + lam chắn nắng Tây–Nam (0.00..1.20) + Ngủ chính & WC riêng ~3.3m² (1.20..5.10)',
    summaryT3: 'Sân thượng xanh phía trước ~20.5m² (pergola, chậu cây viền, bếp BBQ, bàn trà hướng Nam)',
  },
  {
    id: 'bay2',
    index: 2,
    name: 'Khoang 2 — Giữa trước',
    zStart: 5.1,
    zEnd: 8.1,
    depth: 3.0,
    summaryT1: 'Khu ăn mở liên thông khách (6.60m liên hoàn, bàn đá 6 ghế)',
    summaryT2: 'Phòng ngủ 2 (X=0.20..3.19, ~8.6m²) + vách 0.11 + Hành lang riêng Đông (X=3.30..4.30, 1.00m)',
    summaryT3: 'Phòng thờ (X=0.20..3.19, ~8.6m², bàn thờ tựa Bắc nhìn Nam) + Hành lang Đông 1.00m ra sân thượng',
  },
  {
    id: 'bay3',
    index: 3,
    name: 'Khoang 3 — Lõi thang & giếng trời',
    zStart: 8.1,
    zEnd: 11.5,
    depth: 3.4,
    summaryT1: 'Thang 2 vế thẳng Tây (21 bậc) + giếng trời 1.40×2.00m + tiểu cảnh + tủ/ghế đọc dưới thang + lối đi Đông 2.25m',
    summaryT2: 'Thang 19 bậc (1.85m) + Sảnh giữa (0.99m) + vách (0.11m) + Lối rẽ/Lavabo khô/WC tắm (1.15m)',
    summaryT3: 'Lồng thang (X=0.20..2.05) + Sảnh tum thông Nam–Bắc + Mái kính giếng trời +10.35m (gờ +0.35m thoát khí nóng)',
  },
  {
    id: 'bay4',
    index: 4,
    name: 'Khoang 4 — Giữa sau',
    zStart: 11.5,
    zEnd: 14.5,
    depth: 3.0,
    summaryT1: 'Bếp mở chữ L + đảo bếp nhỏ (~11.9m², tủ xám bóng, kính xanh ngọc, đá đen)',
    summaryT2: 'Phòng ngủ 3 (~11.9m², giường tầng/đôi + bàn học đôi + tủ lớn, cửa kính mở ra lô gia Bắc)',
    summaryT3: 'Sân giặt phơi có mái che lấy sáng + bồn nước 1.000L đặt tại ô kỹ thuật Bắc',
  },
  {
    id: 'bay5',
    index: 5,
    name: 'Khoang 5 — Sân sau & giếng thoáng Bắc',
    zStart: 14.5,
    zEnd: 16.0,
    depth: 1.5,
    summaryT1: 'Sân vườn sau (X=0.20..2.70, ~3.25m²) + WC trệt góc Đông–Bắc (X=2.81..4.30, cửa mở hướng Tây ra sân sau)',
    summaryT2: 'Lô gia xanh riêng cho PN3 (~5.3m², đón gió Bắc)',
    summaryT3: 'Giếng thoáng đứng hở (không đổ sàn mái)',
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
    floorToFloorHeight: 3.6,
    clearHeightApprox: 3.35,
    notes: 'Khách – Ăn – Lõi thang – Bếp mở – Sân sau & WC trệt',
  },
  t2: {
    id: 't2',
    label: 'Cốt sàn Tầng 2 (+3,60)',
    y: 3.6,
    floorToFloorHeight: 3.4,
    clearHeightApprox: 3.15,
    notes: 'Ngủ chính (WC riêng) – Ngủ 2 – Hành lang riêng 1,00 m – Sảnh/WC chung – Ngủ 3 – Lô gia sau',
  },
  t3: {
    id: 't3',
    label: 'Cốt sàn Tầng Tum (+7,00)',
    y: 7.0,
    floorToFloorHeight: 3.0,
    clearHeightApprox: 2.75,
    notes: 'Sân thượng xanh trước – Phòng thờ – Hành lang Đông – Sảnh tum – Sân giặt phơi có mái',
  },
  tumRoof: {
    id: 'tumRoof',
    label: 'Mái Tum (+10,00)',
    y: 10.0,
    notes: 'Mái BTCT chống nóng (XPS/gạch mát) & chống thấm 2 lớp',
  },
  skylightGlass: {
    id: 'skylightGlass',
    label: 'Đỉnh mái kính giếng trời (+10,35)',
    y: 10.35,
    notes: 'Gờ bê tông nâng +0,35 m kèm lam chớp thoát khí nóng đỉnh giếng',
  },
  solarPv: {
    yMin: 10.15,
    yMax: 10.75,
    tiltDeg: 12,
    facing: 'South',
    location: 'Trên mái Phòng thờ Tum (Khoang 2, Z = 5.10..8.10)',
  },
} as const;

export const STAIRS: {
  readonly t1ToT2: StairFlightSpec;
  readonly t2ToT3: StairFlightSpec;
} = {
  t1ToT2: {
    id: 'stair-t1-t2',
    label: 'Cầu thang Tầng 1 → Tầng 2',
    fromFloor: 'T1',
    toFloor: 'T2',
    totalRiseM: 3.6,
    risers: 21,
    riserHeightM: Number((3.6 / 21).toFixed(4)),
    treadDepthM: 0.25,
    treadsPerFlight: 10,
    treadsLengthM: 2.5,
    landingLengthM: 0.9,
    totalLengthM: 3.4,
    xStart: 0.2,
    xEnd: 2.05,
    totalWidthM: 1.85,
    westFlightWidthM: 0.9,
    railingGapM: 0.05,
    railingGlassThicknessMm: 10,
    eastFlightWidthM: 0.9,
    zStart: 8.1,
    zEnd: 11.5,
    winders: 0,
    blondelMm: Math.round((2 * (3.6 / 21) + 0.25) * 1000),
  },
  t2ToT3: {
    id: 'stair-t2-t3',
    label: 'Cầu thang Tầng 2 → Tum',
    fromFloor: 'T2',
    toFloor: 'T3',
    totalRiseM: 3.4,
    risers: 19,
    riserHeightM: Number((3.4 / 19).toFixed(4)),
    treadDepthM: 0.25,
    treadsPerFlight: 9,
    treadsLengthM: 2.25,
    landingLengthM: 1.15,
    totalLengthM: 3.4,
    xStart: 0.2,
    xEnd: 2.05,
    totalWidthM: 1.85,
    westFlightWidthM: 0.9,
    railingGapM: 0.05,
    railingGlassThicknessMm: 10,
    eastFlightWidthM: 0.9,
    zStart: 8.1,
    zEnd: 11.5,
    winders: 0,
    blondelMm: Math.round((2 * (3.4 / 19) + 0.25) * 1000),
  },
} as const;

export const SKYLIGHT: SkylightSpec = {
  xStart: 0.65,
  xEnd: 2.05,
  zStart: 8.5,
  zEnd: 10.5,
  widthX: 1.4,
  depthZ: 2.0,
  areaM2: 2.8,
  roofElevationM: 10.35,
  curbHeightM: 0.35,
  hasHotAirExhaustLouvers: true,
  glazing: 'Kính cường lực dán an toàn chống UV + gờ +0,35 m có lam thoát khí nóng',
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
      netAreaM2: 6.0,
      category: 'outdoor',
      description: 'Hiên có mái che dưới ban công Tầng 2, đậu 2–3 xe máy, bồn cây mặt tiền Nam.',
      features: ['Che nắng mưa dưới ban công T2', 'Đậu 2–3 xe máy', 'Lối vào cửa kính lớn phòng khách'],
    },
    {
      id: 't1-living',
      floor: 'T1',
      bay: 1,
      name: 'Phòng khách mở',
      nameEn: 'Open Living Room',
      x: 0.2,
      z: 1.5,
      w: 4.1,
      d: 3.6,
      areaM2: 14.76,
      netAreaM2: 14.5,
      category: 'living',
      description: 'Sofa chữ L tường Tây, ghế xoay, bàn trà kính chân tối, tranh mộc lan, TV & hệ tủ be sát trần tường Đông, sàn cẩm thạch xám satin.',
      features: ['Sàn đá cẩm thạch xám vân mây satin', 'Sofa chữ L tường Tây + tranh mộc lan', 'TV + hệ tủ be sát trần tường Đông'],
    },
    {
      id: 't1-dining',
      floor: 'T1',
      bay: 2,
      name: 'Phòng ăn mở',
      nameEn: 'Open Dining Room',
      x: 0.2,
      z: 5.1,
      w: 4.1,
      d: 3.0,
      areaM2: 12.3,
      netAreaM2: 12.0,
      category: 'living',
      description: 'Liên thông hoàn toàn với phòng khách tạo trục mở 6,60 m; bàn mặt đá 6 ghế, đèn thả ấm.',
      features: ['Trục liên thông khách–ăn 6,60 m', 'Bàn đá 6 ghế nỉ xám', 'Tủ trưng bày đèn nền ấm tường Đông'],
    },
    {
      id: 't1-stair-core',
      floor: 'T1',
      bay: 3,
      name: 'Lõi cầu thang & góc đọc dưới thang',
      nameEn: 'Stair Core & Under-Stair Reading Bench',
      x: 0.2,
      z: 8.1,
      w: 1.85,
      d: 3.4,
      areaM2: 6.29,
      netAreaM2: 6.29,
      category: 'circulation',
      description: 'Thang 2 vế thẳng 0,90 + 0,05 + 0,90 m, 21 bậc h=0,1714 m, b=0,25 m, không bậc chéo, lan can kính 10 mm, hệ tủ + băng ghế đọc dưới gầm thang.',
      features: ['21 bậc thẳng chuẩn Blondel', 'Không bậc chéo (0 winders)', 'Tủ âm & băng ghế đọc dưới gầm thang'],
    },
    {
      id: 't1-atrium-passage',
      floor: 'T1',
      bay: 3,
      name: 'Tiểu cảnh giếng trời & lối đi Đông',
      nameEn: 'Skylight Garden & East Passage',
      x: 2.05,
      z: 8.1,
      w: 2.25,
      d: 3.4,
      areaM2: 7.65,
      netAreaM2: 7.65,
      category: 'circulation',
      description: 'Vườn tiểu cảnh dưới đáy giếng trời 1,40×2,00 m và hành lang thông thoáng rộng 2,25 m phía Đông.',
      features: ['Đáy giếng trời 1,40×2,00 m (2,80 m²)', 'Tiểu cảnh cây xanh tự nhiên', 'Hành lang Đông rộng 2,25 m'],
    },
    {
      id: 't1-kitchen',
      floor: 'T1',
      bay: 4,
      name: 'Bếp mở chữ L & đảo bếp',
      nameEn: 'Open L-Shaped Kitchen & Island',
      x: 0.2,
      z: 11.5,
      w: 4.1,
      d: 3.0,
      areaM2: 12.3,
      netAreaM2: 11.9,
      category: 'living',
      description: 'Tủ chữ L cánh xám bóng, kính cường lực xanh ngọc, mặt đá đen, hút mùi công suất lớn, đảo bếp nhỏ & tủ lạnh.',
      features: ['Tủ chữ L xám bóng + đá đen', 'Kính ốp bếp xanh ngọc điểm nhấn', 'Đảo bếp nhỏ + thoát gió ra sân sau'],
    },
    {
      id: 't1-rear-courtyard',
      floor: 'T1',
      bay: 5,
      name: 'Sân vườn sau xanh',
      nameEn: 'Rear Green Courtyard',
      x: 0.2,
      z: 14.5,
      w: 2.5,
      d: 1.3,
      areaM2: 3.25,
      netAreaM2: 3.25,
      category: 'outdoor',
      description: 'Khoảng thông gió Bắc – đón gió đối lưu từ mặt tiền Nam qua giếng trời ra cuối nhà.',
      features: ['Thông gió đối lưu Bắc–Nam', 'Thoát mùi bếp tự nhiên', 'Tiểu cảnh cây xanh'],
    },
    {
      id: 't1-wc',
      floor: 'T1',
      bay: 5,
      name: 'WC trệt cuối nhà',
      nameEn: 'Ground Floor Rear WC',
      x: 2.81,
      z: 14.5,
      w: 1.49,
      d: 1.3,
      areaM2: 1.94,
      netAreaM2: 1.94,
      category: 'wet',
      description: 'Đặt góc Đông–Bắc cuối nhà; cửa mở hướng Tây ra sân sau (tuyệt đối không mở vào bếp).',
      features: ['Cửa mở hướng Tây ra sân sau', 'Không mở thẳng vào bếp', 'Tuyến thoát riêng về cuối nhà'],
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
      d: 1.2,
      areaM2: 4.92,
      netAreaM2: 4.92,
      category: 'outdoor',
      description: 'Ban công mặt tiền vòm cong kết hợp lam dọc gỗ/nhôm chắn nắng Tây–Nam và cây rủ xanh.',
      features: ['Vòm cong mặt tiền Nam', 'Lam dọc chắn nắng Tây–Nam', 'Bồn cây rủ che nắng'],
    },
    {
      id: 't2-master-bedroom',
      floor: 'T2',
      bay: 1,
      name: 'Phòng ngủ chính',
      nameEn: 'Master Bedroom',
      x: 0.2,
      z: 1.2,
      w: 4.1,
      d: 3.9,
      areaM2: 15.99,
      netAreaM2: 12.2,
      category: 'bedroom',
      description: 'Giường 1,8 m, tủ âm tường, lối vào độc lập từ hành lang Đông tại góc Đông–Bắc trước WC riêng.',
      features: ['Giường đôi 1,8 m', 'Tủ quần áo âm tường', 'Vào từ hành lang riêng 1,00 m'],
      doorDirection: 'north',
      doorOpensInto: 't2-east-corridor',
    },
    {
      id: 't2-master-wc',
      floor: 'T2',
      bay: 1,
      name: 'WC riêng ngủ chính',
      nameEn: 'Master En-Suite WC',
      x: 2.35,
      z: 2.0,
      w: 1.95,
      d: 2.05,
      areaM2: 4.0,
      netAreaM2: 3.37,
      category: 'wet',
      description: 'WC khép kín ~3,3 m² đặt góc Đông–Bắc khoang 1, chừa sảnh đệm cửa vào phòng ngủ tại Z=4,05..5,10.',
      features: ['Diện tích thông thủy ~3,37 m²', 'Sen tắm + bồn cầu + lavabo', 'Thoát trục đứng phía Đông'],
    },
    {
      id: 't2-bedroom-2',
      floor: 'T2',
      bay: 2,
      name: 'Phòng ngủ 2',
      nameEn: 'Bedroom 2',
      x: 0.2,
      z: 5.1,
      w: 2.99,
      d: 3.0,
      areaM2: 8.97,
      netAreaM2: 8.6,
      category: 'bedroom',
      description: 'Giường 1,4 m, tủ cửa lùa, bàn học; cửa sổ lùa rộng & lam gió mở hướng Bắc thông thẳng giếng trời.',
      features: ['Diện tích thông thủy ~8,6 m²', 'Cửa sổ rộng + lam gió ra giếng trời', 'Cửa đi riêng mở ra sảnh giữa'],
      doorDirection: 'north',
      doorOpensInto: 't2-landing',
    },
    {
      id: 't2-east-corridor',
      floor: 'T2',
      bay: 2,
      name: 'Hành lang riêng Đông T2',
      nameEn: 'T2 Private East Corridor',
      x: 3.3,
      z: 5.1,
      w: 1.0,
      d: 3.0,
      areaM2: 3.0,
      netAreaM2: 3.0,
      category: 'circulation',
      description: 'Hành lang riêng rộng 1,00 m đi thẳng từ sảnh lõi giữa vào Phòng ngủ chính, không đi xuyên Phòng ngủ 2.',
      features: ['Rộng thông thủy 1,00 m', 'Tách biệt hoàn toàn khỏi Phòng ngủ 2', 'Thông gió kết nối sảnh–mặt tiền'],
    },
    {
      id: 't2-stair-well',
      floor: 'T2',
      bay: 3,
      name: 'Lồng cầu thang T2',
      nameEn: 'T2 Stairwell',
      x: 0.2,
      z: 8.1,
      w: 1.85,
      d: 3.4,
      areaM2: 6.29,
      netAreaM2: 6.29,
      category: 'circulation',
      description: 'Thang 19 bậc (h=0,1789 m, b=0,25 m) đi tiếp lên tầng Tum.',
      features: ['19 bậc thẳng lên Tum', 'Lan can kính 10 mm', 'Đón sáng trực tiếp từ giếng trời'],
    },
    {
      id: 't2-landing',
      floor: 'T2',
      bay: 3,
      name: 'Sảnh giữa T2',
      nameEn: 'T2 Center Landing',
      x: 2.05,
      z: 8.1,
      w: 0.99,
      d: 3.4,
      areaM2: 3.37,
      netAreaM2: 3.37,
      category: 'circulation',
      description: 'Sảnh phân phối trung tâm rộng 0,99 m kết nối PN2, hành lang Đông tới Ngủ chính, Lavabo khô, WC chung và PN3.',
      features: ['Kết nối 3 phòng ngủ độc lập', 'Mở sang hốc Lavabo khô', 'Sáng tự nhiên từ giếng trời'],
    },
    {
      id: 't2-east-turn',
      floor: 'T2',
      bay: 3,
      name: 'Lối rẽ hành lang Đông T2',
      nameEn: 'T2 East Corridor Turn',
      x: 3.15,
      z: 8.1,
      w: 1.15,
      d: 1.0,
      areaM2: 1.15,
      netAreaM2: 1.15,
      category: 'circulation',
      description: 'Khoang rẽ rộng 1,00 m nối từ sảnh giữa sang hành lang Đông Khoang 2.',
      features: ['Rộng 1,00 × 1,15 m', 'Kết nối sảnh giữa → hành lang Đông'],
    },
    {
      id: 't2-lavabo-alcove',
      floor: 'T2',
      bay: 3,
      name: 'Hốc Lavabo khô T2',
      nameEn: 'T2 Dry Lavabo Alcove',
      x: 3.15,
      z: 9.1,
      w: 1.15,
      d: 0.65,
      areaM2: 0.75,
      netAreaM2: 0.75,
      category: 'wet',
      description: 'Bồn rửa mặt khô 0,65×1,15 m mở thẳng ra sảnh giữa, dùng đồng thời không xung đột WC kín.',
      features: ['Thiết kế khô–ướt tách rời', 'Mở ra sảnh giữa tiện dụng'],
    },
    {
      id: 't2-wc-common',
      floor: 'T2',
      bay: 3,
      name: 'WC & tắm kín T2',
      nameEn: 'T2 Enclosed WC & Shower',
      x: 3.15,
      z: 9.86,
      w: 1.15,
      d: 1.59,
      areaM2: 1.83,
      netAreaM2: 1.83,
      category: 'wet',
      description: 'Khoang WC & tắm đứng 1,59×1,15 m khép kín, tách vách 0,11 m với hốc Lavabo.',
      features: ['Kích thước 1,59 × 1,15 m', 'Thông gió cơ khí + hộp kỹ thuật Đông'],
    },
    {
      id: 't2-bedroom-3',
      floor: 'T2',
      bay: 4,
      name: 'Phòng ngủ 3',
      nameEn: 'Bedroom 3',
      x: 0.2,
      z: 11.5,
      w: 4.1,
      d: 3.0,
      areaM2: 12.3,
      netAreaM2: 11.9,
      category: 'bedroom',
      description: 'Phòng cho con: giường tầng/đôi, bàn học đôi, tủ áo lớn và cửa kính mở Bắc ra lô gia xanh riêng.',
      features: ['Diện tích thông thủy ~11,9 m²', 'Bàn học đôi + tủ lớn', 'Cửa kính mở ra lô gia xanh Bắc'],
      doorDirection: 'south',
      doorOpensInto: 't2-landing',
    },
    {
      id: 't2-rear-loggia',
      floor: 'T2',
      bay: 5,
      name: 'Lô gia xanh sau (PN3)',
      nameEn: 'Rear Green Loggia',
      x: 0.2,
      z: 14.5,
      w: 4.1,
      d: 1.5,
      areaM2: 6.15,
      netAreaM2: 5.3,
      category: 'outdoor',
      description: 'Lô gia xanh riêng phía Bắc cho Phòng ngủ 3, đón gió mát và lấy sáng tự nhiên.',
      features: ['Diện tích ~5,3 m² thông thủy', 'Bồn cây xanh chắn nắng xiên', 'Đón gió Bắc tự nhiên'],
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
      d: 5.1,
      areaM2: 20.91,
      netAreaM2: 20.5,
      category: 'outdoor',
      description: 'Sân thượng ~20,5 m² có giàn lam pergola, bồn cây quanh chu vi, quầy BBQ có chậu rửa và bàn trà hướng Nam.',
      features: ['Giàn pergola che nắng nhẹ', 'Quầy BBQ + bồn rửa ngoài trời', 'Bàn trà đọc sách hướng Nam'],
    },
    {
      id: 't3-worship',
      floor: 'T3',
      bay: 2,
      name: 'Phòng thờ',
      nameEn: 'Worship Room',
      x: 0.2,
      z: 5.1,
      w: 2.99,
      d: 3.0,
      areaM2: 8.97,
      netAreaM2: 8.6,
      category: 'worship',
      description: 'Phòng thờ trang nghiêm ~8,6 m², bàn thờ gỗ tựa tường Bắc hướng Nam; mái trên đặt giàn pin mặt trời 12° (không đặt bồn nước trên phòng thờ).',
      features: ['Bàn thờ gỗ tựa Bắc hướng Nam', 'Không đặt WC hay bồn nước phía trên', 'Cửa mở ra sảnh tum yên tĩnh'],
    },
    {
      id: 't3-east-corridor',
      floor: 'T3',
      bay: 2,
      name: 'Hành lang Đông Tum',
      nameEn: 'Tum Private East Corridor',
      x: 3.3,
      z: 5.1,
      w: 1.0,
      d: 3.0,
      areaM2: 3.0,
      netAreaM2: 3.0,
      category: 'circulation',
      description: 'Hành lang 1,00 m đi thẳng từ sảnh tum ra Sân thượng trước mà không đi xuyên qua Phòng thờ.',
      features: ['Rộng thông thủy 1,00 m (>= 0,95 m)', 'Không đi xuyên phòng thờ', 'Kết nối thẳng sân thượng BBQ'],
    },
    {
      id: 't3-stair-enclosure',
      floor: 'T3',
      bay: 3,
      name: 'Lồng thang & giếng trời Tum',
      nameEn: 'Tum Stair Enclosure & Skylight',
      x: 0.2,
      z: 8.1,
      w: 1.85,
      d: 3.4,
      areaM2: 6.29,
      netAreaM2: 6.29,
      category: 'circulation',
      description: 'Ô thang lên tum kết hợp giếng trời mái kính +10,35 m (gờ +0,35 m có lam thoát khí nóng).',
      features: ['Mái kính giếng trời 1,40×2,00 m', 'Gờ nâng +0,35 m chống tràn mưa', 'Lam thoát khí nóng hiệu ứng ống khói'],
    },
    {
      id: 't3-hall',
      floor: 'T3',
      bay: 3,
      name: 'Sảnh Tum thông Nam–Bắc',
      nameEn: 'Tum Hall',
      x: 2.05,
      z: 8.1,
      w: 2.25,
      d: 3.4,
      areaM2: 7.65,
      netAreaM2: 7.65,
      category: 'circulation',
      description: 'Sảnh trung tâm tầng Tum mở thông ra hành lang Đông phía Nam và sân giặt phơi phía Bắc.',
      features: ['Mở thông Nam (sân thượng) & Bắc (giặt phơi)', 'Tiếp cận phòng thờ độc lập'],
    },
    {
      id: 't3-laundry',
      floor: 'T3',
      bay: 4,
      name: 'Sân giặt phơi có mái & bồn nước',
      nameEn: 'Covered Laundry Terrace & Water Tank Pad',
      x: 0.2,
      z: 11.5,
      w: 4.1,
      d: 3.0,
      areaM2: 12.3,
      netAreaM2: 12.0,
      category: 'utility',
      description: 'Mái che mưa lấy sáng trong mờ, máy giặt/sấy, giàn phơi và bệ kỹ thuật đặt bồn nước inox 1.000 L ở góc Bắc.',
      features: ['Mái lấy sáng che mưa', 'Máy giặt/sấy + giàn phơi thông thoáng', 'Bồn nước 1.000 L tại ô kỹ thuật Bắc'],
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
      description: 'Khoảng thông tầng đứng phía Bắc (không đổ sàn) giúp đối lưu khí cho lô gia T2 và sân sau T1.',
      features: ['Không đổ sàn mái', 'Thoát gió nóng & lấy sáng Bắc'],
    },
  ],
} as const;

export const WALL_SEGMENTS: readonly WallSegmentSpec[] = [
  // Exterior West & East boundary walls (0.20 m) on all floors (up to built Z=14.50 or lot 16.00)
  { id: 'w-t1-west', floor: 'T1', x: 0.0, z: 0.0, w: 0.2, d: 16.0, kind: 'exterior' },
  { id: 'w-t1-east', floor: 'T1', x: 4.3, z: 0.0, w: 0.2, d: 16.0, kind: 'exterior' },
  { id: 'w-t1-rear', floor: 'T1', x: 0.2, z: 15.8, w: 4.1, d: 0.2, kind: 'exterior' },
  { id: 'w-t1-wc-south', floor: 'T1', x: 2.7, z: 14.5, w: 1.6, d: 0.11, kind: 'partition' },
  { id: 'w-t1-wc-west', floor: 'T1', x: 2.7, z: 14.61, w: 0.11, d: 1.19, kind: 'partition' },

  { id: 'w-t2-west', floor: 'T2', x: 0.0, z: 0.0, w: 0.2, d: 16.0, kind: 'exterior' },
  { id: 'w-t2-east', floor: 'T2', x: 4.3, z: 0.0, w: 0.2, d: 16.0, kind: 'exterior' },
  { id: 'w-t2-master-wc-west', floor: 'T2', x: 2.35, z: 2.0, w: 0.11, d: 2.05, kind: 'partition' },
  { id: 'w-t2-master-wc-south', floor: 'T2', x: 2.46, z: 2.0, w: 1.84, d: 0.11, kind: 'partition' },
  { id: 'w-t2-master-wc-north', floor: 'T2', x: 2.46, z: 3.94, w: 1.84, d: 0.11, kind: 'partition' },
  { id: 'w-t2-bay1-2', floor: 'T2', x: 0.2, z: 5.1, w: 3.1, d: 0.11, kind: 'partition' },
  { id: 'w-t2-pn2-corridor', floor: 'T2', x: 3.19, z: 5.21, w: 0.11, d: 2.78, kind: 'partition' },
  { id: 'w-t2-bay2-3', floor: 'T2', x: 0.2, z: 7.99, w: 3.1, d: 0.11, kind: 'partition' },
  { id: 'w-t2-core-wc-west', floor: 'T2', x: 3.04, z: 9.1, w: 0.11, d: 2.35, kind: 'partition' },
  { id: 'w-t2-core-lavabo-wc', floor: 'T2', x: 3.15, z: 9.75, w: 1.15, d: 0.11, kind: 'partition' },
  { id: 'w-t2-bay3-4', floor: 'T2', x: 0.2, z: 11.5, w: 4.1, d: 0.11, kind: 'partition' },
  { id: 'w-t2-bay4-5', floor: 'T2', x: 0.2, z: 14.39, w: 4.1, d: 0.11, kind: 'partition' },

  { id: 'w-t3-west', floor: 'T3', x: 0.0, z: 0.0, w: 0.2, d: 14.5, kind: 'exterior' },
  { id: 'w-t3-east', floor: 'T3', x: 4.3, z: 0.0, w: 0.2, d: 14.5, kind: 'exterior' },
  { id: 'w-t3-bay1-2', floor: 'T3', x: 0.2, z: 5.1, w: 3.1, d: 0.11, kind: 'partition' },
  { id: 'w-t3-worship-corridor', floor: 'T3', x: 3.19, z: 5.21, w: 0.11, d: 2.78, kind: 'partition' },
  { id: 'w-t3-bay2-3', floor: 'T3', x: 0.2, z: 7.99, w: 3.1, d: 0.11, kind: 'partition' },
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
    z: 0.15,
    w: 1.85,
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
    x: 0.35,
    z: 0.82,
    w: 1.85,
    d: 0.62,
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
    d: 1.2,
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
    z: 2.0,
    w: 0.95,
    d: 2.6,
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
    z: 2.0,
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
    z: 3.15,
    w: 0.75,
    d: 1.1,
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
    x: 1.5,
    z: 4.35,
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
    z: 2.4,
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
    d: 2.95,
    h: 3.2,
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
    z: 2.65,
    w: 0.06,
    d: 1.35,
    h: 0.8,
    y: 1.05,
    color: '#111827',
  },
  {
    id: 't1-dining-table',
    floor: 'T1',
    roomId: 't1-dining',
    label: 'Bàn ăn mặt đá 6 ghế',
    kind: 'table',
    x: 1.35,
    z: 5.75,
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
    z: 5.85,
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
    z: 5.85,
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
    z: 5.45,
    w: 0.42,
    d: 2.2,
    h: 2.6,
    y: 0.0,
    color: '#dfd5c3',
  },
  {
    id: 't1-understair-storage',
    floor: 'T1',
    roomId: 't1-stair-core',
    label: 'Tủ âm gầm cầu thang',
    kind: 'storage',
    x: 1.2,
    z: 8.2,
    w: 0.8,
    d: 1.65,
    h: 1.25,
    y: 0.0,
    color: '#d6ccb8',
  },
  {
    id: 't1-reading-bench',
    floor: 'T1',
    roomId: 't1-atrium-passage',
    label: 'Băng ghế đọc sách dưới thang',
    kind: 'bench',
    x: 2.08,
    z: 8.35,
    w: 0.55,
    d: 1.4,
    h: 0.45,
    y: 0.0,
    color: '#b48a60',
  },
  {
    id: 't1-interior-garden',
    floor: 'T1',
    roomId: 't1-atrium-passage',
    label: 'Tiểu cảnh đáy giếng trời',
    kind: 'planter',
    x: 2.08,
    z: 9.85,
    w: 0.7,
    d: 1.35,
    h: 0.3,
    y: 0.0,
    color: '#3f7d4d',
  },
  {
    id: 't1-kitchen-fridge',
    floor: 'T1',
    roomId: 't1-kitchen',
    label: 'Tủ lạnh Side-by-Side',
    kind: 'fridge',
    x: 3.58,
    z: 11.58,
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
    z: 12.3,
    w: 0.62,
    d: 2.08,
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
    z: 12.4,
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
    label: 'Bồn cây sân sau',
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

  // T2 (y = 3.60)
  {
    id: 't2-balcony-planter',
    floor: 'T2',
    roomId: 't2-balcony',
    label: 'Bồn cây rủ ban công vòm',
    kind: 'planter',
    x: 0.3,
    z: 0.12,
    w: 3.9,
    d: 0.32,
    h: 0.45,
    y: 3.6,
    color: '#3f7d4d',
  },
  {
    id: 't2-master-bed',
    floor: 'T2',
    roomId: 't2-master-bedroom',
    label: 'Giường ngủ chính 1,8 m',
    kind: 'bed',
    x: 0.35,
    z: 2.95,
    w: 1.8,
    d: 2.0,
    h: 0.55,
    y: 3.6,
    color: '#e2d9c8',
  },
  {
    id: 't2-master-wardrobe',
    floor: 'T2',
    roomId: 't2-master-bedroom',
    label: 'Tủ áo âm tường ngủ chính',
    kind: 'wardrobe',
    x: 0.25,
    z: 1.35,
    w: 0.58,
    d: 1.45,
    h: 2.6,
    y: 3.6,
    color: '#dfd5c3',
  },
  {
    id: 't2-master-wc-toilet',
    floor: 'T2',
    roomId: 't2-master-wc',
    label: 'Bồn cầu WC riêng',
    kind: 'sanitary',
    x: 3.75,
    z: 2.18,
    w: 0.42,
    d: 0.68,
    h: 0.78,
    y: 3.6,
    color: '#f8fafc',
  },
  {
    id: 't2-master-wc-lavabo',
    floor: 'T2',
    roomId: 't2-master-wc',
    label: 'Lavabo & bàn đá WC riêng',
    kind: 'sanitary',
    x: 3.72,
    z: 3.0,
    w: 0.5,
    d: 0.8,
    h: 0.82,
    y: 3.6,
    color: '#f8fafc',
  },
  {
    id: 't2-pn2-bed',
    floor: 'T2',
    roomId: 't2-bedroom-2',
    label: 'Giường PN2 1,4 m',
    kind: 'bed',
    x: 0.3,
    z: 5.3,
    w: 1.4,
    d: 1.95,
    h: 0.52,
    y: 3.6,
    color: '#e2d9c8',
  },
  {
    id: 't2-pn2-wardrobe',
    floor: 'T2',
    roomId: 't2-bedroom-2',
    label: 'Tủ áo cửa lùa PN2',
    kind: 'wardrobe',
    x: 2.55,
    z: 5.3,
    w: 0.55,
    d: 1.4,
    h: 2.4,
    y: 3.6,
    color: '#dfd5c3',
  },
  {
    id: 't2-pn2-desk',
    floor: 'T2',
    roomId: 't2-bedroom-2',
    label: 'Bàn học PN2 cạnh giếng trời',
    kind: 'desk',
    x: 0.3,
    z: 7.42,
    w: 1.15,
    d: 0.5,
    h: 0.75,
    y: 3.6,
    color: '#b48a60',
  },
  {
    id: 't2-lavabo-alcove',
    floor: 'T2',
    roomId: 't2-lavabo-alcove',
    label: 'Lavabo khô sảnh T2',
    kind: 'sanitary',
    x: 3.75,
    z: 9.15,
    w: 0.48,
    d: 0.55,
    h: 0.82,
    y: 3.6,
    color: '#f8fafc',
  },
  {
    id: 't2-wc2-toilet',
    floor: 'T2',
    roomId: 't2-wc-common',
    label: 'Bồn cầu WC chung T2',
    kind: 'sanitary',
    x: 3.75,
    z: 10.0,
    w: 0.42,
    d: 0.68,
    h: 0.78,
    y: 3.6,
    color: '#f8fafc',
  },
  {
    id: 't2-pn3-bunk-bed',
    floor: 'T2',
    roomId: 't2-bedroom-3',
    label: 'Giường tầng / giường đôi PN3',
    kind: 'bed',
    x: 0.3,
    z: 11.75,
    w: 1.1,
    d: 2.0,
    h: 1.75,
    y: 3.6,
    color: '#d6ccb8',
  },
  {
    id: 't2-pn3-dual-desk',
    floor: 'T2',
    roomId: 't2-bedroom-3',
    label: 'Bàn học đôi PN3',
    kind: 'desk',
    x: 0.3,
    z: 13.82,
    w: 1.8,
    d: 0.52,
    h: 0.75,
    y: 3.6,
    color: '#b48a60',
  },
  {
    id: 't2-pn3-wardrobe',
    floor: 'T2',
    roomId: 't2-bedroom-3',
    label: 'Tủ áo lớn PN3',
    kind: 'wardrobe',
    x: 3.68,
    z: 11.75,
    w: 0.58,
    d: 1.8,
    h: 2.4,
    y: 3.6,
    color: '#dfd5c3',
  },
  {
    id: 't2-loggia-planter',
    floor: 'T2',
    roomId: 't2-rear-loggia',
    label: 'Bồn cây lô gia Bắc',
    kind: 'planter',
    x: 0.3,
    z: 15.4,
    w: 3.9,
    d: 0.4,
    h: 0.45,
    y: 3.6,
    color: '#3f7d4d',
  },

  // T3 / Tum (y = 7.00)
  {
    id: 't3-terrace-planter-south',
    floor: 'T3',
    roomId: 't3-front-terrace',
    label: 'Bồn cây chu vi Nam sân thượng',
    kind: 'planter',
    x: 0.3,
    z: 0.15,
    w: 3.9,
    d: 0.45,
    h: 0.5,
    y: 7.0,
    color: '#3f7d4d',
  },
  {
    id: 't3-terrace-planter-west',
    floor: 'T3',
    roomId: 't3-front-terrace',
    label: 'Bồn cây chu vi Tây sân thượng',
    kind: 'planter',
    x: 0.25,
    z: 0.7,
    w: 0.45,
    d: 3.6,
    h: 0.5,
    y: 7.0,
    color: '#3f7d4d',
  },
  {
    id: 't3-terrace-bbq',
    floor: 'T3',
    roomId: 't3-front-terrace',
    label: 'Quầy BBQ & chậu rửa ngoài trời',
    kind: 'bbq',
    x: 3.55,
    z: 2.1,
    w: 0.65,
    d: 1.9,
    h: 0.9,
    y: 7.0,
    color: '#57534e',
  },
  {
    id: 't3-terrace-tea-table',
    floor: 'T3',
    roomId: 't3-front-terrace',
    label: 'Bàn trà & đọc sách hướng Nam',
    kind: 'table',
    x: 1.55,
    z: 1.8,
    w: 0.9,
    d: 1.2,
    h: 0.72,
    y: 7.0,
    color: '#a16207',
  },
  {
    id: 't3-worship-altar',
    floor: 'T3',
    roomId: 't3-worship',
    label: 'Bàn thờ gỗ tựa tường Bắc nhìn Nam',
    kind: 'altar',
    x: 0.95,
    z: 7.35,
    w: 1.5,
    d: 0.6,
    h: 1.27,
    y: 7.0,
    color: '#78350f',
  },
  {
    id: 't3-laundry-washer',
    floor: 'T3',
    roomId: 't3-laundry',
    label: 'Máy giặt & máy sấy',
    kind: 'appliance',
    x: 0.3,
    z: 11.75,
    w: 0.65,
    d: 1.35,
    h: 0.85,
    y: 7.0,
    color: '#e2e8f0',
  },
  {
    id: 't3-laundry-rack',
    floor: 'T3',
    roomId: 't3-laundry',
    label: 'Giàn phơi thông thoáng',
    kind: 'storage',
    x: 1.6,
    z: 12.1,
    w: 1.4,
    d: 0.7,
    h: 1.45,
    y: 7.0,
    color: '#94a3b8',
  },
  {
    id: 't3-water-tank',
    floor: 'T3',
    roomId: 't3-laundry',
    label: 'Bồn nước inox 1.000 L (ô kỹ thuật Bắc)',
    kind: 'tank',
    x: 2.85,
    z: 13.45,
    w: 1.2,
    d: 0.95,
    h: 1.45,
    y: 7.0,
    color: '#cbd5e1',
  },
] as const;

export const AREA_SUMMARY: readonly AreaSummaryRow[] = [
  { zone: 'Tổng lô đất (4,50 × 16,00 m)', floor: 'ALL', dimensions: '4,50 × 16,00 m', areaM2: 72.0, notes: 'Hướng Nam, mặt tiền Phủ Lý' },
  { zone: 'Phần xây dựng chính (4,50 × 14,50 m)', floor: 'ALL', dimensions: '4,50 × 14,50 m', areaM2: 65.25, notes: 'Chừa khoang 5 (1,50 m) sân sau & lô gia' },
  { zone: 'Hiên trước & đậu xe máy', floor: 'T1', dimensions: '4,10 × 1,50 m', areaM2: 6.15, notes: 'Dưới ban công T2' },
  { zone: 'Phòng khách mở', floor: 'T1', dimensions: '4,10 × 3,60 m', areaM2: 14.76, notes: 'Liên thông với khu ăn' },
  { zone: 'Phòng ăn mở', floor: 'T1', dimensions: '4,10 × 3,00 m', areaM2: 12.3, notes: 'Trục mở khách–ăn 6,60 m' },
  { zone: 'Lõi thang & tiểu cảnh giếng trời T1', floor: 'T1', dimensions: '4,10 × 3,40 m', areaM2: 13.94, notes: 'Thang 1,85 m + lối đi Đông 2,25 m' },
  { zone: 'Bếp mở chữ L + đảo bếp', floor: 'T1', dimensions: '4,10 × 3,00 m', areaM2: 12.3, notes: '~11,9 m² thông thủy' },
  { zone: 'Sân vườn sau & WC trệt cuối nhà', floor: 'T1', dimensions: '2,50×1,30 + 1,49×1,30 m', areaM2: 5.19, notes: 'Cửa WC mở hướng Tây ra sân sau' },
  { zone: 'Ban công vòm xanh T2', floor: 'T2', dimensions: '4,10 × 1,20 m', areaM2: 4.92, notes: 'Trong ranh đất 16,00 m' },
  { zone: 'Phòng ngủ chính + WC riêng', floor: 'T2', dimensions: '4,10 × 3,90 m', areaM2: 15.99, notes: 'Ngủ ~12,2 m² + WC riêng ~3,37 m²' },
  { zone: 'Phòng ngủ 2 + Hành lang riêng Đông', floor: 'T2', dimensions: '2,99×3,00 + 1,00×3,00 m', areaM2: 11.97, notes: 'PN2 ~8,6 m² + hành lang 1,00 m' },
  { zone: 'Lõi thang + Sảnh + Lavabo khô + WC chung T2', floor: 'T2', dimensions: '4,10 × 3,40 m', areaM2: 13.39, notes: '1,85 + 0,99 + 0,11 + 1,15 m' },
  { zone: 'Phòng ngủ 3', floor: 'T2', dimensions: '4,10 × 3,00 m', areaM2: 12.3, notes: '~11,9 m² thông thủy' },
  { zone: 'Lô gia xanh sau (PN3)', floor: 'T2', dimensions: '4,10 × 1,50 m', areaM2: 6.15, notes: '~5,3 m² sử dụng' },
  { zone: 'Sân thượng xanh trước (Tum)', floor: 'T3', dimensions: '4,10 × 5,10 m', areaM2: 20.91, notes: '~20,5 m² thông thủy' },
  { zone: 'Phòng thờ + Hành lang Đông Tum', floor: 'T3', dimensions: '2,99×3,00 + 1,00×3,00 m', areaM2: 11.97, notes: 'Phòng thờ ~8,6 m² + hành lang 1,00 m' },
  { zone: 'Lồng thang & Sảnh Tum', floor: 'T3', dimensions: '4,10 × 3,40 m', areaM2: 13.94, notes: 'Đỉnh mái kính +10,35 m' },
  { zone: 'Sân giặt phơi có mái & ô kỹ thuật', floor: 'T3', dimensions: '4,10 × 3,00 m', areaM2: 12.3, notes: 'Đặt bồn nước 1.000 L góc Bắc' },
] as const;

export const CONFLICT_RESOLUTIONS: readonly ConflictResolutionSpec[] = [
  {
    id: 'CR-01',
    topic: 'Độ sâu lõi thang Khoang 3 và phân chia 5 khoang',
    draftIssue: 'Hồ sơ nháp ghi 5,30 + 3,20 + 2,80 + 3,20 + 1,50 = 16,00 m, khiến lõi thang chỉ dài 2,80 m — không đủ bố trí 21 bậc mặt bậc 0,25 m + chiếu nghỉ >= 0,90 m nếu không dùng bậc chéo.',
    lockedResolution: 'Điều chỉnh trục 5 khoang thành 5,10 + 3,00 + 3,40 + 3,00 + 1,50 = 16,00 m: Khoang 3 dài 3,40 m vừa khít 10 mặt bậc (2,50 m) + chiếu nghỉ Bắc 0,90 m = 3,40 m, 0 bậc chéo.',
    impactedBaysOrFloors: 'Toàn bộ Khoang 1–4 trên T1, T2, Tum',
  },
  {
    id: 'CR-02',
    topic: 'Hướng mở cửa WC trệt cuối nhà',
    draftIssue: 'Bản V3 nháp ghi cửa WC trệt mở trực tiếp từ khu bếp — vi phạm quy tắc vệ sinh & thông gió mặt bằng.',
    lockedResolution: 'Giữ WC trệt tại góc Đông–Bắc Khoang 5 (X=2,81..4,30; 1,49×1,30 m) nhưng xoay cửa mở hướng Tây ra Sân vườn sau (X=0,20..2,70), tuyệt đối không mở vào bếp.',
    impactedBaysOrFloors: 'Khoang 4–5 Tầng 1',
  },
  {
    id: 'CR-03',
    topic: 'Lối đi Tầng 2 và tách khô–ướt WC chung',
    draftIssue: 'Phương án cũ đi xuyên phòng ngủ hoặc thiếu phân tách khu lavabo với WC tắm ở sảnh hẹp.',
    lockedResolution: 'Cố định mặt cắt ngang Khoang 3 T2: 0,20 + 1,85 (thang) + 0,99 (sảnh) + 0,11 (vách) + 1,15 (khu Đông) + 0,20 = 4,50 m. Khu Đông tách lối rẽ 1,00 m vào hành lang riêng 1,00 m, hốc Lavabo khô 0,65×1,15 m mở ra sảnh, và WC/tắm kín 1,59×1,15 m.',
    impactedBaysOrFloors: 'Khoang 2–3 Tầng 2',
  },
  {
    id: 'CR-04',
    topic: 'Kích thước giếng trời & gờ thoát khí nóng',
    draftIssue: 'Hồ sơ cũ dùng nhiều số khác nhau (1,2×1,6 m hoặc 1,2×2,0 m) và cao độ mái +9,60 m.',
    lockedResolution: 'Chốt giếng trời 1,40 × 2,00 m = 2,80 m² trên lõi thang, mái kính cao +10,35 m với gờ bê tông +0,35 m gắn lam chớp thoát khí nóng.',
    impactedBaysOrFloors: 'Khoang 3 xuyên suốt T1 → Tum → Mái',
  },
  {
    id: 'CR-05',
    topic: 'Cao độ Tầng Tum, Phòng thờ & Pin mặt trời',
    draftIssue: 'Bản V3 từng bỏ tum thờ, đỉnh thang +9,20 m, sau đó đảo lại giữ phòng thờ ở tum (+9,60/+9,80 m).',
    lockedResolution: 'Chốt sàn Tum +7,00 m, mái Tum +10,00 m (cao tầng 3,00 m), giữ phòng thờ ~8,6 m² + hành lang Đông 1,00 m đi thẳng ra sân thượng trước; giàn PV nghiêng 12° hướng Nam (Y=10,15..10,75 m) đặt trên mái phòng thờ, bồn nước 1.000 L đặt ở ô kỹ thuật Bắc Khoang 4.',
    impactedBaysOrFloors: 'Tầng Tum & Mái',
  },
  {
    id: 'CR-06',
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
    zones: ['Phòng khách', 'Phòng ăn', 'Sảnh thang T1', 'Bếp mở'],
  },
  {
    id: 'mat-wood-light-grey',
    name: 'Sàn gỗ xám nhạt',
    role: 'Sàn ấm khu vực nghỉ ngơi Tầng 2',
    hex: '#c7c2b8',
    finish: 'Vân gỗ mờ chống trầy',
    zones: ['Phòng ngủ chính', 'Phòng ngủ 2', 'Phòng ngủ 3', 'Hành lang T2'],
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
    name: 'Kính cường lực 10 mm + tay vịn gỗ mỏng',
    role: 'Lan can cầu thang không cản sáng giếng trời',
    hex: '#cbd5e1',
    finish: 'Kính trong 10 mm kẹp inox mờ + gỗ sồi',
    zones: ['Lõi cầu thang T1–T2–Tum'],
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
  title: 'Nhà 2 Tầng + 1 Tum Xanh 4,5 × 16 m',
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
    currentScope: '2 tầng + 1 tum xanh (3 phòng ngủ, 3 WC + 1 hốc lavabo khô)',
    reserveCapacity: 'Dự phòng kết cấu móng, cột, dầm cho quy mô tối đa 3 tầng đủ + 1 tum trong tương lai',
    requiresStructuralEngineerSignOff: true,
  },
  disclaimer:
    'Bản vẽ & mô hình 3D ý tưởng kiến trúc (Concept Design). Không thay thế hồ sơ xin phép xây dựng, bản vẽ kết cấu/M&E hay hồ sơ thi công có dấu của kiến trúc sư / kỹ sư có chứng chỉ hành nghề.',
  t2CoreCrossSectionX: {
    westWall: 0.2,
    stairWell: 1.85,
    centerLanding: 0.99,
    partition: 0.11,
    eastWcZone: 1.15,
    eastWall: 0.2,
    totalM: 4.5,
    eastZoneSubdivisionsZ: {
      corridorTurn: { zStart: 8.1, zEnd: 9.1, lengthM: 1.0 },
      lavaboAlcove: { zStart: 9.1, zEnd: 9.75, lengthM: 0.65, widthM: 1.15, openToLanding: true },
      partition: { zStart: 9.75, zEnd: 9.86, thicknessM: 0.11 },
      wcShower: { zStart: 9.86, zEnd: 11.45, lengthM: 1.59, widthM: 1.15, enclosed: true },
    },
  },
  bays: BAYS,
  elevations: ELEVATIONS,
  stairs: STAIRS,
  skylight: SKYLIGHT,
  roomsByFloor: ROOMS_BY_FLOOR,
  wallSegments: WALL_SEGMENTS,
  furnitureItems: FURNITURE_ITEMS,
  areaSummary: AREA_SUMMARY,
  conflictResolutions: CONFLICT_RESOLUTIONS,
  materialPalette: MATERIAL_PALETTE,
} as const;
