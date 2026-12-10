import React from 'react';
import {
  BAYS,
  FURNITURE_ITEMS,
  HOUSE_SPEC,
  ROOMS_BY_FLOOR,
  SKYLIGHT,
  STAIRS,
  WALL_SEGMENTS,
  type FloorId,
  type FurnitureItemSpec,
  type RoomZoneSpec,
} from '../../data/houseSpec';

export type PlanFloorMode = 'plan-t1' | 'plan-t2' | 'plan-t3';

export interface Plan2DCanvasProps {
  mode: PlanFloorMode;
  showFurniture: boolean;
  showWindSun: boolean;
  theme: 'light' | 'dark';
}

const SCALE = 100; // 1 m = 100 SVG units
const LOT_W = HOUSE_SPEC.lot.widthM; // 4.50 m
const LOT_D = HOUSE_SPEC.lot.depthM; // 16.00 m

function px(xM: number): number {
  return Math.round(xM * SCALE * 100) / 100;
}

function pz(zM: number): number {
  return Math.round((LOT_D - zM) * SCALE * 100) / 100;
}

function rectFromSpec(x: number, z: number, w: number, d: number) {
  return {
    x: px(x),
    y: pz(z + d),
    width: px(w),
    height: px(d),
  };
}

function formatM(v: number): string {
  return v.toFixed(2).replace('.', ',');
}

function formatArea(v: number): string {
  const s = v >= 10 ? v.toFixed(1) : v.toFixed(2);
  return `${s.replace('.', ',')} m²`;
}

const FLOOR_BY_MODE: Record<PlanFloorMode, FloorId> = {
  'plan-t1': 'T1',
  'plan-t2': 'T2',
  'plan-t3': 'T3',
};

const PLAN_TITLES: Record<PlanFloorMode, { title: string; subtitle: string; code: string }> = {
  'plan-t1': {
    title: 'MẶT BẰNG TẦNG 1 (CỐT ±0,00)',
    subtitle: 'Hiên xe máy – Phòng khách – Ăn mở – Lõi thang 21 bậc – Bếp chữ L – Sân sau & WC trệt',
    code: 'KT-01',
  },
  'plan-t2': {
    title: 'MẶT BẰNG TẦNG 2 (CỐT +3,60)',
    subtitle: 'Ban công vòm – Ngủ chính & WC riêng – PN2 – Hành lang Đông 1,00 m – Lavabo khô/WC – PN3 & Lô gia',
    code: 'KT-02',
  },
  'plan-t3': {
    title: 'MẶT BẰNG TẦNG 3 / TUM (CỐT +7,00)',
    subtitle: 'Sân thượng xanh – Phòng thờ – Hành lang Đông – Lồng thang & Giếng trời – Giặt phơi & Giếng thoáng',
    code: 'KT-03',
  },
};

interface LabelPlacement {
  x: number;
  z: number;
  title: string;
  area: number;
  rotate?: number;
  compact?: boolean;
}

const ROOM_LABELS: Record<FloorId, readonly LabelPlacement[]> = {
  T1: [
    { x: 2.85, z: 0.78, title: 'Hiên xanh & Xe máy', area: 6.0, compact: true },
    { x: 2.88, z: 3.3, title: 'Phòng khách mở', area: 14.5 },
    { x: 3.34, z: 6.55, title: 'Phòng ăn mở', area: 12.0, compact: true },
    { x: 1.12, z: 11.05, title: 'Thang 21 bậc', area: 6.29, compact: true },
    { x: 3.55, z: 9.8, title: 'Giếng trời & Lối đi', area: 7.65 },
    { x: 1.12, z: 12.9, title: 'Bếp mở chữ L', area: 11.9 },
    { x: 1.42, z: 14.9, title: 'Sân vườn sau', area: 3.25, compact: true },
    { x: 3.28, z: 15.15, title: 'WC trệt', area: 1.94, compact: true },
  ],
  T2: [
    { x: 2.25, z: 0.82, title: 'Ban công vòm xanh', area: 4.92, compact: true },
    { x: 1.56, z: 2.45, title: 'Phòng ngủ chính', area: 12.2 },
    { x: 3.12, z: 2.85, title: 'WC riêng', area: 3.37, compact: true },
    { x: 2.1, z: 7.12, title: 'Phòng ngủ 2', area: 8.6 },
    { x: 3.8, z: 6.6, title: 'Hành lang Đông', area: 3.0, rotate: -90, compact: true },
    { x: 1.12, z: 10.95, title: 'Thang 19 bậc', area: 6.29, compact: true },
    { x: 2.55, z: 9.6, title: 'Sảnh T2', area: 3.37, rotate: -90, compact: true },
    { x: 3.45, z: 9.42, title: 'Lavabo', area: 0.75, compact: true },
    { x: 3.45, z: 10.35, title: 'WC chung', area: 1.83, compact: true },
    { x: 2.55, z: 12.85, title: 'Phòng ngủ 3', area: 11.9 },
    { x: 2.25, z: 14.95, title: 'Lô gia xanh sau', area: 5.3, compact: true },
  ],
  T3: [
    { x: 2.05, z: 3.95, title: 'Sân thượng xanh trước', area: 20.5 },
    { x: 1.7, z: 6.25, title: 'Phòng thờ', area: 8.6 },
    { x: 3.8, z: 6.6, title: 'Hành lang Đông', area: 3.0, rotate: -90, compact: true },
    { x: 1.12, z: 10.95, title: 'Lồng thang Tum', area: 6.29, compact: true },
    { x: 3.18, z: 9.8, title: 'Sảnh Tum', area: 7.65 },
    { x: 1.6, z: 13.75, title: 'Sân giặt phơi', area: 12.0 },
    { x: 2.25, z: 15.25, title: 'Giếng thoáng đứng hở', area: 6.15, compact: true },
  ],
};

interface SwingDoorSpec {
  id: string;
  hingeX: number;
  hingeZ: number;
  widthM: number;
  /** Angle in math degrees on (X, Z) plan: 0=+X(East), 90=+Z(North), 180=-X(West), 270=-Z(South) */
  closedDirDeg: number;
  openDirDeg: number;
  label?: string;
}

function renderSwingDoor(door: SwingDoorSpec): React.ReactElement {
  const hx = px(door.hingeX);
  const hy = pz(door.hingeZ);
  const r = px(door.widthM);

  // Convert (X, Z) angle to SVG (X, -Z) angle: svgAngle = -angleDeg
  const closedRad = (-door.closedDirDeg * Math.PI) / 180;
  const openRad = (-door.openDirDeg * Math.PI) / 180;

  const endClosedX = hx + r * Math.cos(closedRad);
  const endClosedY = hy + r * Math.sin(closedRad);
  const endOpenX = hx + r * Math.cos(openRad);
  const endOpenY = hy + r * Math.sin(openRad);

  // Determine shortest sweep direction in SVG coordinates
  let delta = openRad - closedRad;
  while (delta > Math.PI) delta -= 2 * Math.PI;
  while (delta < -Math.PI) delta += 2 * Math.PI;
  const sweepFlag = delta > 0 ? 1 : 0;

  return (
    <g key={door.id} className="cad-door">
      {/* Clear wall gap background */}
      <line
        x1={hx}
        y1={hy}
        x2={endClosedX}
        y2={endClosedY}
        stroke="var(--cad-paper)"
        strokeWidth={14}
      />
      {/* Door leaf in open position */}
      <line
        x1={hx}
        y1={hy}
        x2={endOpenX}
        y2={endOpenY}
        stroke="var(--cad-door)"
        strokeWidth={2.5}
        strokeLinecap="round"
      />
      {/* Quarter-circle swing arc */}
      <path
        d={`M ${endClosedX.toFixed(1)} ${endClosedY.toFixed(1)} A ${r} ${r} 0 0 ${sweepFlag} ${endOpenX.toFixed(1)} ${endOpenY.toFixed(1)}`}
        fill="none"
        stroke="var(--cad-door-arc)"
        strokeWidth={1.3}
        strokeDasharray="4 3"
      />
    </g>
  );
}

