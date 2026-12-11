import React from 'react';
import {
  BAYS,
  DOOR_OPENINGS,
  ELEVATIONS,
  FURNITURE_ITEMS,
  HOUSE_SPEC,
  ROOMS_BY_FLOOR,
  SHARED_GEOMETRY,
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
    title: `MẶT BẰNG TẦNG 1 (CỐT ±0,00)`,
    subtitle: 'Sân trước xanh & Xe máy – Khách mở – Thang U 19 bậc & WC xếp chồng – Bếp & Ăn 5,00 m – Vườn sau full ngang',
    code: 'KT-01',
  },
  'plan-t2': {
    title: `MẶT BẰNG TẦNG 2 (CỐT +${formatM(ELEVATIONS.t2.y)})`,
    subtitle: 'Ban công tối giản – PN1 Bố mẹ – Sảnh & WC tách Khô (Giặt)/Ướt – PN2 (11t) & Hành lang sáng – PN3 (16t & 4t) – Lô gia phơi',
    code: 'KT-02',
  },
  'plan-t3': {
    title: `MẶT BẰNG TẦNG TUM TỐI GIẢN (CỐT +${formatM(ELEVATIONS.t3.y)})`,
    subtitle: 'Sân thượng trồng rau (chừa thép chờ) – Lồng thang & Mái kính – Phòng thờ gọn (chừa sáng Đông) – Không đổ sàn Khoang 4–5',
    code: 'KT-03',
  },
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

    const x1 = px(door.x);
    const y1 = pz(door.z);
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
        x1={p1x - (isHoriz ? 0 : 4)}
        y1={p1y - (isHoriz ? 4 : 0)}
        x2={p2x - (isHoriz ? 0 : 4)}
        y2={p2y - (isHoriz ? 4 : 0)}
        stroke="var(--cad-glass-stroke)"
        strokeWidth={1.3}
      />
      <line
        x1={p1x + (isHoriz ? 0 : 4)}
        y1={p1y + (isHoriz ? 4 : 0)}
        x2={p2x + (isHoriz ? 0 : 4)}
        y2={p2y + (isHoriz ? 4 : 0)}
        stroke="var(--cad-glass-stroke)"
        strokeWidth={1.3}
      />
      {Array.from({ length: panels }).map((_, idx) => {
        const offset = idx % 2 === 0 ? -2 : 2;
        const sx = p1x + dx * idx + (isHoriz ? 0 : offset);
        const ex = p1x + dx * (idx + 1) + (isHoriz ? 0 : offset);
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
          stroke="var(--cad-wind)"
          strokeWidth={1.8}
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
  return (
    <g key={cutout.id} className="cad-cutout">
      <rect
        x={r.x}
        y={r.y}
        width={r.width}
        height={r.height}
        fill={cutout.openToSky ? 'var(--cad-sky-glass)' : 'none'}
        opacity={cutout.openToSky ? 0.32 : 1}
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
          <line
            x1={item.facing === 'west' ? r.x + 42 : r.x + r.width - 42}
            y1={r.y + 6}
            x2={item.facing === 'west' ? r.x + 42 : r.x + r.width - 42}
            y2={r.y + r.height - 6}
            stroke="var(--cad-furn-stroke)"
            strokeWidth={2.2}
          />
        </g>
      );
    }
    case 'sofa': {
      const backLine =
        item.facing === 'east' ? (
          <line x1={r.x + 18} y1={r.y + 4} x2={r.x + 18} y2={r.y + r.height - 4} stroke="var(--cad-furn-stroke)" strokeWidth={1.1} />
        ) : item.facing === 'west' ? (
          <line x1={r.x + r.width - 18} y1={r.y + 4} x2={r.x + r.width - 18} y2={r.y + r.height - 4} stroke="var(--cad-furn-stroke)" strokeWidth={1.1} />
        ) : item.facing === 'north' ? (
          <line x1={r.x + 4} y1={r.y + r.height - 18} x2={r.x + r.width - 4} y2={r.y + r.height - 18} stroke="var(--cad-furn-stroke)" strokeWidth={1.1} />
        ) : (
          <line x1={r.x + 4} y1={r.y + 18} x2={r.x + r.width - 4} y2={r.y + 18} stroke="var(--cad-furn-stroke)" strokeWidth={1.1} />
        );
      return (
        <g key={item.id}>
          <rect x={r.x} y={r.y} width={r.width} height={r.height} rx={4} fill="var(--cad-furn-fill)" stroke="var(--cad-furn-stroke)" strokeWidth={1.5} />
          {backLine}
        </g>
      );
    }
    case 'bed': {
      const isEast = item.facing === 'east';
      const isWest = item.facing === 'west';
      const isNorth = item.facing === 'north';
      return (
        <g key={item.id}>
          <rect x={r.x} y={r.y} width={r.width} height={r.height} rx={3} fill="var(--cad-furn-fill)" stroke="var(--cad-furn-stroke)" strokeWidth={1.5} />
          {isEast || isWest ? (
            <>
              <rect
                x={isEast ? r.x + 10 : r.x + r.width - 40}
                y={r.y + 12}
                width={30}
                height={Math.max(24, r.height / 2 - 18)}
                rx={5}
                fill="var(--cad-paper)"
                stroke="var(--cad-furn-stroke)"
                strokeWidth={1.1}
              />
              {r.height >= 140 && (
                <rect
                  x={isEast ? r.x + 10 : r.x + r.width - 40}
                  y={r.y + r.height / 2 + 6}
                  width={30}
                  height={r.height / 2 - 18}
                  rx={5}
                  fill="var(--cad-paper)"
                  stroke="var(--cad-furn-stroke)"
                  strokeWidth={1.1}
                />
              )}
              <line
                x1={isEast ? r.x + 62 : r.x + r.width - 62}
                y1={r.y}
                x2={isEast ? r.x + 62 : r.x + r.width - 62}
                y2={r.y + r.height}
                stroke="var(--cad-furn-stroke)"
                strokeWidth={1}
                strokeDasharray="4 3"
              />
            </>
          ) : (
            <>
              <rect
                x={r.x + 12}
                y={isNorth ? r.y + r.height - 38 : r.y + 10}
                width={r.width - 24}
                height={28}
                rx={4}
                fill="var(--cad-paper)"
                stroke="var(--cad-furn-stroke)"
                strokeWidth={1.1}
              />
              <line
                x1={r.x}
                y1={isNorth ? r.y + r.height - 56 : r.y + 56}
                x2={r.x + r.width}
                y2={isNorth ? r.y + r.height - 56 : r.y + 56}
                stroke="var(--cad-furn-stroke)"
                strokeWidth={1}
                strokeDasharray="4 3"
              />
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
          <rect x={r.x} y={r.y} width={r.width} height={r.height} fill="var(--cad-furn-fill)" stroke="var(--cad-furn-stroke)" strokeWidth={1.4} />
          <line x1={r.x} y1={r.y} x2={r.x + r.width} y2={r.y + r.height} stroke="var(--cad-furn-stroke)" strokeWidth={0.8} opacity={0.45} />
          <line x1={r.x + r.width} y1={r.y} x2={r.x} y2={r.y + r.height} stroke="var(--cad-furn-stroke)" strokeWidth={0.8} opacity={0.45} />
        </g>
      );
    }
    case 'kitchen-counter': {
      return (
        <g key={item.id}>
          <rect x={r.x} y={r.y} width={r.width} height={r.height} fill="var(--cad-kitchen-fill)" stroke="var(--cad-furn-stroke)" strokeWidth={1.5} />
          {r.height > r.width ? (
            <>
              <rect x={r.x + 10} y={r.y + 55} width={r.width - 20} height={54} rx={4} fill="none" stroke="var(--cad-furn-stroke)" strokeWidth={1.2} />
              <circle cx={cx} cy={r.y + 70} r={8} fill="none" stroke="var(--cad-furn-stroke)" strokeWidth={1.1} />
              <circle cx={cx} cy={r.y + 94} r={8} fill="none" stroke="var(--cad-furn-stroke)" strokeWidth={1.1} />
            </>
          ) : (
            <>
              <rect x={r.x + r.width * 0.74 - 27} y={r.y + 10} width={54} height={r.height - 20} rx={4} fill="none" stroke="var(--cad-furn-stroke)" strokeWidth={1.2} />
              <circle cx={r.x + r.width * 0.74} cy={cy} r={4} fill="var(--cad-furn-stroke)" />
            </>
          )}
        </g>
      );
    }
    case 'desk': {
      const chairs: Array<{ x: number; y: number }> = [];
      if (item.facing === 'east' || item.facing === 'west') {
        const chairX = item.facing === 'east' ? r.x + r.width + 22 : r.x - 22;
        if (r.height >= 160) {
          chairs.push({ x: chairX, y: r.y + r.height * 0.28 }, { x: chairX, y: r.y + r.height * 0.72 });
        } else {
          chairs.push({ x: chairX, y: cy });
        }
      } else {
        // facing 'north' (+Z => smaller SVG Y), 'south' (-Z => larger SVG Y)
        const chairY = item.facing === 'north' ? r.y - 22 : r.y + r.height + 22;
        if (r.width >= 160) {
          chairs.push({ x: r.x + r.width * 0.28, y: chairY }, { x: r.x + r.width * 0.72, y: chairY });
        } else {
          chairs.push({ x: cx, y: chairY });
        }
      }
      return (
        <g key={item.id}>
          <rect x={r.x} y={r.y} width={r.width} height={r.height} rx={2} fill="var(--cad-furn-fill)" stroke="var(--cad-furn-stroke)" strokeWidth={1.4} />
          {chairs.map((c, idx) => (
            <circle key={`${item.id}-ch-${idx}`} cx={c.x} cy={c.y} r={14} fill="var(--cad-furn-fill)" stroke="var(--cad-furn-stroke)" strokeWidth={1.2} />
          ))}
        </g>
      );
    }
    case 'island':
    case 'table':
    case 'bench': {
      return (
        <g key={item.id}>
          <rect x={r.x} y={r.y} width={r.width} height={r.height} rx={item.kind === 'table' ? 4 : 2} fill="var(--cad-furn-fill)" stroke="var(--cad-furn-stroke)" strokeWidth={1.4} />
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
      const isToilet = item.id.includes('toilet');
      if (isToilet) {
        const tankOnWest = item.facing === 'east';
        return (
          <g key={item.id}>
            <rect
              x={tankOnWest ? r.x + 2 : r.x + r.width - 18}
              y={r.y + 4}
              width={16}
              height={r.height - 8}
              rx={3}
              fill="var(--cad-paper)"
              stroke="var(--cad-furn-stroke)"
              strokeWidth={1.3}
            />
            <ellipse
              cx={tankOnWest ? r.x + 18 + (r.width - 20) / 2 : r.x + (r.width - 18) / 2}
              cy={cy}
              rx={(r.width - 18) / 2}
              ry={r.height * 0.34}
              fill="var(--cad-paper)"
              stroke="var(--cad-furn-stroke)"
              strokeWidth={1.3}
            />
          </g>
        );
      }
      return (
        <g key={item.id}>
          <rect x={r.x} y={r.y} width={r.width} height={r.height} rx={4} fill="var(--cad-paper)" stroke="var(--cad-furn-stroke)" strokeWidth={1.3} />
          <ellipse cx={cx} cy={cy} rx={r.width * 0.32} ry={r.height * 0.32} fill="none" stroke="var(--cad-furn-stroke)" strokeWidth={1.1} />
          <circle cx={item.facing === 'east' ? r.x + 10 : r.x + r.width - 10} cy={cy} r={2.5} fill="var(--cad-furn-stroke)" />
        </g>
      );
    }
    case 'planter': {
      return (
        <g key={item.id}>
          <rect x={r.x} y={r.y} width={r.width} height={r.height} rx={3} fill="var(--cad-plant-fill)" stroke="var(--cad-plant-stroke)" strokeWidth={1.4} />
          {Array.from({ length: Math.max(2, Math.floor(Math.max(r.width, r.height) / 45)) }).map((_, idx, arr) => {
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
      const isElevated = item.y >= ELEVATIONS.tumRoof.y;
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
              +{formatM(ELEVATIONS.tumRoof.y)}m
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
          {item.kind === 'appliance' && (
            <circle cx={cx} cy={cy} r={Math.min(r.width, r.height) * 0.3} fill="none" stroke="var(--cad-furn-stroke)" strokeWidth={1.3} />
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

  const topStart = stair.topLandingZStart; // 5.00 (South)
  const topEnd = stair.topLandingZEnd; // 5.90
  const flightStart = stair.flightZStart; // 5.90
  const flightEnd = stair.flightZEnd; // 7.90
  const midStart = stair.midLandingZStart; // 7.90 (North)
  const midEnd = stair.midLandingZEnd; // 8.80
  const treadCount = stair.treadsPerFlight; // 8
  const treadDepth = stair.treadDepthM; // 0.25
  const treadsLen = flightEnd - flightStart; // 2.00
  const midLen = midEnd - midStart; // 0.90

  const treads = Array.from({ length: treadCount + 1 }, (_, i) => flightStart + i * treadDepth);
  const midZ = (midStart + midEnd) / 2;

  return (
    <g className="cad-stair">
      {/* Solid Concrete South Top Landing (Sảnh chiếu tới Nam Z=5.00..5.90) on T2 & T3 */}
      {floor !== 'T1' && (
        <g className="cad-top-landing">
          <rect
            x={xWest}
            y={pz(topEnd)}
            width={px(stair.totalWidthM)}
            height={px(topEnd - topStart)}
            fill="var(--cad-stair-fill)"
            stroke="var(--cad-ink-muted)"
            strokeWidth={1.1}
            strokeDasharray="4 3"
          />
          <text
            x={xWest + px(stair.totalWidthM / 2)}
            y={pz((topStart + topEnd) / 2) + 3}
            textAnchor="middle"
            fontSize={9.5}
            fontWeight={700}
            fill="var(--cad-accent)"
          >
            Chiếu tới Nam
          </text>
        </g>
      )}

      {/* North Mid-Landing (Z=7.90..8.80) */}
      <rect x={xWest} y={pz(midEnd)} width={wFlight} height={px(midLen)} fill="var(--cad-stair-fill)" stroke="var(--cad-ink)" strokeWidth={1.3} />
      <rect x={xEast} y={pz(midEnd)} width={wEast} height={px(midLen)} fill="var(--cad-stair-fill)" stroke="var(--cad-ink)" strokeWidth={1.3} />
      <rect x={xWest + wFlight} y={pz(midEnd)} width={gap} height={px(midLen)} fill="var(--cad-stair-fill)" stroke="var(--cad-ink)" strokeWidth={1.2} />

      {/* West Flight (rises South 5.90 -> North 7.90) */}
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

      {/* East Flight (rises North 7.90 -> South 5.90 onto Top Landing) */}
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
          strokeDasharray={floor === 'T1' && idx <= 3 ? '4 3' : undefined}
        />
      ))}

      {/* Center glass gap */}
      <rect x={xWest + wFlight + 1} y={pz(flightEnd)} width={Math.max(4, gap - 2)} height={px(treadsLen)} fill="var(--cad-glass)" opacity={0.75} />

      {/* Guardrails from SHARED_GEOMETRY (horizontal or vertical) */}
      {SHARED_GEOMETRY.guardrails
        .filter((g) => g.floor === floor && g.id.includes('stair'))
        .map((g) => {
          const isHoriz = g.x1 - g.x0 >= g.z1 - g.z0;
          return (
            <line
              key={g.id}
              x1={px(isHoriz ? g.x0 : (g.x0 + g.x1) / 2)}
              y1={pz(isHoriz ? (g.z0 + g.z1) / 2 : g.z0)}
              x2={px(isHoriz ? g.x1 : (g.x0 + g.x1) / 2)}
              y2={pz(isHoriz ? (g.z0 + g.z1) / 2 : g.z1)}
              stroke="var(--cad-glass-stroke)"
              strokeWidth={3}
            />
          );
        })}

      {/* Walkline & UP / DOWN arrow */}
      {floor !== 'T3' ? (
        <g>
          <polyline
            points={`${xWest + wFlight / 2},${pz(flightStart + 0.08)} ${xWest + wFlight / 2},${pz(midZ)} ${xEast + wEast / 2},${pz(midZ)} ${xEast + wEast / 2},${pz(flightStart - 0.12)}`}
            fill="none"
            stroke="var(--cad-accent)"
            strokeWidth={1.8}
            markerEnd="url(#arrow-up)"
          />
          <circle cx={xWest + wFlight / 2} cy={pz(flightStart + 0.08)} r={4} fill="var(--cad-accent)" />
          <text x={xWest + wFlight / 2} y={pz(flightStart - 0.15)} textAnchor="middle" fontSize={10} fontWeight={700} fill="var(--cad-accent)">
            LÊN ({stair.risers})
          </text>
        </g>
      ) : (
        <g>
          <polyline
            points={`${xEast + wEast / 2},${pz(flightStart)} ${xEast + wEast / 2},${pz(midZ)} ${xWest + wFlight / 2},${pz(midZ)} ${xWest + wFlight / 2},${pz(flightStart + 0.08)}`}
            fill="none"
            stroke="var(--cad-accent)"
            strokeWidth={1.6}
            strokeDasharray="4 3"
            markerEnd="url(#arrow-up)"
          />
          <text x={xEast + wEast / 2} y={pz(flightStart - 0.15)} textAnchor="middle" fontSize={10} fontWeight={700} fill="var(--cad-accent)">
            XUỐNG T2
          </text>
        </g>
      )}
    </g>
  );
}

function renderRoomZones(rooms: readonly RoomZoneSpec[]): React.ReactElement {
  return (
    <g className="cad-room-zones">
      {rooms.map((room) => {
        const r = rectFromSpec(room.x, room.z, room.w, room.d);
        let fill = 'var(--cad-room-living)';
        if (room.category === 'outdoor') fill = 'var(--cad-outdoor)';
        else if (room.category === 'wet') fill = 'var(--cad-wet)';
        else if (room.category === 'bedroom') fill = 'var(--cad-bedroom)';
        else if (room.category === 'circulation') fill = 'var(--cad-circulation)';
        else if (room.category === 'worship') fill = 'var(--cad-worship)';

        return (
          <g key={room.id}>
            <rect
              x={r.x}
              y={r.y}
              width={r.width}
              height={r.height}
              fill={fill}
              stroke="var(--cad-grid)"
              strokeWidth={0.6}
            />
            {room.category === 'outdoor' && (
              <rect x={r.x} y={r.y} width={r.width} height={r.height} fill="url(#hatch-outdoor)" />
            )}
            {room.category === 'wet' && (
              <rect x={r.x} y={r.y} width={r.width} height={r.height} fill="url(#grid-wet)" />
            )}
          </g>
        );
      })}
    </g>
  );
}

function renderArchitecturalDetails(floor: FloorId): React.ReactElement | null {
  if (floor === 'T2') {
    const lv = SHARED_GEOMETRY.facade.louvers;
    const cs = SHARED_GEOMETRY.corridorSkylight;
    const ces = SHARED_GEOMETRY.coreEastSkylight;
    const rlc = SHARED_GEOMETRY.rearLoggiaCanopy;
    return (
      <g className="cad-arch-details">
        {/* Minimalist Rectangular SW Steel-Box Sun Louvers from SHARED_GEOMETRY */}
        {Array.from({ length: lv.count }).map((_, i) => {
          const lx = lv.xStart + i * lv.stepX;
          return (
            <rect
              key={`t2-louver-${i}`}
              x={px(lx)}
              y={pz(lv.z + lv.depthM)}
              width={px(lv.widthM)}
              height={px(lv.depthM)}
              fill="#334155"
            />
          );
        })}
        {/* Overhead Polycarbonate Skylight over East Corridor (Bay 2-3 & Bay 3) & Drying Loggia */}
        <rect
          x={px(ces.xStart)}
          y={pz(ces.zEnd)}
          width={px(ces.xEnd - ces.xStart)}
          height={px(ces.zEnd - ces.zStart)}
          fill="var(--cad-sky-glass)"
          opacity={0.26}
          stroke="var(--cad-sky-stroke)"
          strokeWidth={1.3}
          strokeDasharray="6 4"
        />
        <rect
          x={px(cs.xStart)}
          y={pz(cs.zEnd)}
          width={px(cs.xEnd - cs.xStart)}
          height={px(cs.zEnd - cs.zStart)}
          fill="var(--cad-sky-glass)"
          opacity={0.28}
          stroke="var(--cad-sky-stroke)"
          strokeWidth={1.3}
          strokeDasharray="6 4"
        />
        <rect
          x={px(rlc.xStart)}
          y={pz(rlc.zEnd)}
          width={px(rlc.xEnd - rlc.xStart)}
          height={px(rlc.zEnd - rlc.zStart)}
          fill="none"
          stroke="var(--cad-glass-stroke)"
          strokeWidth={1.2}
          strokeDasharray="8 5"
        />
      </g>
    );
  }

  if (floor === 'T3') {
    const t3Ext = SHARED_GEOMETRY.t3FloorExtent;
    const cs = SHARED_GEOMETRY.corridorSkylight;
    const ces = SHARED_GEOMETRY.coreEastSkylight;
    const tp = SHARED_GEOMETRY.waterTankPad;
    return (
      <g className="cad-arch-details">
        {/* Open-sky unbuilt Bay 4 & 5 zone (Z = 11.40..16.00) */}
        <rect
          x={px(0.2)}
          y={pz(16.0)}
          width={px(4.1)}
          height={px(16.0 - t3Ext.zEnd)}
          fill="var(--cad-paper)"
          opacity={0.75}
          stroke="var(--cad-grid)"
          strokeWidth={1}
          strokeDasharray="8 5"
        />
        <text x={px(2.25)} y={pz(13.7)} textAnchor="middle" fontSize={11} fontWeight={700} fill="var(--cad-ink-muted)">
          KHOẢNG TRỜI HỞ (KHÔNG ĐỔ SÀN TUM · TIẾT KIỆM &lt; 1 TỶ)
        </text>
        {/* East open strip feeding daylight to T2 polycarbonate corridor (Bay 2-3 & Bay 3) */}
        <rect
          x={px(ces.xStart)}
          y={pz(ces.zEnd)}
          width={px(ces.xEnd - ces.xStart)}
          height={px(ces.zEnd - ces.zStart)}
          fill="var(--cad-sky-glass)"
          opacity={0.28}
          stroke="var(--cad-sky-stroke)"
          strokeWidth={1.2}
          strokeDasharray="5 4"
        />
        <rect
          x={px(cs.xStart)}
          y={pz(cs.zEnd)}
          width={px(cs.xEnd - cs.xStart)}
          height={px(cs.zEnd - cs.zStart)}
          fill="var(--cad-sky-glass)"
          opacity={0.35}
          stroke="var(--cad-sky-stroke)"
          strokeWidth={1.3}
          strokeDasharray="5 4"
        />
        <text
          x={px((cs.xStart + cs.xEnd) / 2)}
          y={pz((cs.zStart + cs.zEnd) / 2)}
          textAnchor="middle"
          fontSize={9}
          fontWeight={700}
          fill="var(--cad-sky-stroke)"
          transform={`rotate(-90 ${px((cs.xStart + cs.xEnd) / 2)} ${pz((cs.zStart + cs.zEnd) / 2)})`}
        >
          MÁI POLY HÀNH LANG T2
        </text>
        {/* Tank pad outline on Worship BTCT roof */}
        <rect
          x={px(tp.xStart)}
          y={pz(tp.zEnd)}
          width={px(tp.xEnd - tp.xStart)}
          height={px(tp.zEnd - tp.zStart)}
          fill="none"
          stroke="var(--cad-accent)"
          strokeWidth={1.1}
          strokeDasharray="4 3"
        />
      </g>
    );
  }

  return null;
}

function renderSkylightOverlay(floor: FloorId): React.ReactElement {
  const sky = rectFromSpec(SKYLIGHT.xStart, SKYLIGHT.zStart, SKYLIGHT.widthX, SKYLIGHT.depthZ);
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
        opacity={floor === 'T3' ? 0.38 : 1}
        stroke="var(--cad-sky-stroke)"
        strokeWidth={floor === 'T3' ? 2 : 1.5}
        strokeDasharray={floor === 'T3' ? undefined : '7 4'}
      />
      <rect x={cx - 54} y={cy - 14} width={108} height={28} rx={4} fill="var(--cad-paper)" opacity={0.9} />
      <text x={cx} y={cy - 1} textAnchor="middle" fontSize={9.5} fontWeight={700} fill="var(--cad-sky-stroke)">
        {floor === 'T3' ? `MÁI KÍNH +${formatM(ELEVATIONS.skylightGlass.y)}` : 'GIẾNG TRỜI THANG'}
      </text>
      <text x={cx} y={cy + 11} textAnchor="middle" fontSize={9} fill="var(--cad-ink-muted)">
        {formatM(SKYLIGHT.widthX)} × {formatM(SKYLIGHT.depthZ)} m
      </text>
    </g>
  );
}

function renderWindSunOverlay(floor: FloorId): React.ReactElement {
  return (
    <g className="cad-wind-sun">
      <path
        d={`M ${px(3.0)} ${pz(-0.6)} C ${px(3.2)} ${pz(2.2)}, ${px(3.85)} ${pz(6.5)}, ${px(2.4)} ${pz(14.8)}`}
        fill="none"
        stroke="var(--cad-wind)"
        strokeWidth={2.6}
        strokeDasharray="10 6"
        markerEnd="url(#arrow-wind)"
      />
      {floor === 'T2' && (
        <path
          d={`M ${px(3.85)} ${pz(14.5)} L ${px(3.85)} ${pz(9.0)} L ${px(1.5)} ${pz(7.2)}`}
          fill="none"
          stroke="var(--cad-wind)"
          strokeWidth={2.2}
          strokeDasharray="8 5"
          markerEnd="url(#arrow-wind)"
        />
      )}
      <text x={px(3.05)} y={pz(-0.75)} textAnchor="middle" fontSize={11} fontWeight={700} fill="var(--cad-wind)">
        GIÓ MÁT ĐÔNG–NAM
      </text>
      <text x={px(2.25)} y={pz(16.25)} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="var(--cad-wind)">
        THÔNG GIÓ BẮC &amp; GIẾNG TRỜI
      </text>

      {[0, 1, 2].map((i) => (
        <line
          key={`sun-ray-${i}`}
          x1={px(-0.95 + i * 0.45)}
          y1={pz(-0.82)}
          x2={px(-0.1 + i * 0.45)}
          y2={pz(-0.06)}
          stroke="var(--cad-sun)"
          strokeWidth={2.2}
          markerEnd="url(#arrow-sun)"
        />
      ))}
      <text x={px(-0.95)} y={pz(-1.04)} textAnchor="start" fontSize={10.5} fontWeight={700} fill="var(--cad-sun)">
        NẮNG CHIỀU TÂY–NAM
      </text>
      {floor === 'T2' && (
        <text x={px(0.95)} y={pz(0.68)} textAnchor="middle" fontSize={9} fontWeight={700} fill="#334155">
          7 LAM THÉP TỐI GIẢN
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
          <line x1={px(-1.25)} y1={pz(g.z)} x2={px(4.8)} y2={pz(g.z)} stroke="var(--cad-grid)" strokeWidth={0.9} strokeDasharray="12 5 2 5" />
          <circle cx={px(-1.42)} cy={pz(g.z)} r={16} fill="var(--cad-paper)" stroke="var(--cad-dim)" strokeWidth={1.3} />
          <text x={px(-1.42)} y={pz(g.z) + 4} textAnchor="middle" fontSize={12} fontWeight={700} fill="var(--cad-ink)">
            {g.label}
          </text>
        </g>
      ))}

      {xGridLines.map((g) => (
        <g key={`grid-x-${g.label}`}>
          <line x1={px(g.x)} y1={pz(16.95)} x2={px(g.x)} y2={pz(-0.5)} stroke="var(--cad-grid)" strokeWidth={0.9} strokeDasharray="12 5 2 5" />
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
        ▲ MẶT TIỀN HƯỚNG NAM — ĐƯỜNG / VỈA HÈ ({formatM(ELEVATIONS.sidewalk.y)} m)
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
        <text x={0} y={-38} textAnchor="middle" fontSize={12} fontWeight={800} fill="var(--cad-ink)">BẮC (N)</text>
        <text x={0} y={50} textAnchor="middle" fontSize={10} fontWeight={600} fill="var(--cad-ink-muted)">NAM (Mặt tiền)</text>
      </g>

      <rect x={baseX} y={-40} width={415} height={115} rx={8} fill="var(--cad-panel)" stroke="var(--cad-border)" strokeWidth={1.4} />
      <text x={baseX + 16} y={-12} fontSize={11} fontWeight={700} fill="var(--cad-accent)">
        {info.code} · {HOUSE_SPEC.version} TỐI GIẢN &lt; 1 TỶ · PHỦ LÝ
      </text>
      <text x={baseX + 16} y={14} fontSize={14.5} fontWeight={800} fill="var(--cad-ink)">{info.title}</text>
      <text x={baseX + 16} y={38} fontSize={10.5} fill="var(--cad-ink-muted)">
        Khổ đất: 4,50 × 16,00 m (72 m²) · Phần xây chính: 4,50 × {formatM(HOUSE_SPEC.lot.builtDepthM)} m
      </text>
      <text x={baseX + 16} y={58} fontSize={10.5} fill="var(--cad-ink-muted)">
        Trục 5 khoang {HOUSE_SPEC.version}: {bayChain} = 16,00 m
      </text>

      <text x={baseX} y={115} fontSize={12.5} fontWeight={800} fill="var(--cad-ink)">
        PHÂN CHIA 5 KHOANG {HOUSE_SPEC.version} THEO CHIỀU SÂU
      </text>
      {BAYS.map((bay) => {
        const yTop = pz(bay.zEnd);
        const h = px(bay.depth);
        const summary =
          floor === 'T1' ? bay.summaryT1 : floor === 'T2' ? bay.summaryT2 : bay.summaryT3;
        return (
          <g key={`bay-card-${bay.id}`}>
            <line x1={px(4.5)} y1={yTop} x2={baseX} y2={yTop} stroke="var(--cad-grid)" strokeWidth={1} strokeDasharray="4 4" />
            <rect x={baseX} y={Math.max(130, yTop + 6)} width={530} height={Math.max(115, h - 12)} rx={6} fill="var(--cad-panel)" stroke="var(--cad-border)" strokeWidth={1.1} />
            <text x={baseX + 14} y={Math.max(154, yTop + 30)} fontSize={12} fontWeight={800} fill="var(--cad-accent)">
              {bay.name} ({formatM(bay.depth)} m)
            </text>
            <foreignObject x={baseX + 14} y={Math.max(162, yTop + 38)} width={502} height={Math.max(66, h - 54)}>
              <div
                style={{
                  fontSize: '12px',
                  lineHeight: 1.38,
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
      <text x={baseX + 14} y={1644} fontSize={11.5} fontWeight={800} fill="var(--cad-ink)">KÝ HIỆU BẢN VẼ KIẾN TRÚC</text>
      <rect x={baseX + 14} y={1658} width={28} height={10} fill="var(--cad-wall-ext)" />
      <text x={baseX + 50} y={1667} fontSize={10.5} fill="var(--cad-ink-muted)">Tường bao 0,20 m</text>
      <rect x={baseX + 185} y={1658} width={28} height={6} fill="var(--cad-wall-int)" />
      <text x={baseX + 221} y={1667} fontSize={10.5} fill="var(--cad-ink-muted)">Vách ngăn 0,11 m</text>
      <rect x={baseX + 360} y={1656} width={24} height={14} fill="var(--cad-outdoor)" stroke="var(--cad-plant-stroke)" strokeWidth={1} />
      <text x={baseX + 392} y={1667} fontSize={10.5} fill="var(--cad-ink-muted)">Vườn / Cây xanh</text>
      <rect x={baseX + 14} y={1686} width={28} height={14} fill="var(--cad-wet)" stroke="var(--cad-glass-stroke)" strokeWidth={1} />
      <text x={baseX + 50} y={1697} fontSize={10.5} fill="var(--cad-ink-muted)">Khu ướt (WC xếp chồng)</text>
      <rect x={baseX + 185} y={1686} width={28} height={14} fill="none" stroke="var(--cad-sky-stroke)" strokeWidth={1.5} strokeDasharray="4 3" />
      <text x={baseX + 221} y={1697} fontSize={10.5} fill="var(--cad-ink-muted)">
        Mái sáng {formatM(SKYLIGHT.widthX)}×{formatM(SKYLIGHT.depthZ)} m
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
  const walls = WALL_SEGMENTS.filter((w) => w.floor === floor);
  const wallMap = new Map(walls.map((w) => [w.id, w]));
  const doors = DOOR_OPENINGS.filter((d) => d.floor === floor);
  const windows = WINDOW_OPENINGS.filter((w) => w.floor === floor);
  const cutouts = SLAB_CUTOUTS.filter((c) => c.floor === floor && c.level !== 'roof');
  const furniture = showFurniture ? FURNITURE_ITEMS.filter((f) => f.floor === floor) : [];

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

      <rect x={0} y={0} width={px(LOT_W)} height={px(LOT_D)} fill="var(--cad-paper)" />
      {renderRoomZones(rooms)}
      <g className="cad-cutouts">{cutouts.map(renderSlabCutout)}</g>
      {renderStairPlan(floor)}
      {showFurniture && <g className="cad-furniture">{furniture.map(renderFurnitureSymbol)}</g>}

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

      <g className="cad-openings">
        {windows.map((win) => renderWindowFromSpec(win, wallMap))}
        {doors.map((door) => renderDoorFromSpec(door, wallMap))}
      </g>

      {renderArchitecturalDetails(floor)}
      {renderSkylightOverlay(floor)}
      {renderGridAndDimensions()}
      {showWindSun && renderWindSunOverlay(floor)}

      {/* Dynamic Room Labels directly from ROOMS_BY_FLOOR */}
      <g className="cad-labels">
        {rooms.map((room) => {
          const lx = px(room.x + room.w / 2);
          const ly = pz(room.z + room.d / 2);
          const rotate = room.w <= 1.2 && room.d >= 2.0 ? -90 : 0;
          const compact = room.w < 2.2 || room.d < 1.6;
          const pillW = compact ? 104 : 136;
          const pillH = 28;
          return (
            <g
              key={`lbl-${room.id}`}
              transform={rotate ? `rotate(${rotate} ${lx} ${ly})` : undefined}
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
              <text x={lx} y={ly - 2} textAnchor="middle" fontSize={compact ? 9 : 10} fontWeight={700} fill="var(--cad-ink)">
                {room.name}
              </text>
              <text x={lx} y={ly + 9} textAnchor="middle" fontSize={9} fontWeight={600} fill="var(--cad-accent)">
                {formatArea(room.netAreaM2)}
              </text>
            </g>
          );
        })}
      </g>

      {renderSidebarSheet(mode, floor)}
    </svg>
  );
}
