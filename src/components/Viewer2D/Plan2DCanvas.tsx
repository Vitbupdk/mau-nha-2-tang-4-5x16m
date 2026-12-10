import React from 'react';
import {
  BAYS,
  DOOR_OPENINGS,
  FURNITURE_ITEMS,
  HOUSE_SPEC,
  ROOMS_BY_FLOOR,
  SKYLIGHT,
  SLAB_CUTOUTS,
  STAIRS,
  WALL_SEGMENTS,
  WINDOW_OPENINGS,
  type DoorOpeningSpec,
  type FloorId,
  type FurnitureItemSpec,
  type RoomZoneSpec,
  type SlabCutoutSpec,
  type WallSegmentSpec,
  type WindowOpeningSpec,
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
    subtitle: 'Hiên xe – Khách độc lập – Thang hở cổ 19 bậc & Vườn giếng trời – Ăn & Bếp 5,70 m – Vườn sau thông trời',
    code: 'KT-01',
  },
  'plan-t2': {
    title: 'MẶT BẰNG TẦNG 2 (CỐT +3,50)',
    subtitle: 'Ban công vòm – Ngủ chính & WC riêng – Chiếu tới thực 0,90 m & WC chung – PN2 & Hành lang bông gió – PN3 & Ô thông trời',
    code: 'KT-02',
  },
  'plan-t3': {
    title: 'MẶT BẰNG TẦNG 3 / TUM (CỐT +6,80)',
    subtitle: 'Sân thượng xanh – Chiếu tới thực & Giếng trời 4,84 m² – Phòng thờ – Giặt phơi & Bồn 1.000L (+9,80) – Giếng thoáng',
    code: 'KT-03',
  },
};

interface LabelPlacement {
  roomId: string;
  x: number;
  z: number;
  title: string;
  rotate?: number;
  compact?: boolean;
}

const ROOM_LABELS: Record<FloorId, readonly LabelPlacement[]> = {
  T1: [
    { roomId: 't1-porch', x: 2.85, z: 0.72, title: 'Hiên xanh & Xe máy', compact: true },
    { roomId: 't1-living', x: 2.95, z: 3.25, title: 'Phòng khách độc lập' },
    { roomId: 't1-stair-core', x: 1.12, z: 8.38, title: 'Thang hở 19 bậc', compact: true },
    { roomId: 't1-atrium-passage', x: 3.55, z: 6.9, title: 'Vườn trời & Lối đi' },
    { roomId: 't1-dining', x: 3.35, z: 10.2, title: 'Phòng ăn mở', rotate: -90, compact: true },
    { roomId: 't1-kitchen', x: 1.12, z: 13.0, title: 'Bếp mở chữ L' },
    { roomId: 't1-rear-courtyard', x: 1.35, z: 14.92, title: 'Vườn sau thông trời', compact: true },
    { roomId: 't1-wc', x: 3.32, z: 15.22, title: 'WC trệt', compact: true },
  ],
  T2: [
    { roomId: 't2-balcony', x: 2.3, z: 0.68, title: 'Ban công vòm xanh', compact: true },
    { roomId: 't2-master-bedroom', x: 3.25, z: 2.15, title: 'Phòng ngủ chính' },
    { roomId: 't2-master-wc', x: 3.36, z: 3.45, title: 'WC riêng', compact: true },
    { roomId: 't2-stair-well', x: 1.12, z: 6.95, title: 'Thang hở 19 bậc', compact: true },
    { roomId: 't2-landing', x: 2.55, z: 6.65, title: 'Sảnh T2', rotate: -90, compact: true },
    { roomId: 't2-wc-common', x: 3.72, z: 6.1, title: 'WC chung', compact: true },
    { roomId: 't2-lavabo-alcove', x: 3.42, z: 7.28, title: 'Lavabo', compact: true },
    { roomId: 't2-bedroom-2', x: 1.32, z: 10.1, title: 'Phòng ngủ 2', compact: true },
    { roomId: 't2-east-corridor', x: 3.8, z: 10.2, title: 'Hành lang Đông', rotate: -90, compact: true },
    { roomId: 't2-bedroom-3', x: 2.45, z: 13.15, title: 'Phòng ngủ 3' },
    { roomId: 't2-rear-loggia', x: 3.3, z: 14.95, title: 'Lô gia xanh', compact: true },
  ],
  T3: [
    { roomId: 't3-front-terrace', x: 2.05, z: 3.7, title: 'Sân thượng xanh trước' },
    { roomId: 't3-stair-enclosure', x: 1.12, z: 6.95, title: 'Lồng thang Tum', compact: true },
    { roomId: 't3-hall', x: 3.45, z: 6.9, title: 'Sảnh Tum' },
    { roomId: 't3-worship', x: 1.7, z: 9.85, title: 'Phòng thờ' },
    { roomId: 't3-east-corridor', x: 3.8, z: 10.2, title: 'Hành lang Đông', rotate: -90, compact: true },
    { roomId: 't3-laundry', x: 1.55, z: 13.65, title: 'Sân giặt phơi' },
    { roomId: 't3-rear-shaft', x: 2.25, z: 15.25, title: 'Giếng thoáng đứng hở', compact: true },
  ],
};