interface SlidingDoorSpec {
  id: string;
  x1: number;
  z1: number;
  x2: number;
  z2: number;
  panels?: number;
}

function renderSlidingDoor(sd: SlidingDoorSpec): React.ReactElement {
  const p1x = px(sd.x1);
  const p1y = pz(sd.z1);
  const p2x = px(sd.x2);
  const p2y = pz(sd.z2);
  const panels = sd.panels ?? 2;
  const dx = (p2x - p1x) / panels;
  const dy = (p2y - p1y) / panels;
  const isHoriz = Math.abs(p2y - p1y) < 1;

  return (
    <g key={sd.id} className="cad-sliding-door">
      {/* Cut wall behind sliding door */}
      <line x1={p1x} y1={p1y} x2={p2x} y2={p2y} stroke="var(--cad-paper)" strokeWidth={14} />
      {/* Frame rails */}
      <line
        x1={p1x}
        y1={p1y - (isHoriz ? 5 : 0)}
        x2={p2x}
        y2={p2y - (isHoriz ? 5 : 0)}
        stroke="var(--cad-glass-stroke)"
        strokeWidth={1.4}
      />
      <line
        x1={p1x}
        y1={p1y + (isHoriz ? 5 : 0)}
        x2={p2x}
        y2={p2y + (isHoriz ? 5 : 0)}
        stroke="var(--cad-glass-stroke)"
        strokeWidth={1.4}
      />
      {/* Overlapping sliding glass leaves */}
      {Array.from({ length: panels }).map((_, idx) => {
        const offset = idx % 2 === 0 ? -2.2 : 2.2;
        const sx = p1x + dx * idx;
        const ex = p1x + dx * (idx + 1) + (idx < panels - 1 ? 6 : 0);
        const sy = p1y + dy * idx + (isHoriz ? offset : 0);
        const ey = p1y + dy * (idx + 1) + (isHoriz ? offset : 0);
        return (
          <line
            key={`${sd.id}-p${idx}`}
            x1={sx}
            y1={sy}
            x2={ex}
            y2={ey}
            stroke="var(--cad-glass)"
            strokeWidth={2.6}
          />
        );
      })}
    </g>
  );
}