function getWallClearStrokeWidth(wall: WallSegmentSpec | undefined, axis: 'x' | 'z'): number {
  if (!wall) return 14;
  const thickM = axis === 'x' ? wall.d : wall.w;
  return Math.max(12, Math.round(thickM * SCALE) + 4);
}

function renderDoorFromSpec(
  door: DoorOpeningSpec,
  wallMap: ReadonlyMap<string, WallSegmentSpec>,
): React.ReactElement {
  const wall = wallMap.get(door.wallId);
  const gapStrokeWidth = getWallClearStrokeWidth(wall, door.axis);

  if (door.kind === 'swing') {
    const hx = px(door.hingeX ?? door.x);
    const hy = pz(door.hingeZ ?? door.z);
    const r = px(door.widthM);
    const closedDeg = door.closedDirDeg ?? 0;
    const openDeg = door.openDirDeg ?? 90;

    // Convert (X, Z) angle to SVG (X, -Z) angle: svgAngle = -angleDeg
    const closedRad = (-closedDeg * Math.PI) / 180;
    const openRad = (-openDeg * Math.PI) / 180;

    const endClosedX = hx + r * Math.cos(closedRad);
    const endClosedY = hy + r * Math.sin(closedRad);
    const endOpenX = hx + r * Math.cos(openRad);
    const endOpenY = hy + r * Math.sin(openRad);

    let delta = openRad - closedRad;
    while (delta > Math.PI) delta -= 2 * Math.PI;
    while (delta < -Math.PI) delta += 2 * Math.PI;
    const sweepFlag = delta > 0 ? 1 : 0;

    // Also clear along wall centerline in case hinge sits on inner/outer face of 0.11m wall
    const x1 = door.axis === 'x' ? px(door.x) : px(door.x);
    const y1 = door.axis === 'x' ? pz(door.z) : pz(door.z);
    const x2 = door.axis === 'x' ? px(door.x + door.widthM) : px(door.x);
    const y2 = door.axis === 'x' ? pz(door.z) : pz(door.z + door.widthM);

    return (
      <g key={door.id} className="cad-door">
        <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="var(--cad-paper)" strokeWidth={gapStrokeWidth} />
        <line
          x1={hx}
          y1={hy}
          x2={endClosedX}
          y2={endClosedY}
          stroke="var(--cad-paper)"
          strokeWidth={gapStrokeWidth}
        />
        <line
          x1={hx}
          y1={hy}
          x2={endOpenX}
          y2={endOpenY}
          stroke="var(--cad-door)"
          strokeWidth={2.5}
          strokeLinecap="round"
        />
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

  // Sliding door
  const p1x = px(door.x);
  const p1y = pz(door.z);
  const p2x = door.axis === 'x' ? px(door.x + door.widthM) : px(door.x);
  const p2y = door.axis === 'x' ? pz(door.z) : pz(door.z + door.widthM);
  const panels = door.panels ?? 2;
  const dx = (p2x - p1x) / panels;
  const dy = (p2y - p1y) / panels;
  const isHoriz = door.axis === 'x';

  return (
    <g key={door.id} className="cad-sliding-door">
      <line x1={p1x} y1={p1y} x2={p2x} y2={p2y} stroke="var(--cad-paper)" strokeWidth={gapStrokeWidth} />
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
      {Array.from({ length: panels }).map((_, idx) => {
        const offset = idx % 2 === 0 ? -2.2 : 2.2;
        const sx = p1x + dx * idx;
        const ex = p1x + dx * (idx + 1) + (idx < panels - 1 ? 6 : 0);
        const sy = p1y + dy * idx + (isHoriz ? offset : 0);
        const ey = p1y + dy * (idx + 1) + (isHoriz ? offset : 0);
        return (
          <line
            key={`${door.id}-p${idx}`}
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

function renderWindowFromSpec(
  win: WindowOpeningSpec,
  wallMap: ReadonlyMap<string, WallSegmentSpec>,
): React.ReactElement {
  const wall = wallMap.get(win.wallId);
  const wallThickPx = wall ? Math.round((win.axis === 'x' ? wall.d : wall.w) * SCALE) : 11;
  const p1x = px(win.x);
  const p1y = pz(win.z);
  const p2x = win.axis === 'x' ? px(win.x + win.widthM) : px(win.x);
  const p2y = win.axis === 'x' ? pz(win.z) : pz(win.z + win.widthM);
  const isHoriz = win.axis === 'x';

  if (win.kind === 'breezeblock') {
    return (
      <g key={win.id} className="cad-window-breezeblock">
        <line
          x1={p1x}
          y1={p1y}
          x2={p2x}
          y2={p2y}
          stroke="var(--cad-paper)"
          strokeWidth={wallThickPx - 2}
          strokeDasharray="6 6"
        />
        <line
          x1={p1x}
          y1={p1y}
          x2={p2x}
          y2={p2y}
          stroke="var(--cad-wind)"
          strokeWidth={1.6}
          strokeDasharray="4 4"
        />
      </g>
    );
  }

  return (
    <g key={win.id} className="cad-window">
      <line
        x1={p1x}
        y1={p1y}
        x2={p2x}
        y2={p2y}
        stroke="var(--cad-paper)"
        strokeWidth={wallThickPx + 2}
      />
      <line
        x1={p1x - (isHoriz ? 0 : wallThickPx / 2)}
        y1={p1y - (isHoriz ? wallThickPx / 2 : 0)}
        x2={p2x - (isHoriz ? 0 : wallThickPx / 2)}
        y2={p2y - (isHoriz ? wallThickPx / 2 : 0)}
        stroke="var(--cad-glass-stroke)"
        strokeWidth={1.3}
      />
      <line
        x1={p1x + (isHoriz ? 0 : wallThickPx / 2)}
        y1={p1y + (isHoriz ? wallThickPx / 2 : 0)}
        x2={p2x + (isHoriz ? 0 : wallThickPx / 2)}
        y2={p2y + (isHoriz ? wallThickPx / 2 : 0)}
        stroke="var(--cad-glass-stroke)"
        strokeWidth={1.3}
      />
      <line
        x1={p1x}
        y1={p1y}
        x2={p2x}
        y2={p2y}
        stroke={win.kind === 'louver' ? 'var(--cad-wind)' : 'var(--cad-glass)'}
        strokeWidth={2.5}
        strokeDasharray={win.kind === 'louver' ? '5 3' : undefined}
      />
    </g>
  );
}

function renderSlabCutout(cutout: SlabCutoutSpec): React.ReactElement {
  const r = rectFromSpec(cutout.x, cutout.z, cutout.w, cutout.d);
  const cx = r.x + r.width / 2;
  const cy = r.y + r.height / 2;

  return (
    <g key={cutout.id} className="cad-cutout">
      <rect
        x={r.x}
        y={r.y}
        width={r.width}
        height={r.height}
        fill={cutout.openToSky ? 'var(--cad-sky-glass)' : 'none'}
        opacity={cutout.openToSky ? 0.35 : 1}
        stroke={cutout.openToSky ? 'var(--cad-sky-stroke)' : 'var(--cad-ink-muted)'}
        strokeWidth={1.4}
        strokeDasharray="6 4"
      />
      <line
        x1={r.x}
        y1={r.y}
        x2={r.x + r.width}
        y2={r.y + r.height}
        stroke={cutout.openToSky ? 'var(--cad-sky-stroke)' : 'var(--cad-ink-muted)'}
        strokeWidth={1}
        strokeDasharray="5 4"
        opacity={0.75}
      />
      <line
        x1={r.x + r.width}
        y1={r.y}
        x2={r.x}
        y2={r.y + r.height}
        stroke={cutout.openToSky ? 'var(--cad-sky-stroke)' : 'var(--cad-ink-muted)'}
        strokeWidth={1}
        strokeDasharray="5 4"
        opacity={0.75}
      />
      {cutout.floor === 'T2' && cutout.openToSky && (
        <g>
          <rect x={cx - 56} y={cy - 14} width={112} height={28} rx={4} fill="var(--cad-paper)" opacity={0.9} />
          <text x={cx} y={cy - 1} textAnchor="middle" fontSize={9.5} fontWeight={800} fill="var(--cad-sky-stroke)">
            Ô THÔNG TRỜI
          </text>
          <text x={cx} y={cy + 10} textAnchor="middle" fontSize={9} fill="var(--cad-ink-muted)">
            {formatM(cutout.w)} × {formatM(cutout.d)} m
          </text>
        </g>
      )}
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
          <rect x={r.x + 4} y={cy - 6} width={34} height={12} rx={5} fill="var(--cad-furn-stroke)" opacity={0.7} />
          <rect x={r.x + r.width - 38} y={cy - 6} width={34} height={12} rx={5} fill="var(--cad-furn-stroke)" opacity={0.7} />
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
          {r.height > r.width ? (
            <line x1={r.x + 18} y1={r.y + 4} x2={r.x + 18} y2={r.y + r.height - 4} stroke="var(--cad-furn-stroke)" strokeWidth={1.1} />
          ) : (
            <line x1={r.x + 4} y1={r.y + r.height - 18} x2={r.x + r.width - 4} y2={r.y + r.height - 18} stroke="var(--cad-furn-stroke)" strokeWidth={1.1} />
          )}
        </g>
      );
    }
    case 'bed': {
      const isHorizontalHeadWest = r.width > r.height && item.x <= 0.3;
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
          {isHorizontalHeadWest ? (
            <>
              <rect x={r.x + 10} y={r.y + 12} width={30} height={r.height / 2 - 18} rx={5} fill="var(--cad-paper)" stroke="var(--cad-furn-stroke)" strokeWidth={1.1} />
              <rect x={r.x + 10} y={r.y + r.height / 2 + 6} width={30} height={r.height / 2 - 18} rx={5} fill="var(--cad-paper)" stroke="var(--cad-furn-stroke)" strokeWidth={1.1} />
              <line x1={r.x + 62} y1={r.y} x2={r.x + 62} y2={r.y + r.height} stroke="var(--cad-furn-stroke)" strokeWidth={1} strokeDasharray="4 3" />
            </>
          ) : r.width >= 135 ? (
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
          {r.height > r.width ? (
            <>
              <rect x={r.x + 10} y={r.y + 40} width={r.width - 20} height={48} rx={4} fill="none" stroke="var(--cad-furn-stroke)" strokeWidth={1.2} />
              <circle cx={cx} cy={r.y + 64} r={4} fill="var(--cad-furn-stroke)" />
              <rect x={r.x + 10} y={r.y + 125} width={r.width - 20} height={54} rx={4} fill="none" stroke="var(--cad-furn-stroke)" strokeWidth={1.2} />
              <circle cx={cx} cy={r.y + 140} r={8} fill="none" stroke="var(--cad-furn-stroke)" strokeWidth={1.1} />
              <circle cx={cx} cy={r.y + 164} r={8} fill="none" stroke="var(--cad-furn-stroke)" strokeWidth={1.1} />
            </>
          ) : null}
        </g>
      );
    }
    case 'desk': {
      const chairOnRight = item.x <= 0.3;
      const chairCx = chairOnRight ? r.x + r.width + 22 : r.x - 22;
      const dualChair = r.height >= 170;
      return (
        <g key={item.id}>
          <rect
            x={r.x}
            y={r.y}
            width={r.width}
            height={r.height}
            rx={2}
            fill="var(--cad-furn-fill)"
            stroke="var(--cad-furn-stroke)"
            strokeWidth={1.4}
          />
          {dualChair ? (
            <>
              <circle cx={chairCx} cy={r.y + r.height * 0.28} r={14} fill="var(--cad-furn-fill)" stroke="var(--cad-furn-stroke)" strokeWidth={1.2} />
              <circle cx={chairCx} cy={r.y + r.height * 0.72} r={14} fill="var(--cad-furn-fill)" stroke="var(--cad-furn-stroke)" strokeWidth={1.2} />
            </>
          ) : (
            <circle cx={chairCx} cy={cy} r={14} fill="var(--cad-furn-fill)" stroke="var(--cad-furn-stroke)" strokeWidth={1.2} />
          )}
        </g>
      );
    }
    case 'island':
    case 'table':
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
            <circle cx={cx} cy={cy} r={10} fill="none" stroke="var(--cad-furn-stroke)" strokeWidth={1} opacity={0.6} />
          )}
        </g>
      );
    }
    case 'chair': {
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
      const isElevated = item.y >= 9.8;
      return (
        <g key={item.id}>
          <rect x={r.x} y={r.y} width={r.width} height={r.height} rx={4} fill="none" stroke="var(--cad-furn-stroke)" strokeWidth={1.2} strokeDasharray="4 3" />
          <circle
            cx={cx}
            cy={cy}
            r={rad}
            fill="var(--cad-furn-fill)"
            stroke="var(--cad-furn-stroke)"
            strokeWidth={1.6}
            strokeDasharray={isElevated ? '5 3' : undefined}
          />
          <text x={cx} y={cy - 1} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="var(--cad-ink)">
            1000L
          </text>
          {isElevated && (
            <text x={cx} y={cy + 11} textAnchor="middle" fontSize={8.5} fontWeight={700} fill="var(--cad-accent)">
              +9,80m
            </text>
          )}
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
  const wEast = px(stair.eastFlightWidthM);

  const midStart = stair.midLandingZStart; // 5.00
  const midEnd = stair.midLandingZEnd; // 5.90
  const flightStart = stair.flightZStart; // 5.90
  const flightEnd = stair.flightZEnd; // 7.90
  const topStart = stair.topLandingZStart; // 7.90
  const topEnd = stair.topLandingZEnd; // 8.80
  const treadCount = stair.treadsPerFlight; // 8
  const treadDepth = stair.treadDepthM; // 0.25
  const treadsLen = flightEnd - flightStart; // 2.00
  const midLen = midEnd - midStart; // 0.90

  const treads = Array.from({ length: treadCount + 1 }, (_, i) => flightStart + i * treadDepth);
  const midZ = (midStart + midEnd) / 2;

  return (
    <g className="cad-stair">
      {/* Real concrete Top Landing (Sảnh chiếu tới Z=7.90..8.80) on T2 & T3 */}
      {floor !== 'T1' && (
        <g className="cad-top-landing">
          <rect
            x={xWest}
            y={pz(topEnd - 0.11)}
            width={px(floor === 'T2' ? 2.84 : 4.1)}
            height={px(topEnd - 0.11 - topStart)}
            fill="var(--cad-stair-fill)"
            stroke="var(--cad-ink-muted)"
            strokeWidth={1.1}
            strokeDasharray="4 3"
          />
          <text
            x={xWest + px(0.92)}
            y={pz(8.3)}
            textAnchor="middle"
            fontSize={9.5}
            fontWeight={700}
            fill="var(--cad-accent)"
          >
            Sảnh chiếu tới
          </text>
        </g>
      )}

      {/* South Mid-Landing (Z=5.00..5.90): West half (9h) + 1 straight center step + East half (10h) */}
      <rect
        x={xWest}
        y={pz(midEnd)}
        width={wFlight}
        height={px(midLen)}
        fill="var(--cad-stair-fill)"
        stroke="var(--cad-ink)"
        strokeWidth={1.3}
      />
      <rect
        x={xEast}
        y={pz(midEnd)}
        width={wEast}
        height={px(midLen)}
        fill="var(--cad-stair-fill)"
        stroke="var(--cad-ink)"
        strokeWidth={1.3}
      />
      {/* 1 straight center step between West (9h) & East (10h) mid-landing (0 winders!) */}
      <rect
        x={xWest + wFlight}
        y={pz(midEnd)}
        width={gap}
        height={px(midLen)}
        fill="var(--cad-stair-fill)"
        stroke="var(--cad-ink)"
        strokeWidth={1.2}
      />

      {/* West Flight (X=0.20..1.10): rises North (7.90) -> South (5.90) */}
      <rect
        x={xWest}
        y={pz(flightEnd)}
        width={wFlight}
        height={px(treadsLen)}
        fill={stair.openRiser ? 'transparent' : 'var(--cad-stair-fill)'}
        stroke="var(--cad-ink)"
        strokeWidth={1.5}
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

      {/* East Flight (X=1.15..2.05): rises South (5.90) -> North (7.90) onto concrete top landing */}
      <rect
        x={xEast}
        y={pz(flightEnd)}
        width={wEast}
        height={px(treadsLen)}
        fill={stair.openRiser ? 'transparent' : 'var(--cad-stair-fill)'}
        stroke="var(--cad-ink)"
        strokeWidth={1.5}
      />
      {treads.map((zt, idx) => (
        <line
          key={`e-tread-${idx}`}
          x1={xEast}
          y1={pz(zt)}
          x2={xEast + wEast}
          y2={pz(zt)}
          stroke="var(--cad-ink-muted)"
          strokeWidth={1.1}
          strokeDasharray={floor === 'T1' && idx >= 4 ? '4 3' : undefined}
        />
      ))}

      {/* Center glass railing 10mm along flight span Z=5.90..7.90 (leaving mid-landing step Z=5.00..5.90 unobstructed) */}
      <rect
        x={xWest + wFlight + 1}
        y={pz(flightEnd)}
        width={gap - 2}
        height={px(treadsLen)}
        fill="var(--cad-glass)"
        opacity={0.75}
      />

      {/* Glass guardrail along T2 central landing edge (X=2.05) ONLY spans Z=5.00..7.90 (NEVER blocks Z=7.90..8.80) */}
      {floor === 'T2' && (
        <line
          x1={px(2.05)}
          y1={pz(midStart)}
          x2={px(2.05)}
          y2={pz(flightEnd)}
          stroke="var(--cad-glass-stroke)"
          strokeWidth={3}
        />
      )}

      {/* T3 stairwell & skylight guardrails ONLY along cutout edges (NEVER blocks Z=7.90..8.80) */}
      {floor === 'T3' && (
        <g stroke="var(--cad-glass-stroke)" strokeWidth={2.8}>
          <line x1={px(2.05)} y1={pz(midStart)} x2={px(2.05)} y2={pz(SKYLIGHT.zStart)} />
          <line x1={px(2.05)} y1={pz(SKYLIGHT.zStart)} x2={px(SKYLIGHT.xEnd)} y2={pz(SKYLIGHT.zStart)} />
          <line x1={px(SKYLIGHT.xEnd)} y1={pz(SKYLIGHT.zStart)} x2={px(SKYLIGHT.xEnd)} y2={pz(SKYLIGHT.zEnd)} />
          <line x1={px(2.05)} y1={pz(SKYLIGHT.zEnd)} x2={px(SKYLIGHT.xEnd)} y2={pz(SKYLIGHT.zEnd)} />
          <line x1={px(2.05)} y1={pz(SKYLIGHT.zEnd)} x2={px(2.05)} y2={pz(flightEnd)} />
        </g>
      )}

      {/* Cut break line across stair flights */}
      {floor !== 'T3' ? (
        <g>
          <line
            x1={xWest - 6}
            y1={pz(flightStart + 0.8)}
            x2={xEast + wEast + 6}
            y2={pz(flightStart + 1.2)}
            stroke="var(--cad-ink)"
            strokeWidth={1.6}
          />
          <line
            x1={xWest - 6}
            y1={pz(flightStart + 0.88)}
            x2={xEast + wEast + 6}
            y2={pz(flightStart + 1.28)}
            stroke="var(--cad-ink)"
            strokeWidth={1.6}
          />
        </g>
      ) : null}

      {/* Walkline & UP / DOWN direction arrow: West N->S -> Mid-step -> East S->N onto Top Landing */}
      {floor !== 'T3' ? (
        <g>
          <polyline
            points={`${xWest + wFlight / 2},${pz(flightEnd - 0.05)} ${xWest + wFlight / 2},${pz(midZ)} ${xEast + wEast / 2},${pz(midZ)} ${xEast + wEast / 2},${pz(flightEnd + 0.1)}`}
            fill="none"
            stroke="var(--cad-accent)"
            strokeWidth={1.8}
            markerEnd="url(#arrow-up)"
          />
          <circle cx={xWest + wFlight / 2} cy={pz(flightEnd - 0.05)} r={4} fill="var(--cad-accent)" />
          <text
            x={xWest + wFlight / 2}
            y={pz(flightEnd + 0.14)}
            textAnchor="middle"
            fontSize={10.5}
            fontWeight={700}
            fill="var(--cad-accent)"
          >
            LÊN ({stair.risers})
          </text>
        </g>
      ) : (
        <g>
          <polyline
            points={`${xEast + wEast / 2},${pz(flightEnd)} ${xEast + wEast / 2},${pz(midZ)} ${xWest + wFlight / 2},${pz(midZ)} ${xWest + wFlight / 2},${pz(flightEnd - 0.08)}`}
            fill="none"
            stroke="var(--cad-accent)"
            strokeWidth={1.6}
            strokeDasharray="4 3"
            markerEnd="url(#arrow-up)"
          />
          <text
            x={xEast + wEast / 2}
            y={pz(flightEnd + 0.14)}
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

function renderRoomZones(rooms: readonly RoomZoneSpec[]): React.ReactElement {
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
          </g>
        );
      })}
    </g>
  );
}

function renderArchitecturalDetails(floor: FloorId): React.ReactElement | null {
  if (floor === 'T2') {
    return (
      <g className="cad-arch-details">
        {/* Arched front balcony curve & West-South sun louvers */}
        <path
          d={`M ${px(0.2)} ${pz(0.05)} Q ${px(2.25)} ${pz(-0.12)} ${px(4.3)} ${pz(0.05)}`}
          fill="none"
          stroke="var(--cad-wall-ext)"
          strokeWidth={3.5}
        />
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
      </g>
    );
  }

  if (floor === 'T3') {
    const bay1 = BAYS[0];
    const bay4 = BAYS[3];
    return (
      <g className="cad-arch-details">
        {/* Pergola overhead beams across Bay 1 terrace */}
        {Array.from({ length: 6 }).map((_, i) => {
          const zBeam = 0.75 + i * 0.75;
          if (zBeam >= bay1.zEnd) return null;
          return (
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
          );
        })}
        {/* Translucent laundry roof dashed outline over Bay 4 */}
        <rect
          x={px(0.2)}
          y={pz(bay4.zEnd)}
          width={px(4.1)}
          height={px(bay4.depth)}
          fill="none"
          stroke="var(--cad-glass-stroke)"
          strokeWidth={1.3}
          strokeDasharray="10 5"
        />
      </g>
    );
  }

  return null;
}

function renderSkylightOverlay(floor: FloorId): React.ReactElement {
  const sky = rectFromSpec(
    SKYLIGHT.xStart,
    SKYLIGHT.zStart,
    SKYLIGHT.widthX,
    SKYLIGHT.depthZ,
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
          <rect
            x={sky.x - 10}
            y={sky.y - 10}
            width={sky.width + 20}
            height={sky.height + 20}
            fill="none"
            stroke="var(--cad-ink)"
            strokeWidth={1.5}
          />
          {Array.from({ length: 8 }).map((_, i) => (
            <line
              key={`louver-sky-${i}`}
              x1={sky.x + 15 + i * 24}
              y1={sky.y - 10}
              x2={sky.x + 15 + i * 24}
              y2={sky.y}
              stroke="var(--cad-wind)"
              strokeWidth={1.6}
            />
          ))}
        </>
      )}
      <rect x={cx - 54} y={cy - 14} width={108} height={28} rx={4} fill="var(--cad-paper)" opacity={0.92} />
      <text x={cx} y={cy - 1} textAnchor="middle" fontSize={10} fontWeight={700} fill="var(--cad-sky-stroke)">
        {floor === 'T3' ? 'MÁI KÍNH +10,15' : 'GIẾNG TRỜI'}
      </text>
      <text x={cx} y={cy + 11} textAnchor="middle" fontSize={9.5} fill="var(--cad-ink-muted)">
        {formatM(SKYLIGHT.widthX)} × {formatM(SKYLIGHT.depthZ)} m
      </text>
    </g>
  );
}

function renderWindSunOverlay(floor: FloorId): React.ReactElement {
  return (
    <g className="cad-wind-sun">
      {/* Natural SE -> Skylight -> North ventilation flow arrows */}
      <path
        d={`M ${px(3.2)} ${pz(-0.6)} C ${px(3.1)} ${pz(1.8)}, ${px(3.2)} ${pz(4.8)}, ${px(1.55)} ${pz(6.5)}`}
        fill="none"
        stroke="var(--cad-wind)"
        strokeWidth={2.8}
        strokeDasharray="10 6"
        markerEnd="url(#arrow-wind)"
      />
      <path
        d={`M ${px(3.3)} ${pz(8.5)} C ${px(3.1)} ${pz(10.8)}, ${px(2.1)} ${pz(13.2)}, ${px(1.3)} ${pz(15.6)}`}
        fill="none"
        stroke="var(--cad-wind)"
        strokeWidth={2.4}
        strokeDasharray="10 6"
        markerEnd="url(#arrow-wind)"
      />
      {floor === 'T2' && (
        <path
          d={`M ${px(3.8)} ${pz(8.8)} L ${px(3.8)} ${pz(11.4)} L ${px(1.8)} ${pz(14.8)}`}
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
        THOÁT GIÓ BẮC &amp; GIẾNG TRỜI
      </text>

      {/* Afternoon SW Sun Rays (outside lot South edge, clear of front street label) */}
      {[0, 1, 2].map((i) => {
        const sx = px(-0.95 + i * 0.45);
        const sy = pz(-0.82);
        const ex = px(-0.1 + i * 0.45);
        const ey = pz(-0.06);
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
      <text x={px(-0.95)} y={pz(-1.04)} textAnchor="start" fontSize={10.5} fontWeight={700} fill="var(--cad-sun)">
        NẮNG CHIỀU TÂY–NAM
      </text>
      {floor === 'T2' && (
        <text x={px(0.95)} y={pz(0.72)} textAnchor="middle" fontSize={9.5} fontWeight={700} fill="#92623a">
          LAM CHẮN NẮNG
        </text>
      )}
    </g>
  );
}

function renderGridAndDimensions(): React.ReactElement {
  const zGridLines = [
    { label: '1', z: 0.0 },
    ...BAYS.map((b, idx) => ({ label: String(idx + 2), z: b.zEnd })),
  ];

  const xGridLines = [
    { label: 'A', x: 0.1 },
    { label: 'B', x: 4.4 },
  ];

  return (
    <g className="cad-grid-dims">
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
          <circle cx={px(-1.42)} cy={pz(g.z)} r={16} fill="var(--cad-paper)" stroke="var(--cad-dim)" strokeWidth={1.3} />
          <text x={px(-1.42)} y={pz(g.z) + 4} textAnchor="middle" fontSize={12} fontWeight={700} fill="var(--cad-ink)">
            {g.label}
          </text>
        </g>
      ))}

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
          <circle cx={px(g.x)} cy={pz(17.12)} r={16} fill="var(--cad-paper)" stroke="var(--cad-dim)" strokeWidth={1.3} />
          <text x={px(g.x)} y={pz(17.12) + 4} textAnchor="middle" fontSize={12} fontWeight={700} fill="var(--cad-ink)">
            {g.label}
          </text>
        </g>
      ))}

      <g>
        <line x1={px(0)} y1={pz(16.6)} x2={px(4.5)} y2={pz(16.6)} stroke="var(--cad-dim)" strokeWidth={1.2} />
        <line x1={px(0)} y1={pz(16.1)} x2={px(0)} y2={pz(16.75)} stroke="var(--cad-dim)" strokeWidth={0.9} />
        <line x1={px(4.5)} y1={pz(16.1)} x2={px(4.5)} y2={pz(16.75)} stroke="var(--cad-dim)" strokeWidth={0.9} />
        <line x1={px(0) - 5} y1={pz(16.6) + 5} x2={px(0) + 5} y2={pz(16.6) - 5} stroke="var(--cad-dim)" strokeWidth={1.8} />
        <line x1={px(4.5) - 5} y1={pz(16.6) + 5} x2={px(4.5) + 5} y2={pz(16.6) - 5} stroke="var(--cad-dim)" strokeWidth={1.8} />
        <text x={px(2.25)} y={pz(16.72)} textAnchor="middle" fontSize={12} fontWeight={700} fill="var(--cad-ink)">
          4,50 m (0,20 + 4,10 + 0,20)
        </text>
      </g>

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

      <text x={px(2.25)} y={pz(-1.35)} textAnchor="middle" fontSize={12} fontWeight={700} fill="var(--cad-accent)">
        ▲ MẶT TIỀN HƯỚNG NAM — ĐƯỜNG / VỈA HÈ (-0,20 m)
      </text>
    </g>
  );
}

function renderSidebarSheet(mode: PlanFloorMode, floor: FloorId): React.ReactElement {
  const info = PLAN_TITLES[mode];
  const baseX = 520;
  const bayChain = BAYS.map((b) => formatM(b.depth)).join(' + ');

  return (
    <g className="cad-sidebar">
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

      <rect x={baseX} y={-40} width={415} height={115} rx={8} fill="var(--cad-panel)" stroke="var(--cad-border)" strokeWidth={1.4} />
      <text x={baseX + 16} y={-12} fontSize={11} fontWeight={700} fill="var(--cad-accent)">
        {info.code} · {HOUSE_SPEC.version} · NHÀ PHỐ XANH 4,5 × 16 M · PHỦ LÝ
      </text>
      <text x={baseX + 16} y={14} fontSize={15} fontWeight={800} fill="var(--cad-ink)">
        {info.title}
      </text>
      <text x={baseX + 16} y={38} fontSize={10.5} fill="var(--cad-ink-muted)">
        Khổ đất: 4,50 × 16,00 m (72 m²) · Phần xây: 4,50 × 14,50 m
      </text>
      <text x={baseX + 16} y={58} fontSize={10.5} fill="var(--cad-ink-muted)">
        Trục khoang: {bayChain} = 16,00 m
      </text>

      <text x={baseX} y={115} fontSize={12.5} fontWeight={800} fill="var(--cad-ink)">
        PHÂN CHIA 5 KHOANG V2-B THEO CHIỀU SÂU
      </text>
      {BAYS.map((bay) => {
        const yTop = pz(bay.zEnd);
        const h = px(bay.depth);
        const summary =
          floor === 'T1' ? bay.summaryT1 : floor === 'T2' ? bay.summaryT2 : bay.summaryT3;
        return (
          <g key={`bay-card-${bay.id}`}>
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

      <rect x={baseX} y={1620} width={530} height={110} rx={6} fill="var(--cad-panel)" stroke="var(--cad-border)" strokeWidth={1.2} />
      <text x={baseX + 14} y={1644} fontSize={11.5} fontWeight={800} fill="var(--cad-ink)">
        KÝ HIỆU BẢN VẼ KIẾN TRÚC
      </text>
      <rect x={baseX + 14} y={1658} width={28} height={10} fill="var(--cad-wall-ext)" />
      <text x={baseX + 50} y={1667} fontSize={10.5} fill="var(--cad-ink-muted)">Tường bao 0,20 m</text>

      <rect x={baseX + 185} y={1658} width={28} height={6} fill="var(--cad-wall-int)" />
      <text x={baseX + 221} y={1667} fontSize={10.5} fill="var(--cad-ink-muted)">Vách ngăn 0,11 m</text>

      <rect x={baseX + 360} y={1656} width={24} height={14} fill="var(--cad-outdoor)" stroke="var(--cad-plant-stroke)" strokeWidth={1} />
      <text x={baseX + 392} y={1667} fontSize={10.5} fill="var(--cad-ink-muted)">Vườn / Cây xanh</text>

      <rect x={baseX + 14} y={1686} width={28} height={14} fill="var(--cad-wet)" stroke="var(--cad-glass-stroke)" strokeWidth={1} />
      <text x={baseX + 50} y={1697} fontSize={10.5} fill="var(--cad-ink-muted)">Khu ướt (WC / Lavabo)</text>

      <rect x={baseX + 185} y={1686} width={28} height={14} fill="none" stroke="var(--cad-sky-stroke)" strokeWidth={1.5} strokeDasharray="4 3" />
      <text x={baseX + 221} y={1697} fontSize={10.5} fill="var(--cad-ink-muted)">
        Giếng trời {formatM(SKYLIGHT.widthX)}×{formatM(SKYLIGHT.depthZ)} m
      </text>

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
  const roomMap = new Map(rooms.map((r) => [r.id, r]));
  const walls = WALL_SEGMENTS.filter((w) => w.floor === floor);
  const wallMap = new Map(walls.map((w) => [w.id, w]));
  const doors = DOOR_OPENINGS.filter((d) => d.floor === floor);
  const windows = WINDOW_OPENINGS.filter((w) => w.floor === floor);
  const cutouts = SLAB_CUTOUTS.filter((c) => c.floor === floor && c.level !== 'roof');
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
      {renderRoomZones(rooms)}

      {/* Slab cutouts / vertical voids from SLAB_CUTOUTS */}
      <g className="cad-cutouts">{cutouts.map(renderSlabCutout)}</g>

      {/* Staircase from STAIRS */}
      {renderStairPlan(floor)}

      {/* Furniture layer from FURNITURE_ITEMS */}
      {showFurniture && <g className="cad-furniture">{furniture.map(renderFurnitureSymbol)}</g>}

      {/* Structural, partition, parapet & breezeblock walls from WALL_SEGMENTS */}
      <g className="cad-walls">
        {walls.map((wall) => {
          const r = rectFromSpec(wall.x, wall.z, wall.w, wall.d);
          const isExt = wall.kind === 'exterior';
          const isParapet = wall.kind === 'parapet';
          const isBreeze = wall.kind === 'breezeblock';
          return (
            <rect
              key={wall.id}
              x={r.x}
              y={r.y}
              width={r.width}
              height={r.height}
              fill={
                isExt
                  ? 'var(--cad-wall-ext)'
                  : isParapet
                    ? 'var(--cad-paper)'
                    : isBreeze
                      ? 'var(--cad-outdoor)'
                      : 'var(--cad-wall-int)'
              }
              stroke="var(--cad-ink)"
              strokeWidth={isExt ? 1.2 : isParapet ? 1.5 : 0.8}
              strokeDasharray={isBreeze ? '5 3' : undefined}
            />
          );
        })}
      </g>

      {/* Doors & Windows directly from DOOR_OPENINGS and WINDOW_OPENINGS */}
      <g className="cad-openings">
        {windows.map((win) => renderWindowFromSpec(win, wallMap))}
        {doors.map((door) => renderDoorFromSpec(door, wallMap))}
      </g>

      {/* Architectural balcony louvers / pergola / translucent laundry roof */}
      {renderArchitecturalDetails(floor)}

      {/* Skylight void / curb */}
      {renderSkylightOverlay(floor)}

      {/* Grid axes & outer dimension chains */}
      {renderGridAndDimensions()}

      {/* Wind & Sun passive bioclimatic overlay */}
      {showWindSun && renderWindSunOverlay(floor)}

      {/* Clean non-colliding room labels & net area */}
      <g className="cad-labels">
        {labels.map((lbl, idx) => {
          const room = roomMap.get(lbl.roomId);
          const netArea = room ? room.netAreaM2 : 0;
          const lx = px(lbl.x);
          const ly = pz(lbl.z);
          const pillW = lbl.compact ? 94 : 122;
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
                {formatArea(netArea)}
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