function renderFurnitureSymbol(item: FurnitureItemSpec): React.ReactElement {
  const r = rectFromSpec(item.x, item.z, item.w, item.d);
  const cx = r.x + r.width / 2;
  const cy = r.y + r.height / 2;

  switch (item.kind) {
    case 'motorbike': {
      return (
        <g key={item.id}>
          <rect
            x={r.x + 8}
            y={r.y + 8}
            width={r.width - 16}
            height={r.height - 16}
            rx={14}
            fill="var(--cad-furn-fill)"
            stroke="var(--cad-furn-stroke)"
            strokeWidth={1.5}
          />
          {/* Front & rear wheels */}
          <rect x={r.x + 4} y={cy - 6} width={34} height={12} rx={5} fill="var(--cad-furn-stroke)" opacity={0.7} />
          <rect x={r.x + r.width - 38} y={cy - 6} width={34} height={12} rx={5} fill="var(--cad-furn-stroke)" opacity={0.7} />
          {/* Handlebar */}
          <line x1={r.x + r.width - 42} y1={r.y + 6} x2={r.x + r.width - 42} y2={r.y + r.height - 6} stroke="var(--cad-furn-stroke)" strokeWidth={2.2} />
        </g>
      );
    }
    case 'sofa': {
      return (
        <g key={item.id}>
          <rect
            x={r.x}
            y={r.y}
            width={r.width}
            height={r.height}
            rx={4}
            fill="var(--cad-furn-fill)"
            stroke="var(--cad-furn-stroke)"
            strokeWidth={1.5}
          />
          {/* Backrest cushion line */}
          {r.height > r.width ? (
            <line x1={r.x + 18} y1={r.y + 4} x2={r.x + 18} y2={r.y + r.height - 4} stroke="var(--cad-furn-stroke)" strokeWidth={1.1} />
          ) : (
            <line x1={r.x + 4} y1={r.y + r.height - 18} x2={r.x + r.width - 4} y2={r.y + r.height - 18} stroke="var(--cad-furn-stroke)" strokeWidth={1.1} />
          )}
        </g>
      );
    }
    case 'bed': {
      return (
        <g key={item.id}>
          <rect
            x={r.x}
            y={r.y}
            width={r.width}
            height={r.height}
            rx={3}
            fill="var(--cad-furn-fill)"
            stroke="var(--cad-furn-stroke)"
            strokeWidth={1.5}
          />
          {/* Pillows at headboard (top/North or West) */}
          {r.width >= 135 ? (
            <>
              <rect x={r.x + 12} y={r.y + 10} width={r.width / 2 - 18} height={30} rx={5} fill="var(--cad-paper)" stroke="var(--cad-furn-stroke)" strokeWidth={1.1} />
              <rect x={r.x + r.width / 2 + 6} y={r.y + 10} width={r.width / 2 - 18} height={30} rx={5} fill="var(--cad-paper)" stroke="var(--cad-furn-stroke)" strokeWidth={1.1} />
              <line x1={r.x} y1={r.y + 62} x2={r.x + r.width} y2={r.y + 62} stroke="var(--cad-furn-stroke)" strokeWidth={1} strokeDasharray="4 3" />
            </>
          ) : (
            <>
              <rect x={r.x + 12} y={r.y + 10} width={r.width - 24} height={28} rx={4} fill="var(--cad-paper)" stroke="var(--cad-furn-stroke)" strokeWidth={1.1} />
              <line x1={r.x} y1={r.y + 56} x2={r.x + r.width} y2={r.y + 56} stroke="var(--cad-furn-stroke)" strokeWidth={1} strokeDasharray="4 3" />
            </>
          )}
        </g>
      );
    }
    case 'wardrobe':
    case 'cabinet':
    case 'storage': {
      return (
        <g key={item.id}>
          <rect
            x={r.x}
            y={r.y}
            width={r.width}
            height={r.height}
            fill="var(--cad-furn-fill)"
            stroke="var(--cad-furn-stroke)"
            strokeWidth={1.4}
          />
          <line x1={r.x} y1={r.y} x2={r.x + r.width} y2={r.y + r.height} stroke="var(--cad-furn-stroke)" strokeWidth={0.8} opacity={0.45} />
          <line x1={r.x + r.width} y1={r.y} x2={r.x} y2={r.y + r.height} stroke="var(--cad-furn-stroke)" strokeWidth={0.8} opacity={0.45} />
        </g>
      );
    }
    case 'kitchen-counter': {
      return (
        <g key={item.id}>
          <rect
            x={r.x}
            y={r.y}
            width={r.width}
            height={r.height}
            fill="var(--cad-kitchen-fill)"
            stroke="var(--cad-furn-stroke)"
            strokeWidth={1.5}
          />
          {/* Draw sink / cooktop icon depending on branch */}
          {r.height > r.width ? (
            <>
              {/* Sink basin */}
              <rect x={r.x + 10} y={r.y + 40} width={r.width - 20} height={48} rx={4} fill="none" stroke="var(--cad-furn-stroke)" strokeWidth={1.2} />
              <circle cx={cx} cy={r.y + 64} r={4} fill="var(--cad-furn-stroke)" />
              {/* 2-zone induction cooktop */}
              <rect x={r.x + 10} y={r.y + 125} width={r.width - 20} height={54} rx={4} fill="none" stroke="var(--cad-furn-stroke)" strokeWidth={1.2} />
              <circle cx={cx} cy={r.y + 140} r={8} fill="none" stroke="var(--cad-furn-stroke)" strokeWidth={1.1} />
              <circle cx={cx} cy={r.y + 164} r={8} fill="none" stroke="var(--cad-furn-stroke)" strokeWidth={1.1} />
            </>
          ) : null}
        </g>
      );
    }
    case 'island':
    case 'table':
    case 'desk':
    case 'bench': {
      return (
        <g key={item.id}>
          <rect
            x={r.x}
            y={r.y}
            width={r.width}
            height={r.height}
            rx={item.kind === 'table' ? 4 : 2}
            fill="var(--cad-furn-fill)"
            stroke="var(--cad-furn-stroke)"
            strokeWidth={1.4}
          />
          {item.id === 't1-dining-table' && (
            <>
              {/* Subtle centerpiece */}
              <circle cx={cx} cy={cy} r={10} fill="none" stroke="var(--cad-furn-stroke)" strokeWidth={1} opacity={0.6} />
            </>
          )}
        </g>
      );
    }
    case 'chair': {
      // Dining chair banks or swivel chair
      if (item.id.startsWith('t1-dining-chairs')) {
        const count = 3;
        const step = r.height / count;
        return (
          <g key={item.id}>
            {Array.from({ length: count }).map((_, i) => (
              <rect
                key={`${item.id}-${i}`}
                x={r.x + 4}
                y={r.y + i * step + 8}
                width={r.width - 8}
                height={step - 16}
                rx={4}
                fill="var(--cad-furn-fill)"
                stroke="var(--cad-furn-stroke)"
                strokeWidth={1.2}
              />
            ))}
          </g>
        );
      }
      return (
        <circle
          key={item.id}
          cx={cx}
          cy={cy}
          r={Math.min(r.width, r.height) / 2 - 2}
          fill="var(--cad-furn-fill)"
          stroke="var(--cad-furn-stroke)"
          strokeWidth={1.4}
        />
      );
    }
    case 'sanitary': {
      const isToilet = item.label.toLowerCase().includes('bồn cầu');
      if (isToilet) {
        return (
          <g key={item.id}>
            <rect x={r.x + r.width - 18} y={r.y + 4} width={16} height={r.height - 8} rx={3} fill="var(--cad-paper)" stroke="var(--cad-furn-stroke)" strokeWidth={1.3} />
            <ellipse cx={r.x + (r.width - 16) / 2} cy={cy} rx={(r.width - 16) / 2} ry={r.height * 0.34} fill="var(--cad-paper)" stroke="var(--cad-furn-stroke)" strokeWidth={1.3} />
          </g>
        );
      }
      return (
        <g key={item.id}>
          <rect x={r.x} y={r.y} width={r.width} height={r.height} rx={4} fill="var(--cad-paper)" stroke="var(--cad-furn-stroke)" strokeWidth={1.3} />
          <ellipse cx={cx} cy={cy} rx={r.width * 0.32} ry={r.height * 0.32} fill="none" stroke="var(--cad-furn-stroke)" strokeWidth={1.1} />
          <circle cx={r.x + r.width - 10} cy={cy} r={2.5} fill="var(--cad-furn-stroke)" />
        </g>
      );
    }
    case 'planter': {
      return (
        <g key={item.id}>
          <rect
            x={r.x}
            y={r.y}
            width={r.width}
            height={r.height}
            rx={3}
            fill="var(--cad-plant-fill)"
            stroke="var(--cad-plant-stroke)"
            strokeWidth={1.4}
          />
          {/* Stylized foliage circles */}
          {Array.from({ length: Math.max(2, Math.floor(Math.max(r.width, r.height) / 42)) }).map((_, idx, arr) => {
            const t = (idx + 0.5) / arr.length;
            const fx = r.width >= r.height ? r.x + r.width * t : cx;
            const fy = r.width >= r.height ? cy : r.y + r.height * t;
            const rad = Math.min(r.width, r.height) * 0.36;
            return (
              <circle
                key={`${item.id}-leaf-${idx}`}
                cx={fx}
                cy={fy}
                r={Math.min(18, Math.max(8, rad))}
                fill="var(--cad-plant-leaf)"
                stroke="var(--cad-plant-stroke)"
                strokeWidth={1}
              />
            );
          })}
        </g>
      );
    }
    case 'altar': {
      return (
        <g key={item.id}>
          <rect x={r.x} y={r.y} width={r.width} height={r.height} rx={2} fill="var(--cad-altar-fill)" stroke="var(--cad-furn-stroke)" strokeWidth={1.6} />
          <rect x={r.x + 12} y={r.y + 10} width={r.width - 24} height={r.height - 20} fill="none" stroke="var(--cad-furn-stroke)" strokeWidth={1} />
          <circle cx={cx} cy={cy} r={7} fill="none" stroke="var(--cad-furn-stroke)" strokeWidth={1.2} />
        </g>
      );
    }
    case 'tank': {
      const rad = Math.min(r.width, r.height) * 0.44;
      return (
        <g key={item.id}>
          <rect x={r.x} y={r.y} width={r.width} height={r.height} rx={4} fill="none" stroke="var(--cad-furn-stroke)" strokeWidth={1.2} strokeDasharray="4 3" />
          <circle cx={cx} cy={cy} r={rad} fill="var(--cad-furn-fill)" stroke="var(--cad-furn-stroke)" strokeWidth={1.6} />
          <text x={cx} y={cy + 4} textAnchor="middle" fontSize={11} fontWeight={700} fill="var(--cad-ink)">
            1000L
          </text>
        </g>
      );
    }
    case 'bbq':
    case 'appliance':
    case 'fridge': {
      return (
        <g key={item.id}>
          <rect x={r.x} y={r.y} width={r.width} height={r.height} rx={3} fill="var(--cad-furn-fill)" stroke="var(--cad-furn-stroke)" strokeWidth={1.5} />
          {item.kind === 'bbq' && (
            <>
              <circle cx={cx} cy={r.y + 38} r={14} fill="none" stroke="var(--cad-furn-stroke)" strokeWidth={1.2} />
              <rect x={r.x + 12} y={r.y + 85} width={r.width - 24} height={44} rx={3} fill="none" stroke="var(--cad-furn-stroke)" strokeWidth={1.2} />
            </>
          )}
          {item.kind === 'appliance' && (
            <>
              <circle cx={cx} cy={r.y + r.height * 0.28} r={16} fill="none" stroke="var(--cad-furn-stroke)" strokeWidth={1.2} />
              <circle cx={cx} cy={r.y + r.height * 0.72} r={16} fill="none" stroke="var(--cad-furn-stroke)" strokeWidth={1.2} />
            </>
          )}
        </g>
      );
    }
    case 'tv':
    case 'art': {
      return (
        <rect
          key={item.id}
          x={r.x}
          y={r.y}
          width={Math.max(5, r.width)}
          height={r.height}
          fill={item.kind === 'tv' ? 'var(--cad-ink)' : '#e6b8c4'}
          stroke="var(--cad-furn-stroke)"
          strokeWidth={1}
        />
      );
    }
  }
}

function renderStairPlan(floor: FloorId): React.ReactElement {
  const stair = floor === 'T1' ? STAIRS.t1ToT2 : STAIRS.t2ToT3;
  const xWest = px(stair.xStart);
  const wFlight = px(stair.westFlightWidthM);
  const gap = px(stair.railingGapM);
  const xEast = xWest + wFlight + gap;

  const zStart = stair.zStart; // 8.10
  const treadsLen = stair.treadsLengthM; // 2.50 (T1) or 2.25 (T2)
  const landingZStart = zStart + treadsLen; // 10.60 or 10.35
  const landingZEnd = stair.zEnd; // 11.50
  const treadCount = stair.treadsPerFlight; // 10 or 9
  const treadDepth = stair.treadDepthM; // 0.25

  const treads = Array.from({ length: treadCount + 1 }, (_, i) => zStart + i * treadDepth);

  return (
    <g className="cad-stair">
      {/* Landing slab */}
      <rect
        x={xWest}
        y={pz(landingZEnd)}
        width={px(stair.totalWidthM)}
        height={px(stair.landingLengthM)}
        fill="var(--cad-stair-fill)"
        stroke="var(--cad-ink)"
        strokeWidth={1.3}
      />

      {/* West flight treads (going UP from South to North) */}
      <rect
        x={xWest}
        y={pz(landingZStart)}
        width={wFlight}
        height={px(treadsLen)}
        fill="var(--cad-stair-fill)"
        stroke="var(--cad-ink)"
        strokeWidth={1.2}
      />
      {treads.map((zt, idx) => (
        <line
          key={`w-tread-${idx}`}
          x1={xWest}
          y1={pz(zt)}
          x2={xWest + wFlight}
          y2={pz(zt)}
          stroke="var(--cad-ink-muted)"
          strokeWidth={1.1}
        />
      ))}

      {/* East flight treads */}
      <rect
        x={xEast}
        y={pz(landingZStart)}
        width={px(stair.eastFlightWidthM)}
        height={px(treadsLen)}
        fill="var(--cad-stair-fill)"
        stroke="var(--cad-ink)"
        strokeWidth={1.2}
      />
      {treads.map((zt, idx) => (
        <line
          key={`e-tread-${idx}`}
          x1={xEast}
          y1={pz(zt)}
          x2={xEast + px(stair.eastFlightWidthM)}
          y2={pz(zt)}
          stroke="var(--cad-ink-muted)"
          strokeWidth={1.1}
          strokeDasharray={floor === 'T1' && idx < 4 ? '4 3' : undefined}
        />
      ))}

      {/* Center glass railing 10mm */}
      <rect
        x={xWest + wFlight + 1}
        y={pz(landingZStart)}
        width={gap - 2}
        height={px(treadsLen)}
        fill="var(--cad-glass)"
        opacity={0.7}
      />

      {/* Cut break line across stair core */}
      {floor !== 'T3' ? (
        <g>
          <line
            x1={xWest - 6}
            y1={pz(zStart + 1.35)}
            x2={xEast + px(stair.eastFlightWidthM) + 6}
            y2={pz(zStart + 1.75)}
            stroke="var(--cad-ink)"
            strokeWidth={1.6}
          />
          <line
            x1={xWest - 6}
            y1={pz(zStart + 1.43)}
            x2={xEast + px(stair.eastFlightWidthM) + 6}
            y2={pz(zStart + 1.83)}
            stroke="var(--cad-ink)"
            strokeWidth={1.6}
          />
        </g>
      ) : null}

      {/* Walkline & UP / DOWN direction arrow */}
      {floor !== 'T3' ? (
        <g>
          <polyline
            points={`${xWest + wFlight / 2},${pz(zStart + 0.15)} ${xWest + wFlight / 2},${pz(landingZStart + stair.landingLengthM / 2)} ${xEast + px(stair.eastFlightWidthM) / 2},${pz(landingZStart + stair.landingLengthM / 2)} ${xEast + px(stair.eastFlightWidthM) / 2},${pz(zStart + 0.2)}`}
            fill="none"
            stroke="var(--cad-accent)"
            strokeWidth={1.8}
            markerEnd="url(#arrow-up)"
          />
          <circle cx={xWest + wFlight / 2} cy={pz(zStart + 0.15)} r={4} fill="var(--cad-accent)" />
          <text
            x={xWest + wFlight / 2}
            y={pz(zStart + 0.35)}
            textAnchor="middle"
            fontSize={11}
            fontWeight={700}
            fill="var(--cad-accent)"
          >
            LÊN ({stair.risers})
          </text>
        </g>
      ) : (
        <g>
          <polyline
            points={`${xEast + px(stair.eastFlightWidthM) / 2},${pz(zStart + 0.25)} ${xEast + px(stair.eastFlightWidthM) / 2},${pz(landingZStart + stair.landingLengthM / 2)} ${xWest + wFlight / 2},${pz(landingZStart + stair.landingLengthM / 2)} ${xWest + wFlight / 2},${pz(zStart + 0.25)}`}
            fill="none"
            stroke="var(--cad-accent)"
            strokeWidth={1.6}
            strokeDasharray="4 3"
            markerEnd="url(#arrow-up)"
          />
          <text
            x={xEast + px(stair.eastFlightWidthM) / 2}
            y={pz(zStart + 0.38)}
            textAnchor="middle"
            fontSize={10}
            fontWeight={700}
            fill="var(--cad-accent)"
          >
            XUỐNG T2
          </text>
        </g>
      )}
    </g>
  );
}

function renderRoomZones(rooms: readonly RoomZoneSpec[], floor: FloorId): React.ReactElement {
  return (
    <g className="cad-rooms">
      {rooms.map((room) => {
        const r = rectFromSpec(room.x, room.z, room.w, room.d);
        let fill = 'transparent';
        if (room.category === 'outdoor') fill = 'var(--cad-outdoor)';
        else if (room.category === 'wet') fill = 'var(--cad-wet)';
        else if (room.category === 'worship') fill = 'var(--cad-worship)';
        else if (room.category === 'utility') fill = 'var(--cad-utility)';
        return (
          <g key={room.id}>
            <rect x={r.x} y={r.y} width={r.width} height={r.height} fill={fill} />
            {room.category === 'outdoor' && (
              <rect
                x={r.x}
                y={r.y}
                width={r.width}
                height={r.height}
                fill="url(#hatch-outdoor)"
                opacity={0.55}
              />
            )}
            {room.category === 'wet' && (
              <rect
                x={r.x}
                y={r.y}
                width={r.width}
                height={r.height}
                fill="url(#grid-wet)"
                opacity={0.55}
              />
            )}
            {floor === 'T3' && room.id === 't3-rear-shaft' && (
              <g opacity={0.7}>
                <line x1={r.x} y1={r.y} x2={r.x + r.width} y2={r.y + r.height} stroke="var(--cad-ink-muted)" strokeWidth={1.2} strokeDasharray="6 4" />
                <line x1={r.x + r.width} y1={r.y} x2={r.x} y2={r.y + r.height} stroke="var(--cad-ink-muted)" strokeWidth={1.2} strokeDasharray="6 4" />
              </g>
            )}
          </g>
        );
      })}
    </g>
  );
}

function renderOpeningsAndDoors(floor: FloorId): React.ReactElement {
  if (floor === 'T1') {
    const swingDoors: SwingDoorSpec[] = [
      // Ground WC door opens WEST into rear courtyard, NEVER into kitchen!
      { id: 'd-t1-wc', hingeX: 2.7, hingeZ: 14.75, widthM: 0.7, closedDirDeg: 90, openDirDeg: 180 },
    ];
    const slidingDoors: SlidingDoorSpec[] = [
      // T1 living -> front porch
      { id: 'sd-t1-front', x1: 0.35, z1: 1.5, x2: 4.15, z2: 1.5, panels: 4 },
      // T1 kitchen -> rear courtyard
      { id: 'sd-t1-rear', x1: 0.35, z1: 14.5, x2: 2.55, z2: 14.5, panels: 2 },
    ];
    return (
      <g>
        {/* Porch low front curb piers */}
        <rect x={px(0.2)} y={pz(1.56)} width={px(0.15)} height={px(0.12)} fill="var(--cad-wall-ext)" />
        <rect x={px(4.15)} y={pz(1.56)} width={px(0.15)} height={px(0.12)} fill="var(--cad-wall-ext)" />
        {/* Kitchen rear piers */}
        <rect x={px(0.2)} y={pz(14.56)} width={px(0.15)} height={px(0.11)} fill="var(--cad-wall-int)" />
        <rect x={px(2.55)} y={pz(14.56)} width={px(0.15)} height={px(0.11)} fill="var(--cad-wall-int)" />
        {slidingDoors.map(renderSlidingDoor)}
        {swingDoors.map(renderSwingDoor)}
        {/* WC rear louver window */}
        <rect x={px(3.25)} y={pz(16.0)} width={px(0.65)} height={px(0.2)} fill="var(--cad-paper)" stroke="var(--cad-glass-stroke)" strokeWidth={1.3} />
        <line x1={px(3.25)} y1={pz(15.9)} x2={px(3.9)} y2={pz(15.9)} stroke="var(--cad-glass)" strokeWidth={2.5} />
      </g>
    );
  }

  if (floor === 'T2') {
    const swingDoors: SwingDoorSpec[] = [
      // Master bedroom entry from East corridor at Z=5.10 (swings South into foyer Z=4.20..5.10)
      { id: 'd-t2-master', hingeX: 4.22, hingeZ: 5.1, widthM: 0.88, closedDirDeg: 180, openDirDeg: 270 },
      // Master WC door in west wall (Z=3.15..3.85), swings East into WC
      { id: 'd-t2-master-wc', hingeX: 2.46, hingeZ: 3.85, widthM: 0.7, closedDirDeg: 270, openDirDeg: 0 },
      // PN2 door at Z=7.99 (X=2.25..3.10), swings South into PN2
      { id: 'd-t2-pn2', hingeX: 3.1, hingeZ: 7.99, widthM: 0.85, closedDirDeg: 180, openDirDeg: 270 },
      // Common WC door (X=3.15, Z=10.70..11.38), swings East into WC
      { id: 'd-t2-wc-common', hingeX: 3.15, hingeZ: 11.38, widthM: 0.68, closedDirDeg: 270, openDirDeg: 0 },
      // PN3 door at Z=11.61 (X=2.15..3.00), swings North into PN3
      { id: 'd-t2-pn3', hingeX: 2.15, hingeZ: 11.61, widthM: 0.85, closedDirDeg: 0, openDirDeg: 90 },
    ];
    const slidingDoors: SlidingDoorSpec[] = [
      // Master bedroom -> Arched balcony
      { id: 'sd-t2-balcony', x1: 1.0, z1: 1.2, x2: 3.5, z2: 1.2, panels: 3 },
      // PN2 -> Skylight void sliding glass window/door
      { id: 'sd-t2-pn2-skylight', x1: 0.65, z1: 8.04, x2: 2.05, z2: 8.04, panels: 2 },
      // PN3 -> Rear green loggia
      { id: 'sd-t2-pn3-loggia', x1: 2.25, z1: 14.44, x2: 4.1, z2: 14.44, panels: 2 },
    ];
    return (
      <g>
        {/* Front balcony glass wall piers at Z=1.20 */}
        <rect x={px(0.2)} y={pz(1.26)} width={px(0.8)} height={px(0.12)} fill="var(--cad-wall-int)" />
        <rect x={px(3.5)} y={pz(1.26)} width={px(0.8)} height={px(0.12)} fill="var(--cad-wall-int)" />
        {/* Balcony arch front parapet + West-South sun louvers */}
        <path
          d={`M ${px(0.2)} ${pz(0.05)} Q ${px(2.25)} ${pz(-0.12)} ${px(4.3)} ${pz(0.05)}`}
          fill="none"
          stroke="var(--cad-wall-ext)"
          strokeWidth={4}
        />
        {/* Sun louver blades at West-South balcony */}
        {Array.from({ length: 8 }).map((_, i) => (
          <line
            key={`t2-louver-${i}`}
            x1={px(0.32 + i * 0.18)}
            y1={pz(0.02)}
            x2={px(0.32 + i * 0.18)}
            y2={pz(0.18)}
            stroke="#92623a"
            strokeWidth={3.5}
          />
        ))}
        {/* Rear loggia balustrade at Z=15.80 */}
        <rect x={px(0.2)} y={pz(15.92)} width={px(4.1)} height={px(0.12)} fill="none" stroke="var(--cad-wall-ext)" strokeWidth={2.5} />
        {/* Clear Lavabo alcove threshold in w-t2-core-wc-west (Z=9.10..9.75 open to landing) */}
        <line x1={px(3.095)} y1={pz(9.12)} x2={px(3.095)} y2={pz(9.75)} stroke="var(--cad-paper)" strokeWidth={13} />
        {slidingDoors.map(renderSlidingDoor)}
        {swingDoors.map(renderSwingDoor)}
      </g>
    );
  }

  // T3 / Tum
  const swingDoors: SwingDoorSpec[] = [
    // Worship room door at Z=7.99 (X=2.46..3.18), swings South-East clear of altar
    { id: 'd-t3-worship', hingeX: 3.18, hingeZ: 7.99, widthM: 0.72, closedDirDeg: 180, openDirDeg: 270 },
    // East corridor to front rooftop terrace (Z=5.10, X=3.35..4.25)
    { id: 'd-t3-terrace', hingeX: 4.25, hingeZ: 5.1, widthM: 0.9, closedDirDeg: 180, openDirDeg: 90 },
  ];
  const slidingDoors: SlidingDoorSpec[] = [
    // Worship room South window looking onto green terrace
    { id: 'sd-t3-worship-win', x1: 0.8, z1: 5.15, x2: 2.55, z2: 5.15, panels: 2 },
    // Tum hall -> covered laundry terrace
    { id: 'sd-t3-laundry', x1: 2.2, z1: 11.5, x2: 4.15, z2: 11.5, panels: 2 },
  ];
  return (
    <g>
      {/* Front terrace parapet wall */}
      <rect x={px(0.0)} y={pz(0.15)} width={px(4.5)} height={px(0.15)} fill="var(--cad-wall-ext)" />
      {/* Pergola overhead beams (dashed) */}
      {[0.7, 1.4, 2.1, 2.8, 3.5, 4.2].map((zBeam, i) => (
        <line
          key={`pergola-${i}`}
          x1={px(0.2)}
          y1={pz(zBeam)}
          x2={px(4.3)}
          y2={pz(zBeam)}
          stroke="#92623a"
          strokeWidth={2}
          strokeDasharray="8 6"
          opacity={0.75}
        />
      ))}
      {/* Tum hall north wall piers + laundry railing at Z=14.50 */}
      <rect x={px(2.05)} y={pz(11.55)} width={px(0.15)} height={px(0.11)} fill="var(--cad-wall-int)" />
      <rect x={px(0.2)} y={pz(14.52)} width={px(4.1)} height={px(0.1)} fill="var(--cad-wall-int)" />
      {/* Translucent laundry roof dashed line */}
      <rect
        x={px(0.2)}
        y={pz(14.5)}
        width={px(4.1)}
        height={px(3.0)}
        fill="none"
        stroke="var(--cad-glass-stroke)"
        strokeWidth={1.3}
        strokeDasharray="10 5"
      />
      {slidingDoors.map(renderSlidingDoor)}
      {swingDoors.map(renderSwingDoor)}
    </g>
  );
}

function renderSkylightOverlay(floor: FloorId): React.ReactElement {
  const sky = rectFromSpec(
    SKYLIGHT.xStart,
    SKYLIGHT.zStart,
    SKYLIGHT.widthX,
    SKYLIGHT.depthZ
  );
  const cx = sky.x + sky.width / 2;
  const cy = sky.y + sky.height / 2;

  return (
    <g className="cad-skylight">
      <rect
        x={sky.x}
        y={sky.y}
        width={sky.width}
        height={sky.height}
        fill={floor === 'T3' ? 'var(--cad-sky-glass)' : 'none'}
        stroke="var(--cad-sky-stroke)"
        strokeWidth={floor === 'T3' ? 2.2 : 1.8}
        strokeDasharray={floor === 'T3' ? undefined : '7 4'}
      />
      {/* Diagonal void cross lines */}
      <line
        x1={sky.x}
        y1={sky.y}
        x2={sky.x + sky.width}
        y2={sky.y + sky.height}
        stroke="var(--cad-sky-stroke)"
        strokeWidth={1}
        strokeDasharray="5 4"
      />
      <line
        x1={sky.x + sky.width}
        y1={sky.y}
        x2={sky.x}
        y2={sky.y + sky.height}
        stroke="var(--cad-sky-stroke)"
        strokeWidth={1}
        strokeDasharray="5 4"
      />
      {floor === 'T3' && (
        <>
          {/* Curb +0.35m & hot-air exhaust louver ticks */}
          <rect
            x={sky.x - 10}
            y={sky.y - 10}
            width={sky.width + 20}
            height={sky.height + 20}
            fill="none"
            stroke="var(--cad-ink)"
            strokeWidth={1.5}
          />
          {Array.from({ length: 6 }).map((_, i) => (
            <line
              key={`louver-sky-${i}`}
              x1={sky.x + 15 + i * 22}
              y1={sky.y - 10}
              x2={sky.x + 15 + i * 22}
              y2={sky.y}
              stroke="var(--cad-wind)"
              strokeWidth={1.6}
            />
          ))}
        </>
      )}
      <rect x={cx - 48} y={cy - 14} width={96} height={28} rx={4} fill="var(--cad-paper)" opacity={0.9} />
      <text x={cx} y={cy - 1} textAnchor="middle" fontSize={10} fontWeight={700} fill="var(--cad-sky-stroke)">
        {floor === 'T3' ? 'MÁI KÍNH +10,35' : 'GIẾNG TRỜI'}
      </text>
      <text x={cx} y={cy + 11} textAnchor="middle" fontSize={9.5} fill="var(--cad-ink-muted)">
        1,40 × 2,00 m
      </text>
    </g>
  );
}

function renderWindSunOverlay(floor: FloorId): React.ReactElement {
  return (
    <g className="cad-wind-sun">
      {/* Natural SE -> Skylight -> North ventilation flow arrows */}
      <path
        d={`M ${px(3.2)} ${pz(-0.6)} C ${px(3.0)} ${pz(1.8)}, ${px(2.9)} ${pz(5.5)}, ${px(1.6)} ${pz(9.2)}`}
        fill="none"
        stroke="var(--cad-wind)"
        strokeWidth={2.8}
        strokeDasharray="10 6"
        markerEnd="url(#arrow-wind)"
      />
      <path
        d={`M ${px(3.5)} ${pz(8.5)} C ${px(3.4)} ${pz(10.8)}, ${px(2.4)} ${pz(13.2)}, ${px(1.4)} ${pz(15.6)}`}
        fill="none"
        stroke="var(--cad-wind)"
        strokeWidth={2.4}
        strokeDasharray="10 6"
        markerEnd="url(#arrow-wind)"
      />
      {floor === 'T2' && (
        <path
          d={`M ${px(3.8)} ${pz(1.0)} L ${px(3.8)} ${pz(7.8)} L ${px(2.55)} ${pz(9.4)}`}
          fill="none"
          stroke="var(--cad-wind)"
          strokeWidth={2.2}
          strokeDasharray="8 5"
          markerEnd="url(#arrow-wind)"
        />
      )}
      <text x={px(3.25)} y={pz(-0.75)} textAnchor="middle" fontSize={11} fontWeight={700} fill="var(--cad-wind)">
        GIÓ MÁT ĐÔNG–NAM
      </text>
      <text x={px(1.45)} y={pz(16.25)} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="var(--cad-wind)">
        THOÁT GIÓ BẮC & GIẾNG TRỜI
      </text>

      {/* Afternoon SW Sun Rays hitting South/SW facade */}
      {[0, 1, 2].map((i) => {
        const sx = px(-0.8 + i * 0.55);
        const sy = pz(-0.9 + i * 0.12);
        const ex = px(0.45 + i * 0.52);
        const ey = pz(0.25);
        return (
          <line
            key={`sun-ray-${i}`}
            x1={sx}
            y1={sy}
            x2={ex}
            y2={ey}
            stroke="var(--cad-sun)"
            strokeWidth={2.2}
            markerEnd="url(#arrow-sun)"
          />
        );
      })}
      <text x={px(-0.65)} y={pz(-1.1)} textAnchor="start" fontSize={10.5} fontWeight={700} fill="var(--cad-sun)">
        NẮNG CHIỀU TÂY–NAM
      </text>
      {floor === 'T2' && (
        <text x={px(0.95)} y={pz(0.45)} textAnchor="middle" fontSize={9.5} fontWeight={700} fill="#92623a">
          LAM CHẮN NẮNG
        </text>
      )}
    </g>
  );
}

function renderGridAndDimensions(): React.ReactElement {
  // Grid lines 1..6 along Z
  const zGridLines = [
    { label: '1', z: 0.0 },
    { label: '2', z: 5.1 },
    { label: '3', z: 8.1 },
    { label: '4', z: 11.5 },
    { label: '5', z: 14.5 },
    { label: '6', z: 16.0 },
  ];

  // Grid lines A, B along X
  const xGridLines = [
    { label: 'A', x: 0.1 },
    { label: 'B', x: 4.4 },
  ];

  return (
    <g className="cad-grid-dims">
      {/* Horizontal grid axes 1..6 */}
      {zGridLines.map((g) => (
        <g key={`grid-z-${g.label}`}>
          <line
            x1={px(-1.25)}
            y1={pz(g.z)}
            x2={px(4.8)}
            y2={pz(g.z)}
            stroke="var(--cad-grid)"
            strokeWidth={0.9}
            strokeDasharray="12 5 2 5"
          />
          {/* Left grid bubble */}
          <circle cx={px(-1.42)} cy={pz(g.z)} r={16} fill="var(--cad-paper)" stroke="var(--cad-dim)" strokeWidth={1.3} />
          <text x={px(-1.42)} y={pz(g.z) + 4} textAnchor="middle" fontSize={12} fontWeight={700} fill="var(--cad-ink)">
            {g.label}
          </text>
        </g>
      ))}

      {/* Vertical grid axes A, B */}
      {xGridLines.map((g) => (
        <g key={`grid-x-${g.label}`}>
          <line
            x1={px(g.x)}
            y1={pz(16.95)}
            x2={px(g.x)}
            y2={pz(-0.5)}
            stroke="var(--cad-grid)"
            strokeWidth={0.9}
            strokeDasharray="12 5 2 5"
          />
          {/* Top grid bubble */}
          <circle cx={px(g.x)} cy={pz(17.12)} r={16} fill="var(--cad-paper)" stroke="var(--cad-dim)" strokeWidth={1.3} />
          <text x={px(g.x)} y={pz(17.12) + 4} textAnchor="middle" fontSize={12} fontWeight={700} fill="var(--cad-ink)">
            {g.label}
          </text>
        </g>
      ))}

      {/* Top width dimension chain: 4,50 m */}
      <g>
        <line x1={px(0)} y1={pz(16.6)} x2={px(4.5)} y2={pz(16.6)} stroke="var(--cad-dim)" strokeWidth={1.2} />
        <line x1={px(0)} y1={pz(16.1)} x2={px(0)} y2={pz(16.75)} stroke="var(--cad-dim)" strokeWidth={0.9} />
        <line x1={px(4.5)} y1={pz(16.1)} x2={px(4.5)} y2={pz(16.75)} stroke="var(--cad-dim)" strokeWidth={0.9} />
        {/* Architectural slash ticks */}
        <line x1={px(0) - 5} y1={pz(16.6) + 5} x2={px(0) + 5} y2={pz(16.6) - 5} stroke="var(--cad-dim)" strokeWidth={1.8} />
        <line x1={px(4.5) - 5} y1={pz(16.6) + 5} x2={px(4.5) + 5} y2={pz(16.6) - 5} stroke="var(--cad-dim)" strokeWidth={1.8} />
        <text x={px(2.25)} y={pz(16.72)} textAnchor="middle" fontSize={12} fontWeight={700} fill="var(--cad-ink)">
          4,50 m (0,20 + 4,10 + 0,20)
        </text>
      </g>

      {/* Left bay depth chain: 5,10 + 3,00 + 3,40 + 3,00 + 1,50 */}
      <g>
        <line x1={px(-0.6)} y1={pz(0)} x2={px(-0.6)} y2={pz(16.0)} stroke="var(--cad-dim)" strokeWidth={1.2} />
        {BAYS.map((bay) => {
          const midZ = (bay.zStart + bay.zEnd) / 2;
          return (
            <g key={`dim-bay-${bay.id}`}>
              <line x1={px(-0.6) - 5} y1={pz(bay.zStart) + 5} x2={px(-0.6) + 5} y2={pz(bay.zStart) - 5} stroke="var(--cad-dim)" strokeWidth={1.8} />
              <text
                x={px(-0.74)}
                y={pz(midZ)}
                textAnchor="middle"
                fontSize={11.5}
                fontWeight={700}
                fill="var(--cad-ink)"
                transform={`rotate(-90 ${px(-0.74)} ${pz(midZ)})`}
              >
                {formatM(bay.depth)}
              </text>
            </g>
          );
        })}
        <line x1={px(-0.6) - 5} y1={pz(16.0) + 5} x2={px(-0.6) + 5} y2={pz(16.0) - 5} stroke="var(--cad-dim)" strokeWidth={1.8} />

        {/* Total depth 16,00 m */}
        <line x1={px(-1.02)} y1={pz(0)} x2={px(-1.02)} y2={pz(16.0)} stroke="var(--cad-dim)" strokeWidth={1.2} />
        <line x1={px(-1.02) - 5} y1={pz(0) + 5} x2={px(-1.02) + 5} y2={pz(0) - 5} stroke="var(--cad-dim)" strokeWidth={1.8} />
        <line x1={px(-1.02) - 5} y1={pz(16.0) + 5} x2={px(-1.02) + 5} y2={pz(16.0) - 5} stroke="var(--cad-dim)" strokeWidth={1.8} />
        <text
          x={px(-1.14)}
          y={pz(8.0)}
          textAnchor="middle"
          fontSize={12.5}
          fontWeight={700}
          fill="var(--cad-ink)"
          transform={`rotate(-90 ${px(-1.14)} ${pz(8.0)})`}
        >
          TỔNG CHIỀU DÀI LÔ ĐẤT: 16,00 m
        </text>
      </g>

      {/* Front street & direction callouts */}
      <text x={px(2.25)} y={pz(-0.4)} textAnchor="middle" fontSize={12} fontWeight={700} fill="var(--cad-accent)">
        ▲ MẶT TIỀN HƯỚNG NAM — ĐƯỜNG / VỈA HÈ (-0,20 m)
      </text>
    </g>
  );
}

function renderSidebarSheet(mode: PlanFloorMode, floor: FloorId): React.ReactElement {
  const info = PLAN_TITLES[mode];
  const baseX = 520;

  return (
    <g className="cad-sidebar">
      {/* Compass North arrow */}
      <g transform={`translate(${baseX + 490}, 20)`}>
        <circle cx={0} cy={0} r={34} fill="var(--cad-panel)" stroke="var(--cad-dim)" strokeWidth={1.4} />
        <polygon points="0,-26 9,8 0,1 -9,8" fill="var(--cad-accent)" />
        <polygon points="0,24 7,6 0,1 -7,6" fill="var(--cad-ink-muted)" opacity={0.4} />
        <text x={0} y={-38} textAnchor="middle" fontSize={12} fontWeight={800} fill="var(--cad-ink)">
          BẮC (N)
        </text>
        <text x={0} y={50} textAnchor="middle" fontSize={10} fontWeight={600} fill="var(--cad-ink-muted)">
          NAM (Mặt tiền)
        </text>
      </g>

      {/* Sheet Header Box */}
      <rect x={baseX} y={-40} width={415} height={115} rx={8} fill="var(--cad-panel)" stroke="var(--cad-border)" strokeWidth={1.4} />
      <text x={baseX + 16} y={-12} fontSize={11} fontWeight={700} fill="var(--cad-accent)">
        {info.code} · NHÀ PHỐ XANH 4,5 × 16 M · PHỦ LÝ
      </text>
      <text x={baseX + 16} y={14} fontSize={15} fontWeight={800} fill="var(--cad-ink)">
        {info.title}
      </text>
      <text x={baseX + 16} y={38} fontSize={10.5} fill="var(--cad-ink-muted)">
        Khổ đất: 4,50 × 16,00 m (72 m²) · Phần xây: 4,50 × 14,50 m
      </text>
      <text x={baseX + 16} y={58} fontSize={10.5} fill="var(--cad-ink-muted)">
        Trục khoang: 5,10 + 3,00 + 3,40 + 3,00 + 1,50 = 16,00 m
      </text>

      {/* 5-Bay Breakdown matching Z coordinates */}
      <text x={baseX} y={115} fontSize={12.5} fontWeight={800} fill="var(--cad-ink)">
        PHÂN CHIA 5 KHOANG THEO CHIỀU SÂU
      </text>
      {BAYS.map((bay) => {
        const yTop = pz(bay.zEnd);
        const h = px(bay.depth);
        const summary =
          floor === 'T1' ? bay.summaryT1 : floor === 'T2' ? bay.summaryT2 : bay.summaryT3;
        return (
          <g key={`bay-card-${bay.id}`}>
            {/* Dashed alignment leader to lot */}
            <line
              x1={px(4.5)}
              y1={yTop}
              x2={baseX}
              y2={yTop}
              stroke="var(--cad-grid)"
              strokeWidth={1}
              strokeDasharray="4 4"
            />
            <rect
              x={baseX}
              y={Math.max(130, yTop + 6)}
              width={530}
              height={Math.max(120, h - 12)}
              rx={6}
              fill="var(--cad-panel)"
              stroke="var(--cad-border)"
              strokeWidth={1.1}
            />
            <text
              x={baseX + 14}
              y={Math.max(154, yTop + 30)}
              fontSize={12}
              fontWeight={800}
              fill="var(--cad-accent)"
            >
              {bay.name} ({formatM(bay.depth)} m)
            </text>
            <foreignObject
              x={baseX + 14}
              y={Math.max(162, yTop + 38)}
              width={502}
              height={Math.max(70, h - 54)}
            >
              <div
                style={{
                  fontSize: '12.5px',
                  lineHeight: 1.4,
                  color: 'var(--cad-ink-muted)',
                  fontFamily: 'system-ui, -apple-system, sans-serif',
                }}
              >
                {summary}
              </div>
            </foreignObject>
          </g>
        );
      })}

      {/* Architectural Legend at bottom of sidebar */}
      <rect x={baseX} y={1620} width={530} height={110} rx={6} fill="var(--cad-panel)" stroke="var(--cad-border)" strokeWidth={1.2} />
      <text x={baseX + 14} y={1644} fontSize={11.5} fontWeight={800} fill="var(--cad-ink)">
        KÝ HIỆU BẢN VẼ KIẾN TRÚC
      </text>
      {/* Legend Swatches */}
      <rect x={baseX + 14} y={1658} width={28} height={10} fill="var(--cad-wall-ext)" />
      <text x={baseX + 50} y={1667} fontSize={10.5} fill="var(--cad-ink-muted)">Tường bao 0,20 m</text>

      <rect x={baseX + 185} y={1658} width={28} height={6} fill="var(--cad-wall-int)" />
      <text x={baseX + 221} y={1667} fontSize={10.5} fill="var(--cad-ink-muted)">Vách ngăn 0,11 m</text>

      <rect x={baseX + 360} y={1656} width={24} height={14} fill="var(--cad-outdoor)" stroke="var(--cad-plant-stroke)" strokeWidth={1} />
      <text x={baseX + 392} y={1667} fontSize={10.5} fill="var(--cad-ink-muted)">Sân / Cây xanh</text>

      <rect x={baseX + 14} y={1686} width={28} height={14} fill="var(--cad-wet)" stroke="var(--cad-glass-stroke)" strokeWidth={1} />
      <text x={baseX + 50} y={1697} fontSize={10.5} fill="var(--cad-ink-muted)">Khu ướt (WC / Lavabo)</text>

      <rect x={baseX + 185} y={1686} width={28} height={14} fill="none" stroke="var(--cad-sky-stroke)" strokeWidth={1.5} strokeDasharray="4 3" />
      <text x={baseX + 221} y={1697} fontSize={10.5} fill="var(--cad-ink-muted)">Giếng trời 1,40×2,00 m</text>

      <line x1={baseX + 360} y1={1693} x2={baseX + 388} y2={1693} stroke="var(--cad-wind)" strokeWidth={2.2} strokeDasharray="5 3" />
      <text x={baseX + 394} y={1697} fontSize={10.5} fill="var(--cad-ink-muted)">Thông gió đối lưu</text>
    </g>
  );
}

export function Plan2DCanvas({
  mode,
  showFurniture,
  showWindSun,
  theme,
}: Plan2DCanvasProps): React.ReactElement {
  const floor = FLOOR_BY_MODE[mode];
  const rooms = ROOMS_BY_FLOOR[floor];
  const walls = WALL_SEGMENTS.filter((w) => w.floor === floor);
  const furniture = showFurniture
    ? FURNITURE_ITEMS.filter((f) => f.floor === floor)
    : [];
  const labels = ROOM_LABELS[floor];

  return (
    <svg
      className={`cad-svg cad-theme-${theme}`}
      viewBox="-165 -140 1245 1900"
      preserveAspectRatio="xMidYMid meet"
      style={{ width: '100%', height: '100%', maxWidth: '100%', maxHeight: '100%', display: 'block' }}
      role="img"
      aria-label={PLAN_TITLES[mode].title}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <pattern id="hatch-outdoor" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="16" stroke="var(--cad-plant-stroke)" strokeWidth="1" opacity="0.35" />
        </pattern>
        <pattern id="grid-wet" width="14" height="14" patternUnits="userSpaceOnUse">
          <path d="M 14 0 L 0 0 0 14" fill="none" stroke="var(--cad-glass-stroke)" strokeWidth="0.7" opacity="0.35" />
        </pattern>
        <marker id="arrow-up" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="var(--cad-accent)" />
        </marker>
        <marker id="arrow-wind" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="var(--cad-wind)" />
        </marker>
        <marker id="arrow-sun" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="var(--cad-sun)" />
        </marker>
      </defs>

      {/* Lot background */}
      <rect x={0} y={0} width={px(LOT_W)} height={px(LOT_D)} fill="var(--cad-paper)" />

      {/* Room fills */}
      {renderRoomZones(rooms, floor)}

      {/* Staircase */}
      {renderStairPlan(floor)}

      {/* Furniture layer */}
      {showFurniture && <g className="cad-furniture">{furniture.map(renderFurnitureSymbol)}</g>}

      {/* Structural & partition walls */}
      <g className="cad-walls">
        {walls.map((wall) => {
          const r = rectFromSpec(wall.x, wall.z, wall.w, wall.d);
          const isExt = wall.kind === 'exterior';
          return (
            <rect
              key={wall.id}
              x={r.x}
              y={r.y}
              width={r.width}
              height={r.height}
              fill={isExt ? 'var(--cad-wall-ext)' : 'var(--cad-wall-int)'}
              stroke="var(--cad-ink)"
              strokeWidth={isExt ? 1.2 : 0.8}
            />
          );
        })}
      </g>

      {/* Doors, sliding glass doors, windows & balcony details */}
      {renderOpeningsAndDoors(floor)}

      {/* Skylight void / curb */}
      {renderSkylightOverlay(floor)}

      {/* Grid axes & outer dimension chains */}
      {renderGridAndDimensions()}

      {/* Wind & Sun passive bioclimatic overlay */}
      {showWindSun && renderWindSunOverlay(floor)}

      {/* Clean non-colliding room labels & net area */}
      <g className="cad-labels">
        {labels.map((lbl, idx) => {
          const lx = px(lbl.x);
          const ly = pz(lbl.z);
          const pillW = lbl.compact ? 94 : 120;
          const pillH = 30;
          return (
            <g
              key={`lbl-${floor}-${idx}`}
              transform={lbl.rotate ? `rotate(${lbl.rotate} ${lx} ${ly})` : undefined}
            >
              <rect
                x={lx - pillW / 2}
                y={ly - pillH / 2}
                width={pillW}
                height={pillH}
                rx={5}
                fill="var(--cad-label-bg)"
                stroke="var(--cad-border)"
                strokeWidth={0.8}
                opacity={0.92}
              />
              <text
                x={lx}
                y={ly - 2}
                textAnchor="middle"
                fontSize={lbl.compact ? 9.5 : 10.5}
                fontWeight={700}
                fill="var(--cad-ink)"
              >
                {lbl.title}
              </text>
              <text
                x={lx}
                y={ly + 10}
                textAnchor="middle"
                fontSize={9.5}
                fontWeight={600}
                fill="var(--cad-accent)"
              >
                {formatArea(lbl.area)}
              </text>
            </g>
          );
        })}
      </g>

      {/* Architectural Sheet Key & Bay Summary */}
      {renderSidebarSheet(mode, floor)}
    </svg>
  );
}
