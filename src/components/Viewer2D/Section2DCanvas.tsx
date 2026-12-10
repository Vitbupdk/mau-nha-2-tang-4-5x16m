import React from 'react';
import {
  BAYS,
  DOOR_OPENINGS,
  ELEVATIONS,
  FURNITURE_ITEMS,
  HOUSE_SPEC,
  SKYLIGHT,
  SLAB_CUTOUTS,
  STAIRS,
  WALL_SEGMENTS,
  WINDOW_OPENINGS,
  type WallSegmentSpec,
} from '../../data/houseSpec';

export type SectionMode = 'section-aa' | 'section-bb' | 'elev-south' | 'elev-north';

export interface Section2DCanvasProps {
  mode: SectionMode;
  showFurniture: boolean;
  showWindSun: boolean;
  theme: 'light' | 'dark';
}

const SCALE = 100; // 1 m = 100 SVG units
const TOP_Y_M = 12.1;
const X_CUT_AA = 2.15;
const Z_CUT_BB = HOUSE_SPEC.t2CoreCrossSectionX.cutZ; // 6.90 m

interface CutOpeningSpan {
  key: string;
  y0: number;
  y1: number;
  category: 'door' | 'window';
  kind: string;
}

function renderSectionCutWall(
  wall: WallSegmentSpec,
  cutAxis: 'x' | 'z',
  cutPos: number,
  keyPrefix: string,
): React.ReactElement {
  const horizPos = cutAxis === 'x' ? wall.z : wall.x;
  const horizSize = cutAxis === 'x' ? wall.d : wall.w;
  const wallTop = wall.yBase + wall.heightM;
  const isExt =
    wall.kind === 'exterior' ||
    wall.id === 'w-t2-balcony-parapet' ||
    wall.id === 'w-t3-front-parapet';
  const isInPlane = cutAxis === 'z' && wall.w > wall.d;
  const wallFill = isExt ? 'var(--cad-wall-ext)' : 'var(--cad-wall-int)';
  const wallOpacity = isInPlane ? 0.22 : 1;

  const openings: CutOpeningSpan[] = [];
  for (const d of DOOR_OPENINGS) {
    if (d.wallId !== wall.id || d.axis !== cutAxis) continue;
    const pos = cutAxis === 'x' ? d.x : d.z;
    if (pos <= cutPos && pos + d.widthM >= cutPos) {
      openings.push({
        key: d.id,
        y0: wall.yBase,
        y1: Math.min(wallTop, wall.yBase + d.heightM),
        category: 'door',
        kind: d.kind,
      });
    }
  }
  for (const win of WINDOW_OPENINGS) {
    if (win.wallId !== wall.id || win.axis !== cutAxis) continue;
    const pos = cutAxis === 'x' ? win.x : win.z;
    if (pos <= cutPos && pos + win.widthM >= cutPos) {
      openings.push({
        key: win.id,
        y0: Math.max(wall.yBase, wall.yBase + win.sillY),
        y1: Math.min(wallTop, wall.yBase + win.headY),
        category: 'window',
        kind: win.kind,
      });
    }
  }
  openings.sort((a, b) => a.y0 - b.y0);

  const elements: React.ReactElement[] = [];
  let cursorY = wall.yBase;

  for (const op of openings) {
    if (op.y0 > cursorY + 1e-6) {
      elements.push(
        <rect
          key={`${keyPrefix}-${wall.id}-solid-${cursorY}`}
          x={s(horizPos)}
          y={sy(op.y0)}
          width={s(horizSize)}
          height={s(op.y0 - cursorY)}
          fill={wallFill}
          stroke="var(--cad-ink)"
          strokeWidth={isExt ? 1.2 : 1}
          opacity={wallOpacity}
        />,
      );
    }

    if (op.category === 'window' && op.kind === 'louver') {
      const slatCount = 5;
      const stepY = (op.y1 - op.y0) / (slatCount + 0.5);
      elements.push(
        <g key={`${keyPrefix}-${op.key}`}>
          <rect
            x={s(horizPos)}
            y={sy(op.y1)}
            width={s(horizSize)}
            height={s(op.y1 - op.y0)}
            fill="var(--cad-paper)"
            stroke="var(--cad-wind)"
            strokeWidth={1.2}
          />
          {Array.from({ length: slatCount }).map((_, idx) => {
            const sy0 = op.y0 + (idx + 0.4) * stepY;
            return (
              <line
                key={`${keyPrefix}-${op.key}-lv-${idx}`}
                x1={s(horizPos)}
                y1={sy(sy0)}
                x2={s(horizPos + horizSize)}
                y2={sy(sy0 + 0.08)}
                stroke="var(--cad-wind)"
                strokeWidth={1.8}
              />
            );
          })}
        </g>,
      );
    } else if (op.kind === 'sliding' || op.category === 'window') {
      elements.push(
        <g key={`${keyPrefix}-${op.key}`}>
          <rect
            x={s(horizPos)}
            y={sy(op.y1)}
            width={s(horizSize)}
            height={s(op.y1 - op.y0)}
            fill="var(--cad-glass)"
            stroke="var(--cad-glass-stroke)"
            strokeWidth={1.2}
            opacity={0.72}
          />
          <line
            x1={s(horizPos + horizSize / 2)}
            y1={sy(op.y0)}
            x2={s(horizPos + horizSize / 2)}
            y2={sy(op.y1)}
            stroke="var(--cad-glass-stroke)"
            strokeWidth={2}
          />
        </g>,
      );
    } else {
      elements.push(
        <rect
          key={`${keyPrefix}-${op.key}`}
          x={s(horizPos)}
          y={sy(op.y1)}
          width={s(horizSize)}
          height={s(op.y1 - op.y0)}
          fill="var(--cad-paper)"
          stroke="var(--cad-door)"
          strokeWidth={1.2}
        />,
      );
    }

    cursorY = Math.max(cursorY, op.y1);
  }

  if (wallTop > cursorY + 1e-6) {
    elements.push(
      <rect
        key={`${keyPrefix}-${wall.id}-top-${cursorY}`}
        x={s(horizPos)}
        y={sy(wallTop)}
        width={s(horizSize)}
        height={s(wallTop - cursorY)}
        fill={wallFill}
        stroke="var(--cad-ink)"
        strokeWidth={isExt ? 1.2 : 1}
        opacity={wallOpacity}
      />,
    );
  }

  return <g key={`${keyPrefix}-${wall.id}`}>{elements}</g>;
}

function s(valM: number): number {
  return Math.round(valM * SCALE * 100) / 100;
}

function sy(elevM: number): number {
  return Math.round((TOP_Y_M - elevM) * SCALE * 100) / 100;
}

function formatElev(y: number): string {
  if (Math.abs(y) < 1e-6) return '±0,00';
  const sign = y > 0 ? '+' : '-';
  return `${sign}${Math.abs(y).toFixed(2).replace('.', ',')}`;
}

function formatM(v: number): string {
  return v.toFixed(2).replace('.', ',');
}

function renderElevationMarker(
  xSvg: number,
  elevM: number,
  label: string,
  align: 'left' | 'right' = 'left',
  stepYPx = 0,
): React.ReactElement {
  const y0 = sy(elevM);
  const y = y0 + stepYPx;
  const dir = align === 'left' ? -1 : 1;
  const bendX = xSvg + dir * 16;
  const flagEnd = xSvg + dir * 96;
  return (
    <g key={`elev-${label}-${elevM}`}>
      {stepYPx !== 0 ? (
        <polyline
          points={`${xSvg},${y0} ${bendX},${y} ${flagEnd},${y}`}
          fill="none"
          stroke="var(--cad-dim)"
          strokeWidth={1.1}
        />
      ) : (
        <line x1={xSvg} y1={y} x2={flagEnd} y2={y} stroke="var(--cad-dim)" strokeWidth={1.1} />
      )}
      <polygon
        points={`${xSvg + dir * 28},${y} ${xSvg + dir * 20},${y - 10} ${xSvg + dir * 36},${y - 10}`}
        fill="none"
        stroke="var(--cad-ink)"
        strokeWidth={1.2}
      />
      <polygon
        points={`${xSvg + dir * 28},${y} ${xSvg + dir * 28},${y - 10} ${xSvg + dir * 36},${y - 10}`}
        fill="var(--cad-ink)"
      />
      <text
        x={xSvg + dir * 42}
        y={y - 5}
        textAnchor={align === 'left' ? 'end' : 'start'}
        fontSize={12}
        fontWeight={800}
        fill="var(--cad-accent)"
      >
        {formatElev(elevM)}
      </text>
      <text
        x={xSvg + dir * 42}
        y={y + 12}
        textAnchor={align === 'left' ? 'end' : 'start'}
        fontSize={10}
        fontWeight={600}
        fill="var(--cad-ink-muted)"
      >
        {label}
      </text>
    </g>
  );
}

function renderSectionAA(showFurniture: boolean, showWindSun: boolean): React.ReactElement {
  const s1 = STAIRS.t1ToT2;
  const s2 = STAIRS.t2ToT3;
  const slabThick = 0.14;

  const t2StairVoid = SLAB_CUTOUTS.find((c) => c.id === 'cutout-t2-stair-atrium');
  const t2Bay5Void = SLAB_CUTOUTS.find((c) => c.id === 'cutout-t2-bay5-garden-void');
  const t3StairVoid = SLAB_CUTOUTS.find((c) => c.id === 'cutout-t3-stair-atrium');
  const t2LoggiaRearParapet = WALL_SEGMENTS.find((w) => w.id === 'w-t2-loggia-rear-parapet');
  const tankItem = FURNITURE_ITEMS.find((f) => f.id === 't3-water-tank');

  // Open-riser floating stair steps (T1 -> T2, 21 risers in Bay 2 Z=5.20..8.60)
  const t1StepsFirst = Array.from({ length: s1.treadsPerFlight }, (_, i) => {
    const z0 = s1.zStart + i * s1.treadDepthM;
    const y1 = (i + 1) * s1.riserHeightM;
    return { z0, z1: z0 + s1.treadDepthM, y1 };
  });
  const t1LandingY = (s1.treadsPerFlight + 1) * s1.riserHeightM;
  const t1StepsSecond = Array.from({ length: s1.treadsPerFlight }, (_, i) => {
    const z0 = s1.zStart + s1.treadsLengthM - i * s1.treadDepthM;
    const y1 = t1LandingY + (i + 1) * s1.riserHeightM;
    return { z0, z1: z0 - s1.treadDepthM, y1 };
  });

  // Open-riser floating stair steps (T2 -> T3, 19 risers in Bay 2 Z=5.20..8.60)
  const t2StepsFirst = Array.from({ length: s2.treadsPerFlight }, (_, i) => {
    const z0 = s2.zStart + i * s2.treadDepthM;
    const y1 = ELEVATIONS.t2.y + (i + 1) * s2.riserHeightM;
    return { z0, z1: z0 + s2.treadDepthM, y1 };
  });
  const t2LandingY = ELEVATIONS.t2.y + (s2.treadsPerFlight + 1) * s2.riserHeightM;
  const t2StepsSecond = Array.from({ length: s2.treadsPerFlight }, (_, i) => {
    const z0 = s2.zStart + s2.treadsLengthM - i * s2.treadDepthM;
    const y1 = t2LandingY + (i + 1) * s2.riserHeightM;
    return { z0, z1: z0 - s2.treadDepthM, y1 };
  });

  const zGrid = [
    { label: '1', z: 0.0 },
    ...BAYS.map((b, idx) => ({ label: String(idx + 2), z: b.zEnd })),
  ];

  // Cut walls intersecting longitudinal section plane X_CUT = 2.15 directly from WALL_SEGMENTS
  const aaCutWalls = WALL_SEGMENTS.filter(
    (w) => w.x <= X_CUT_AA && w.x + w.w >= X_CUT_AA,
  );

  const bayChainStr = BAYS.map((b) => formatM(b.depth)).join(' + ');

  return (
    <g>
      <text x={s(8.0)} y={sy(12.3)} textAnchor="middle" fontSize={16} fontWeight={800} fill="var(--cad-ink)">
        KT-04 · MẶT CẮT DỌC A–A′ (GIẾNG TRỜI KHOANG 2 · THANG HỞ CỔ · VƯỜN SAU THÔNG TRỜI)
      </text>
      <text x={s(8.0)} y={sy(11.98)} textAnchor="middle" fontSize={11} fill="var(--cad-ink-muted)">
        Trục dọc 16,00 m: Mặt tiền Nam (trái) → Khoang 2 Thang hở cổ 21+19 bậc &amp; Giếng trời 4,40 m² → Vườn sau thông trời &amp; Bồn 1.000L (+10,00 m)
      </text>

      {/* Grid lines 1..6 from BAYS */}
      {zGrid.map((g) => (
        <g key={`aa-grid-${g.label}`}>
          <line
            x1={s(g.z)}
            y1={sy(11.55)}
            x2={s(g.z)}
            y2={sy(-0.7)}
            stroke="var(--cad-grid)"
            strokeWidth={0.9}
            strokeDasharray="10 5 2 5"
          />
          <circle cx={s(g.z)} cy={sy(11.7)} r={14} fill="var(--cad-paper)" stroke="var(--cad-dim)" strokeWidth={1.2} />
          <text x={s(g.z)} y={sy(11.7) + 4} textAnchor="middle" fontSize={11.5} fontWeight={700} fill="var(--cad-ink)">
            {g.label}
          </text>
        </g>
      ))}

      {/* Earth & Sidewalk */}
      <rect x={s(-1.0)} y={sy(-0.2)} width={s(17.8)} height={s(0.45)} fill="url(#hatch-earth)" opacity={0.6} />
      <line x1={s(-1.0)} y1={sy(-0.2)} x2={s(0.0)} y2={sy(-0.2)} stroke="var(--cad-ink)" strokeWidth={2.2} />

      {/* Bay 2 Enlarged Skylight shaft highlight (Z=5.80..8.00) */}
      <rect
        x={s(SKYLIGHT.zStart)}
        y={sy(ELEVATIONS.skylightGlass.y)}
        width={s(SKYLIGHT.depthZ)}
        height={sy(0.0) - sy(ELEVATIONS.skylightGlass.y)}
        fill="var(--cad-sky-glass)"
        opacity={0.22}
      />

      {/* Bay 5 Rear Garden open-to-sky shaft highlight (Z=14.50..15.80) */}
      <rect
        x={s(14.5)}
        y={sy(10.0)}
        width={s(1.3)}
        height={sy(0.0) - sy(10.0)}
        fill="var(--cad-sky-glass)"
        opacity={0.2}
      />

      {/* T1 Slab (Y=0.00 down to -0.20) */}
      <rect x={s(0.0)} y={sy(0.0)} width={s(16.0)} height={s(0.2)} fill="var(--cad-slab)" stroke="var(--cad-ink)" strokeWidth={1.6} />

      {/* T2 Floor Slab (Y=3.60) driven by SLAB_CUTOUTS */}
      <rect
        x={s(0.0)}
        y={sy(ELEVATIONS.t2.y)}
        width={s(t2StairVoid ? t2StairVoid.z : 5.2)}
        height={s(slabThick)}
        fill="var(--cad-slab)"
        stroke="var(--cad-ink)"
        strokeWidth={1.6}
      />
      <rect
        x={s(t2StairVoid ? t2StairVoid.z + t2StairVoid.d : 8.6)}
        y={sy(ELEVATIONS.t2.y)}
        width={s((t2Bay5Void ? t2Bay5Void.z : 14.5) - (t2StairVoid ? t2StairVoid.z + t2StairVoid.d : 8.6))}
        height={s(slabThick)}
        fill="var(--cad-slab)"
        stroke="var(--cad-ink)"
        strokeWidth={1.6}
      />
      {/* T2 Bay 5 walkable East loggia deck silhouette (dashed in background behind open void X=0.20..2.30) */}
      <rect
        x={s(14.5)}
        y={sy(ELEVATIONS.t2.y)}
        width={s(1.5)}
        height={s(slabThick)}
        fill="none"
        stroke="var(--cad-ink-muted)"
        strokeWidth={1.2}
        strokeDasharray="5 4"
      />
      {t2LoggiaRearParapet && (
        <rect
          x={s(t2LoggiaRearParapet.z)}
          y={sy(t2LoggiaRearParapet.yBase + t2LoggiaRearParapet.heightM)}
          width={s(t2LoggiaRearParapet.d)}
          height={s(t2LoggiaRearParapet.heightM)}
          fill="none"
          stroke="var(--cad-ink-muted)"
          strokeWidth={1.1}
          strokeDasharray="4 3"
        />
      )}

      {/* T3 / Tum Floor Slab (Y=7.00) driven by SLAB_CUTOUTS */}
      <rect
        x={s(0.0)}
        y={sy(ELEVATIONS.t3.y)}
        width={s(t3StairVoid ? t3StairVoid.z : 5.2)}
        height={s(slabThick)}
        fill="var(--cad-slab)"
        stroke="var(--cad-ink)"
        strokeWidth={1.6}
      />
      <rect
        x={s(t3StairVoid ? t3StairVoid.z + t3StairVoid.d : 8.6)}
        y={sy(ELEVATIONS.t3.y)}
        width={s(14.5 - (t3StairVoid ? t3StairVoid.z + t3StairVoid.d : 8.6))}
        height={s(slabThick)}
        fill="var(--cad-slab)"
        stroke="var(--cad-ink)"
        strokeWidth={1.6}
      />

      {/* Pergola overhead on T3 Front Terrace (Z=0.20..5.20) */}
      <rect x={s(0.2)} y={sy(9.65)} width={s(5.0)} height={s(0.18)} fill="#92623a" opacity={0.8} stroke="var(--cad-ink)" strokeWidth={1} />
      <rect x={s(0.2)} y={sy(9.65)} width={s(0.14)} height={s(2.65)} fill="#92623a" opacity={0.8} />

      {/* Tum BTCT Roof Slab (Y=10.00) over Bay 2 + Bay 3 (Z=5.20..11.50), cut at SKYLIGHT (Z=5.80..8.00) */}
      <rect x={s(5.2)} y={sy(ELEVATIONS.tumRoof.y)} width={s(SKYLIGHT.zStart - 5.2)} height={s(slabThick)} fill="var(--cad-slab)" stroke="var(--cad-ink)" strokeWidth={1.6} />
      <rect x={s(SKYLIGHT.zEnd)} y={sy(ELEVATIONS.tumRoof.y)} width={s(11.5 - SKYLIGHT.zEnd)} height={s(slabThick)} fill="var(--cad-slab)" stroke="var(--cad-ink)" strokeWidth={1.6} />
      {/* XPS thermal insulation layer on Tum roof */}
      <rect x={s(5.2)} y={sy(10.08)} width={s(SKYLIGHT.zStart - 5.2)} height={s(0.08)} fill="#fbbf24" opacity={0.5} stroke="var(--cad-ink)" strokeWidth={0.8} />
      <rect x={s(SKYLIGHT.zEnd)} y={sy(10.08)} width={s(11.5 - SKYLIGHT.zEnd)} height={s(0.08)} fill="#fbbf24" opacity={0.5} stroke="var(--cad-ink)" strokeWidth={0.8} />

      {/* Elevated Technical Roof Slab in Bay 4 (Y=+10.00 m, Z=12.80..14.50) supporting 1,000L Water Tank */}
      <rect x={s(12.8)} y={sy(ELEVATIONS.tumRoof.y)} width={s(1.7)} height={s(slabThick)} fill="var(--cad-slab)" stroke="var(--cad-ink)" strokeWidth={1.6} />
      <line x1={s(12.85)} y1={sy(7.0)} x2={s(12.85)} y2={sy(9.86)} stroke="var(--cad-ink)" strokeWidth={1.3} strokeDasharray="5 3" />

      {/* Enlarged Skylight Curb (+10.35 m, 2.00 x 2.20 m = 4.40 m2) & Operable Winter-Seal Dampers + Storm Louvers */}
      <rect x={s(SKYLIGHT.zStart - 0.14)} y={sy(ELEVATIONS.skylightGlass.y)} width={s(0.14)} height={s(SKYLIGHT.curbHeightM)} fill="var(--cad-wall-ext)" stroke="var(--cad-ink)" strokeWidth={1.2} />
      <rect x={s(SKYLIGHT.zEnd)} y={sy(ELEVATIONS.skylightGlass.y)} width={s(0.14)} height={s(SKYLIGHT.curbHeightM)} fill="var(--cad-wall-ext)" stroke="var(--cad-ink)" strokeWidth={1.2} />
      {[0, 1, 2].map((i) => (
        <g key={`aa-sky-lv-${i}`}>
          <line x1={s(SKYLIGHT.zStart - 0.14)} y1={sy(10.1 + i * 0.08)} x2={s(SKYLIGHT.zStart)} y2={sy(10.14 + i * 0.08)} stroke="var(--cad-wind)" strokeWidth={2} />
          <line x1={s(SKYLIGHT.zEnd)} y1={sy(10.14 + i * 0.08)} x2={s(SKYLIGHT.zEnd + 0.14)} y2={sy(10.1 + i * 0.08)} stroke="var(--cad-wind)" strokeWidth={2} />
        </g>
      ))}
      <rect x={s(SKYLIGHT.zStart - 0.2)} y={sy(10.42)} width={s(SKYLIGHT.depthZ + 0.4)} height={s(0.07)} fill="var(--cad-glass)" stroke="var(--cad-sky-stroke)" strokeWidth={1.6} />
      <text x={s((SKYLIGHT.zStart + SKYLIGHT.zEnd) / 2)} y={sy(10.65)} textAnchor="middle" fontSize={10} fontWeight={700} fill="var(--cad-sky-stroke)">
        GIẾNG TRỜI 4,40 m² (VAN KÍN MÙA ĐÔNG)
      </text>

      {/* Solar PV Panels tilted 12 deg facing South on Bay 3 Worship Roof (Z=8.60..11.50) */}
      <g>
        <line x1={s(8.75)} y1={sy(ELEVATIONS.solarPv.yMin)} x2={s(11.35)} y2={sy(ELEVATIONS.solarPv.yMax)} stroke="#1d4ed8" strokeWidth={6} strokeLinecap="round" />
        <line x1={s(8.95)} y1={sy(10.08)} x2={s(8.95)} y2={sy(10.18)} stroke="var(--cad-ink)" strokeWidth={2} />
        <line x1={s(11.15)} y1={sy(10.08)} x2={s(11.15)} y2={sy(10.7)} stroke="var(--cad-ink)" strokeWidth={2} />
        <text x={s(10.05)} y={sy(10.95)} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="#1d4ed8">
          PIN NLMT 12° HƯỚNG NAM
        </text>
      </g>

      {/* Laundry translucent sloped canopy roof (Z=11.50..12.80 up to elevated tank slab) */}
      <polygon
        points={`${s(11.5)},${sy(9.85)} ${s(12.8)},${sy(9.68)} ${s(12.8)},${sy(9.75)} ${s(11.5)},${sy(9.92)}`}
        fill="var(--cad-glass)"
        stroke="var(--cad-glass-stroke)"
        strokeWidth={1.4}
      />

      {/* T1/T2/T3 Walls, Parapets & Openings intersecting X_CUT = 2.15 directly from SSOT */}
      {aaCutWalls.map((w) => renderSectionCutWall(w, 'x', X_CUT_AA, 'aa'))}

      {/* Open-Riser Floating Steel-Stringer Oak Stairs T1 -> T2 (21 risers, Bay 2 Z=5.20..8.60) */}
      <g className="cad-stair-sec">
        {/* Slim steel stringer diagonal */}
        <line
          x1={s(s1.zStart)}
          y1={sy(0.05)}
          x2={s(s1.zStart + s1.treadsLengthM)}
          y2={sy(t1LandingY - 0.12)}
          stroke="#475569"
          strokeWidth={3}
        />
        {t1StepsFirst.map((st, idx) => (
          <line
            key={`aa-s1a-${idx}`}
            x1={s(st.z0)}
            y1={sy(st.y1)}
            x2={s(st.z1)}
            y2={sy(st.y1)}
            stroke="var(--cad-ink)"
            strokeWidth={2.6}
          />
        ))}
        <rect x={s(s1.zStart + s1.treadsLengthM)} y={sy(t1LandingY)} width={s(s1.landingLengthM)} height={s(0.12)} fill="var(--cad-slab)" stroke="var(--cad-ink)" strokeWidth={1.3} />
        {t1StepsSecond.map((st, idx) => (
          <line
            key={`aa-s1b-${idx}`}
            x1={s(st.z0)}
            y1={sy(st.y1)}
            x2={s(st.z1)}
            y2={sy(st.y1)}
            stroke="var(--cad-ink-muted)"
            strokeWidth={2}
            strokeDasharray="4 3"
          />
        ))}
      </g>

      {/* Open-Riser Floating Steel-Stringer Oak Stairs T2 -> T3 (19 risers, Bay 2 Z=5.20..8.60) */}
      <g className="cad-stair-sec">
        <line
          x1={s(s2.zStart)}
          y1={sy(3.65)}
          x2={s(s2.zStart + s2.treadsLengthM)}
          y2={sy(t2LandingY - 0.12)}
          stroke="#475569"
          strokeWidth={3}
        />
        {t2StepsFirst.map((st, idx) => (
          <line
            key={`aa-s2a-${idx}`}
            x1={s(st.z0)}
            y1={sy(st.y1)}
            x2={s(st.z1)}
            y2={sy(st.y1)}
            stroke="var(--cad-ink)"
            strokeWidth={2.6}
          />
        ))}
        <rect x={s(s2.zStart + s2.treadsLengthM)} y={sy(t2LandingY)} width={s(s2.landingLengthM)} height={s(0.12)} fill="var(--cad-slab)" stroke="var(--cad-ink)" strokeWidth={1.3} />
        {t2StepsSecond.map((st, idx) => (
          <line
            key={`aa-s2b-${idx}`}
            x1={s(st.z0)}
            y1={sy(st.y1)}
            x2={s(st.z1)}
            y2={sy(st.y1)}
            stroke="var(--cad-ink-muted)"
            strokeWidth={2}
            strokeDasharray="4 3"
          />
        ))}
      </g>

      {/* Optional simplified section furniture (V2-A positions) */}
      {showFurniture && (
        <g opacity={0.8} fill="var(--cad-furn-fill)" stroke="var(--cad-furn-stroke)" strokeWidth={1.2}>
          <rect x={s(0.35)} y={sy(1.08)} width={s(1.1)} height={s(1.08)} rx={8} />
          <rect x={s(2.05)} y={sy(0.78)} width={s(2.55)} height={s(0.78)} rx={3} />
          <rect x={s(5.85)} y={sy(0.3)} width={s(2.2)} height={s(0.3)} fill="var(--cad-plant-fill)" stroke="var(--cad-plant-stroke)" />
          <rect x={s(9.2)} y={sy(0.75)} width={s(1.8)} height={s(0.75)} />
          <rect x={s(12.3)} y={sy(0.85)} width={s(2.08)} height={s(0.85)} fill="var(--cad-kitchen-fill)" />
          <rect x={s(1.7)} y={sy(4.15)} width={s(1.8)} height={s(0.55)} rx={2} />
          <rect x={s(9.48)} y={sy(4.12)} width={s(1.9)} height={s(0.52)} rx={2} />
          <rect x={s(11.8)} y={sy(5.35)} width={s(2.0)} height={s(1.75)} rx={2} />
          <rect x={s(1.8)} y={sy(7.72)} width={s(1.2)} height={s(0.72)} />
          <rect x={s(10.75)} y={sy(8.27)} width={s(0.6)} height={s(1.27)} fill="var(--cad-altar-fill)" />
          <rect x={s(11.75)} y={sy(7.85)} width={s(1.35)} height={s(0.85)} />
          {tankItem && (
            <rect
              x={s(tankItem.z)}
              y={sy(tankItem.y + tankItem.h)}
              width={s(tankItem.d)}
              height={s(tankItem.h)}
              rx={6}
              fill="#cbd5e1"
              stroke="var(--cad-ink)"
            />
          )}
        </g>
      )}

      {/* Elevated 1,000L Water Tank callout (always visible in section-aa for engineering clarity) */}
      {!showFurniture && tankItem && (
        <rect
          x={s(tankItem.z)}
          y={sy(tankItem.y + tankItem.h)}
          width={s(tankItem.d)}
          height={s(tankItem.h)}
          rx={6}
          fill="#cbd5e1"
          stroke="var(--cad-ink)"
          strokeWidth={1.3}
        />
      )}
      <text x={s(13.25)} y={sy(11.78)} textAnchor="middle" fontSize={10} fontWeight={800} fill="var(--cad-accent)">
        Bồn 1.000L
      </text>
      <text x={s(13.25)} y={sy(11.59)} textAnchor="middle" fontSize={9.5} fontWeight={700} fill="var(--cad-accent)">
        (+10,00m · áp 4,30m)
      </text>

      {/* Room labels in Section */}
      <g fontSize={10.5} fontWeight={700} fill="var(--cad-ink)" textAnchor="middle">
        <text x={s(0.8)} y={sy(1.75)}>Hiên xe</text>
        <text x={s(3.4)} y={sy(1.75)}>Phòng khách</text>
        <text x={s(7.1)} y={sy(0.95)}>Thang hở &amp; Vườn</text>
        <text x={s(10.05)} y={sy(1.75)}>Phòng ăn</text>
        <text x={s(13.0)} y={sy(1.75)}>Bếp mở</text>
        <text x={s(15.15)} y={sy(1.35)}>Vườn sau</text>

        <text x={s(0.55)} y={sy(5.3)}>Ban công</text>
        <text x={s(3.15)} y={sy(5.3)}>Ngủ chính</text>
        <text x={s(7.1)} y={sy(4.55)}>Thang hở 19 bậc</text>
        <text x={s(10.05)} y={sy(5.3)}>Ngủ 2</text>
        <text x={s(13.0)} y={sy(6.2)}>Ngủ 3</text>
        <text x={s(15.15)} y={sy(5.3)} fill="var(--cad-sky-stroke)">Thông trời</text>

        <text x={s(2.6)} y={sy(8.35)}>Sân thượng xanh</text>
        <text x={s(6.9)} y={sy(8.65)}>Giếng trời</text>
        <text x={s(10.05)} y={sy(8.65)}>Phòng thờ</text>
        <text x={s(13.0)} y={sy(8.85)}>Giặt phơi</text>
        <text x={s(15.15)} y={sy(8.65)} fill="var(--cad-wind)">Giếng hở</text>
      </g>

      {/* Wind stack-effect & sun rays */}
      {showWindSun && (
        <g>
          <path
            d={`M ${s(-0.4)} ${sy(1.2)} C ${s(2.6)} ${sy(1.2)}, ${s(6.0)} ${sy(1.6)}, ${s(6.9)} ${sy(6.2)} L ${s(6.9)} ${sy(9.9)}`}
            fill="none"
            stroke="var(--cad-wind)"
            strokeWidth={2.8}
            strokeDasharray="10 6"
            markerEnd="url(#arrow-wind)"
          />
          <path
            d={`M ${s(15.15)} ${sy(2.6)} C ${s(15.15)} ${sy(5.2)}, ${s(15.15)} ${sy(8.2)}, ${s(15.15)} ${sy(10.5)}`}
            fill="none"
            stroke="var(--cad-wind)"
            strokeWidth={2.5}
            strokeDasharray="8 5"
            markerEnd="url(#arrow-wind)"
          />
          <path d={`M ${s(5.8)} ${sy(10.16)} L ${s(5.0)} ${sy(10.42)}`} stroke="var(--cad-wind)" strokeWidth={2.2} markerEnd="url(#arrow-wind)" />
          <path d={`M ${s(8.0)} ${sy(10.16)} L ${s(8.65)} ${sy(10.42)}`} stroke="var(--cad-wind)" strokeWidth={2.2} markerEnd="url(#arrow-wind)" />
          <line x1={s(6.5)} y1={sy(11.3)} x2={s(9.3)} y2={sy(10.35)} stroke="var(--cad-sun)" strokeWidth={2.2} markerEnd="url(#arrow-sun)" />
          <line x1={s(-0.8)} y1={sy(6.8)} x2={s(0.2)} y2={sy(5.5)} stroke="var(--cad-sun)" strokeWidth={2.2} markerEnd="url(#arrow-sun)" />
        </g>
      )}

      {/* Left Elevation Callouts */}
      {renderElevationMarker(s(-0.2), ELEVATIONS.sidewalk.y, 'Vỉa hè', 'left', 34)}
      {renderElevationMarker(s(-0.2), ELEVATIONS.t1.y, 'Sàn T1', 'left', -6)}
      {renderElevationMarker(s(-0.2), ELEVATIONS.t2.y, 'Sàn T2', 'left')}
      {renderElevationMarker(s(-0.2), ELEVATIONS.t3.y, 'Sàn Tum', 'left')}
      {renderElevationMarker(s(-0.2), ELEVATIONS.tumRoof.y, 'Mái Tum', 'left', 10)}
      {renderElevationMarker(s(-0.2), ELEVATIONS.skylightGlass.y, 'Đỉnh giếng trời', 'left', -24)}

      {/* Right Floor-to-Floor Height Chain */}
      <g>
        <line x1={s(16.55)} y1={sy(0.0)} x2={s(16.55)} y2={sy(10.0)} stroke="var(--cad-dim)" strokeWidth={1.2} />
        {[
          { y0: 0.0, y1: 3.6, label: '3,60 m' },
          { y0: 3.6, y1: 7.0, label: '3,40 m' },
          { y0: 7.0, y1: 10.0, label: '3,00 m' },
        ].map((seg, i) => (
          <g key={`aa-h-${i}`}>
            <line x1={s(16.55) - 5} y1={sy(seg.y0) + 5} x2={s(16.55) + 5} y2={sy(seg.y0) - 5} stroke="var(--cad-dim)" strokeWidth={1.8} />
            <text
              x={s(16.78)}
              y={sy((seg.y0 + seg.y1) / 2)}
              textAnchor="middle"
              fontSize={12}
              fontWeight={700}
              fill="var(--cad-ink)"
              transform={`rotate(-90 ${s(16.78)} ${sy((seg.y0 + seg.y1) / 2)})`}
            >
              {seg.label}
            </text>
          </g>
        ))}
        <line x1={s(16.55) - 5} y1={sy(10.0) + 5} x2={s(16.55) + 5} y2={sy(10.0) - 5} stroke="var(--cad-dim)" strokeWidth={1.8} />
      </g>

      {/* Bottom Bay Dimension Chain directly from BAYS */}
      <g>
        <line x1={s(0.0)} y1={sy(-0.8)} x2={s(16.0)} y2={sy(-0.8)} stroke="var(--cad-dim)" strokeWidth={1.2} />
        {BAYS.map((bay) => (
          <g key={`aa-bay-${bay.id}`}>
            <line x1={s(bay.zStart) - 5} y1={sy(-0.8) + 5} x2={s(bay.zStart) + 5} y2={sy(-0.8) - 5} stroke="var(--cad-dim)" strokeWidth={1.8} />
            <text x={s((bay.zStart + bay.zEnd) / 2)} y={sy(-0.98)} textAnchor="middle" fontSize={12} fontWeight={700} fill="var(--cad-ink)">
              {formatM(bay.depth)} m
            </text>
          </g>
        ))}
        <line x1={s(16.0) - 5} y1={sy(-0.8) + 5} x2={s(16.0) + 5} y2={sy(-0.8) - 5} stroke="var(--cad-dim)" strokeWidth={1.8} />
        <text x={s(8.0)} y={sy(-1.3)} textAnchor="middle" fontSize={13} fontWeight={800} fill="var(--cad-accent)">
          TỔNG CHIỀU DÀI: {bayChainStr} = 16,00 m · DỰ PHÒNG KẾT CẤU: 3 TẦNG + 1 TUM
        </text>
      </g>
    </g>
  );
}

function renderSectionBB(showWindSun: boolean): React.ReactElement {
  const cs = HOUSE_SPEC.t2CoreCrossSectionX;
  const bbCutWalls = WALL_SEGMENTS.filter(
    (w) => w.z <= Z_CUT_BB && w.z + w.d >= Z_CUT_BB,
  );
  const xSegments = [
    { label: formatM(cs.westWall), x0: 0.0, w: cs.westWall },
    { label: `${formatM(cs.stairWell)} (Thang hở)`, x0: 0.2, w: cs.stairWell },
    { label: `${formatM(cs.centerLanding)} (Sảnh)`, x0: 2.05, w: cs.centerLanding },
    { label: formatM(cs.partition), x0: 3.04, w: cs.partition },
    { label: `${formatM(cs.eastWcZone)} (Lavabo/WC)`, x0: 3.15, w: cs.eastWcZone },
    { label: formatM(cs.eastWall), x0: 4.3, w: cs.eastWall },
  ];

  return (
    <g>
      <text x={s(2.25)} y={sy(12.25)} textAnchor="middle" fontSize={15.5} fontWeight={800} fill="var(--cad-ink)">
        KT-05 · MẶT CẮT NGANG B–B′ (TẠI KHOANG 2 · Z = {formatM(cs.cutZ)} m)
      </text>
      <text x={s(2.25)} y={sy(11.95)} textAnchor="middle" fontSize={11} fill="var(--cad-ink-muted)">
        Mặt cắt X = {formatM(cs.westWall)} + {formatM(cs.stairWell)} + {formatM(cs.centerLanding)} + {formatM(cs.partition)} + {formatM(cs.eastWcZone)} + {formatM(cs.eastWall)} = {formatM(cs.totalM)} m
      </text>

      {[
        { label: 'A (Tây)', x: 0.1 },
        { label: 'B (Đông)', x: 4.4 },
      ].map((g) => (
        <g key={`bb-grid-${g.label}`}>
          <line x1={s(g.x)} y1={sy(11.45)} x2={s(g.x)} y2={sy(-0.7)} stroke="var(--cad-grid)" strokeWidth={0.9} strokeDasharray="10 5 2 5" />
          <circle cx={s(g.x)} cy={sy(11.6)} r={15} fill="var(--cad-paper)" stroke="var(--cad-dim)" strokeWidth={1.2} />
          <text x={s(g.x)} y={sy(11.6) + 4} textAnchor="middle" fontSize={11} fontWeight={700} fill="var(--cad-ink)">
            {g.label[0]}
          </text>
        </g>
      ))}

      <rect x={s(-1.6)} y={sy(10.0)} width={s(1.6)} height={s(10.2)} fill="none" stroke="var(--cad-grid)" strokeWidth={1.2} strokeDasharray="8 6" />
      <text x={s(-0.8)} y={sy(5.0)} textAnchor="middle" fontSize={10.5} fill="var(--cad-ink-muted)">Nhà kề Tây</text>
      <rect x={s(4.5)} y={sy(10.0)} width={s(1.6)} height={s(10.2)} fill="none" stroke="var(--cad-grid)" strokeWidth={1.2} strokeDasharray="8 6" />
      <text x={s(5.3)} y={sy(5.0)} textAnchor="middle" fontSize={10.5} fill="var(--cad-ink-muted)">Nhà kề Đông</text>

      {/* Enlarged Skylight vertical stack shaft (X=0.65..2.65, width 2.00m) */}
      <rect
        x={s(SKYLIGHT.xStart)}
        y={sy(ELEVATIONS.skylightGlass.y)}
        width={s(SKYLIGHT.widthX)}
        height={sy(0.0) - sy(ELEVATIONS.skylightGlass.y)}
        fill="var(--cad-sky-glass)"
        opacity={0.25}
      />

      {/* Ground slab Y=0.00 */}
      <rect x={s(0.0)} y={sy(0.0)} width={s(4.5)} height={s(0.2)} fill="var(--cad-slab)" stroke="var(--cad-ink)" strokeWidth={1.5} />

      {/* T2 Slab Y=3.60 (open at stairwell X=0.20..2.05, walkable landing X=2.05..3.04, East wet zone X=3.15..4.30) */}
      <rect x={s(2.05)} y={sy(ELEVATIONS.t2.y)} width={s(2.25)} height={s(0.14)} fill="var(--cad-slab)" stroke="var(--cad-ink)" strokeWidth={1.5} />
      {/* Glass guardrail along T2 central landing edge X=2.05 */}
      <line x1={s(2.05)} y1={sy(3.6)} x2={s(2.05)} y2={sy(4.65)} stroke="var(--cad-glass-stroke)" strokeWidth={3} />

      {/* T3 Slab Y=7.00 (open at stairwell & skylight X=0.20..2.65, solid Tum Hall X=2.65..4.30) */}
      <rect x={s(2.65)} y={sy(ELEVATIONS.t3.y)} width={s(1.65)} height={s(0.14)} fill="var(--cad-slab)" stroke="var(--cad-ink)" strokeWidth={1.5} />
      <line x1={s(2.65)} y1={sy(7.0)} x2={s(2.65)} y2={sy(8.05)} stroke="var(--cad-glass-stroke)" strokeWidth={2.5} />

      {/* Tum Roof Slab Y=10.00 (open at skylight X=0.65..2.65) */}
      <rect x={s(0.0)} y={sy(ELEVATIONS.tumRoof.y)} width={s(SKYLIGHT.xStart)} height={s(0.14)} fill="var(--cad-slab)" stroke="var(--cad-ink)" strokeWidth={1.5} />
      <rect x={s(SKYLIGHT.xEnd)} y={sy(ELEVATIONS.tumRoof.y)} width={s(4.5 - SKYLIGHT.xEnd)} height={s(0.14)} fill="var(--cad-slab)" stroke="var(--cad-ink)" strokeWidth={1.5} />

      {/* Skylight Curb +10.35 m (X=0.65..2.65) */}
      <rect x={s(SKYLIGHT.xStart - 0.14)} y={sy(ELEVATIONS.skylightGlass.y)} width={s(0.14)} height={s(SKYLIGHT.curbHeightM)} fill="var(--cad-wall-ext)" stroke="var(--cad-ink)" strokeWidth={1.2} />
      <rect x={s(SKYLIGHT.xEnd)} y={sy(ELEVATIONS.skylightGlass.y)} width={s(0.14)} height={s(SKYLIGHT.curbHeightM)} fill="var(--cad-wall-ext)" stroke="var(--cad-ink)" strokeWidth={1.2} />
      <rect x={s(SKYLIGHT.xStart - 0.2)} y={sy(10.42)} width={s(SKYLIGHT.widthX + 0.4)} height={s(0.07)} fill="var(--cad-glass)" stroke="var(--cad-sky-stroke)" strokeWidth={1.6} />

      {/* Exterior & Partition Walls intersecting Z_CUT = 6.90 directly from SSOT */}
      {bbCutWalls.map((w) => renderSectionCutWall(w, 'z', Z_CUT_BB, 'bb'))}

      {/* Open-Riser Floating Stair Silhouettes (West 0.90 + glass 0.05 + East 0.90) */}
      {[0, 3.6].map((baseFloorY, fIdx) => {
        const rise = fIdx === 0 ? 3.6 : 3.4;
        const midY = baseFloorY + rise * 0.52;
        return (
          <g key={`bb-stair-${fIdx}`}>
            {/* Floating oak tread rungs on West & East flights */}
            {Array.from({ length: 6 }).map((_, rIdx) => {
              const tyW = baseFloorY + (rIdx + 1) * ((midY - baseFloorY) / 7);
              const tyE = midY + (rIdx + 1) * ((baseFloorY + rise - midY) / 7);
              return (
                <g key={`bb-rung-${fIdx}-${rIdx}`}>
                  <line x1={s(0.22)} y1={sy(tyW)} x2={s(1.08)} y2={sy(tyW)} stroke="var(--cad-ink)" strokeWidth={2.4} />
                  <line x1={s(1.17)} y1={sy(tyE)} x2={s(2.03)} y2={sy(tyE)} stroke="var(--cad-ink)" strokeWidth={2.4} />
                </g>
              );
            })}
            <line x1={s(1.125)} y1={sy(baseFloorY)} x2={s(1.125)} y2={sy(baseFloorY + rise + 0.9)} stroke="var(--cad-glass-stroke)" strokeWidth={2.5} />
          </g>
        );
      })}

      {/* T1 Sky-Lit Indoor Green Garden (X=0.45..2.65) */}
      <rect x={s(0.45)} y={sy(0.28)} width={s(2.2)} height={s(0.28)} rx={4} fill="var(--cad-plant-fill)" stroke="var(--cad-plant-stroke)" strokeWidth={1.3} />

      {/* T2 Dry Lavabo / Enclosed WC fixture hint at Z=6.90 (X=3.15..4.30) */}
      <rect x={s(3.72)} y={sy(4.42)} width={s(0.54)} height={s(0.82)} fill="var(--cad-wet)" stroke="var(--cad-ink)" strokeWidth={1.1} />
      <text x={s(3.72)} y={sy(5.45)} textAnchor="middle" fontSize={10} fontWeight={700} fill="var(--cad-ink)">
        Lavabo / WC T2
      </text>
      <text x={s(2.55)} y={sy(5.45)} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="var(--cad-ink)">
        Sảnh T2
      </text>
      <text x={s(3.48)} y={sy(1.8)} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="var(--cad-ink)">
        Lối đi Đông 1,55m
      </text>
      <text x={s(3.48)} y={sy(8.5)} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="var(--cad-ink)">
        Sảnh Tum
      </text>

      {showWindSun && (
        <path
          d={`M ${s(2.8)} ${sy(1.2)} C ${s(2.3)} ${sy(2.8)}, ${s(1.6)} ${sy(4.6)}, ${s(1.65)} ${sy(10.1)}`}
          fill="none"
          stroke="var(--cad-wind)"
          strokeWidth={2.8}
          strokeDasharray="10 6"
          markerEnd="url(#arrow-wind)"
        />
      )}

      {renderElevationMarker(s(-0.3), ELEVATIONS.sidewalk.y, 'Vỉa hè', 'left', 34)}
      {renderElevationMarker(s(-0.3), ELEVATIONS.t1.y, 'Sàn T1', 'left', -6)}
      {renderElevationMarker(s(-0.3), ELEVATIONS.t2.y, 'Sàn T2', 'left')}
      {renderElevationMarker(s(-0.3), ELEVATIONS.t3.y, 'Sàn Tum', 'left')}
      {renderElevationMarker(s(-0.3), ELEVATIONS.tumRoof.y, 'Mái Tum', 'left', 10)}
      {renderElevationMarker(s(-0.3), ELEVATIONS.skylightGlass.y, 'Đỉnh mái kính', 'left', -24)}

      {/* Exact X cross-section dimension chain */}
      <g>
        <line x1={s(0)} y1={sy(-0.8)} x2={s(4.5)} y2={sy(-0.8)} stroke="var(--cad-dim)" strokeWidth={1.2} />
        {xSegments.map((seg, i) => (
          <g key={`bb-dim-${i}`}>
            <line x1={s(seg.x0) - 4} y1={sy(-0.8) + 4} x2={s(seg.x0) + 4} y2={sy(-0.8) - 4} stroke="var(--cad-dim)" strokeWidth={1.6} />
            <text
              x={s(seg.x0 + seg.w / 2)}
              y={sy(i % 2 === 0 ? -1.02 : -1.26)}
              textAnchor="middle"
              fontSize={10}
              fontWeight={700}
              fill="var(--cad-ink)"
            >
              {seg.label}
            </text>
          </g>
        ))}
        <line x1={s(4.5) - 4} y1={sy(-0.8) + 4} x2={s(4.5) + 4} y2={sy(-0.8) - 4} stroke="var(--cad-dim)" strokeWidth={1.6} />
        <text x={s(2.25)} y={sy(-1.56)} textAnchor="middle" fontSize={12.5} fontWeight={800} fill="var(--cad-accent)">
          TỔNG MẶT CẮT NGANG: {formatM(cs.totalM)} m
        </text>
      </g>

      {/* Right-hand Spec Key Box */}
      <g transform="translate(650, 140)">
        <rect x={0} y={0} width={520} height={360} rx={8} fill="var(--cad-panel)" stroke="var(--cad-border)" strokeWidth={1.3} />
        <text x={20} y={32} fontSize={14} fontWeight={800} fill="var(--cad-accent)">
          CHÚ THÍCH MẶT CẮT NGANG KHOANG 2 (B–B′ · Z = {formatM(cs.cutZ)} m)
        </text>
        <text x={20} y={66} fontSize={12} fill="var(--cad-ink)">
          • Tường biên Tây / Đông: 0,20 m (xây gạch đặc, cách âm 2 nhà kề)
        </text>
        <text x={20} y={96} fontSize={12} fill="var(--cad-ink)">
          • Thang xương thép hở cổ: 1,85 m = 0,90 (Tây) + 0,05 (kính) + 0,90 (Đông)
        </text>
        <text x={20} y={126} fontSize={12} fill="var(--cad-ink)">
          • Sảnh trung tâm T2: 0,99 m với lan can kính nhìn thẳng xuống vườn xanh T1
        </text>
        <text x={20} y={156} fontSize={12} fill="var(--cad-ink)">
          • Vách ngăn kỹ thuật: 0,11 m tách sảnh giao thông với khu ướt Đông
        </text>
        <text x={20} y={186} fontSize={12} fill="var(--cad-ink)">
          • Khu Đông T2 (1,15 m): WC chung 1,60m (đấu lưng WC Master) + Lavabo khô 0,65m + Lối rẽ 1,04m
        </text>
        <text x={20} y={228} fontSize={12} fontWeight={700} fill="var(--cad-sky-stroke)">
          • Giếng trời mở rộng 2,00 × 2,20 m (4,40 m²) chiếu thẳng xuống vườn T1
        </text>
        <text x={20} y={258} fontSize={12} fill="var(--cad-ink-muted)">
          • Gờ +0,35 m có van cách nhiệt đóng kín gió bấc mùa đông + lam chắn bão
        </text>
        <text x={20} y={310} fontSize={11.5} fontWeight={700} fill="var(--cad-ink)">
          Ghi chú: Dự phòng móng/cột/dầm cho quy mô tối đa 3 tầng + 1 tum.
        </text>
      </g>
    </g>
  );
}

function renderElevSouth(showWindSun: boolean): React.ReactElement {
  return (
    <g>
      <text x={s(2.25)} y={sy(12.25)} textAnchor="middle" fontSize={15.5} fontWeight={800} fill="var(--cad-ink)">
        KT-06 · MẶT ĐỨNG CHÍNH HƯỚNG NAM (MẶT TIỀN 4,50 M)
      </text>
      <text x={s(2.25)} y={sy(11.95)} textAnchor="middle" fontSize={11} fill="var(--cad-ink-muted)">
        Hiên xe máy – Ban công vòm kem/trắng + lam dọc chắn nắng Tây–Nam – Sân thượng pergola xanh – Pin NLMT 12°
      </text>

      <rect x={s(-1.6)} y={sy(10.0)} width={s(1.6)} height={s(10.2)} fill="none" stroke="var(--cad-grid)" strokeWidth={1.2} strokeDasharray="8 6" />
      <rect x={s(4.5)} y={sy(10.0)} width={s(1.6)} height={s(10.2)} fill="none" stroke="var(--cad-grid)" strokeWidth={1.2} strokeDasharray="8 6" />
      <line x1={s(-1.6)} y1={sy(-0.2)} x2={s(6.1)} y2={sy(-0.2)} stroke="var(--cad-ink)" strokeWidth={2.2} />

      {/* Background roof silhouette: Solar PV + Enlarged 2.00m Skylight Peak */}
      <rect x={s(0.45)} y={sy(ELEVATIONS.solarPv.yMax)} width={s(3.6)} height={s(0.5)} fill="#1e3a8a" stroke="var(--cad-ink)" strokeWidth={1.2} />
      <rect x={s(SKYLIGHT.xStart)} y={sy(ELEVATIONS.skylightGlass.y)} width={s(SKYLIGHT.widthX)} height={s(SKYLIGHT.curbHeightM)} fill="var(--cad-sky-glass)" stroke="var(--cad-sky-stroke)" strokeWidth={1.2} />

      <rect x={s(0.0)} y={sy(7.0)} width={s(4.5)} height={s(7.0)} fill="#f5f0e6" stroke="var(--cad-ink)" strokeWidth={1.8} />

      <rect x={s(0.25)} y={sy(3.3)} width={s(4.0)} height={s(3.3)} fill="var(--cad-paper)" stroke="var(--cad-ink)" strokeWidth={1.4} />
      <rect x={s(0.45)} y={sy(3.1)} width={s(3.6)} height={s(3.1)} fill="var(--cad-glass)" opacity={0.45} stroke="var(--cad-glass-stroke)" strokeWidth={1.2} />
      {[1.35, 2.25, 3.15].map((mx, i) => (
        <line key={`es-mull-${i}`} x1={s(mx)} y1={sy(3.1)} x2={s(mx)} y2={sy(0.0)} stroke="var(--cad-glass-stroke)" strokeWidth={1.4} />
      ))}
      <rect x={s(3.55)} y={sy(0.55)} width={s(0.65)} height={s(0.55)} fill="var(--cad-plant-fill)" stroke="var(--cad-plant-stroke)" strokeWidth={1.3} />

      <path
        d={`M ${s(0.3)} ${sy(3.6)} L ${s(0.3)} ${sy(5.45)} A ${s(1.95)} ${s(1.35)} 0 0 1 ${s(4.2)} ${sy(5.45)} L ${s(4.2)} ${sy(3.6)} Z`}
        fill="var(--cad-paper)"
        stroke="var(--cad-ink)"
        strokeWidth={1.6}
      />
      <rect x={s(1.0)} y={sy(6.1)} width={s(2.5)} height={s(2.5)} fill="var(--cad-glass)" opacity={0.4} stroke="var(--cad-glass-stroke)" strokeWidth={1.1} />

      {Array.from({ length: 8 }).map((_, i) => (
        <rect
          key={`es-louver-${i}`}
          x={s(0.38 + i * 0.16)}
          y={sy(6.35)}
          width={s(0.06)}
          height={s(2.75)}
          fill="#92623a"
          stroke="#5c3d22"
          strokeWidth={0.7}
        />
      ))}

      <rect x={s(0.25)} y={sy(4.65)} width={s(4.0)} height={s(1.05)} fill="var(--cad-glass)" opacity={0.3} stroke="var(--cad-ink)" strokeWidth={1.2} />
      <rect x={s(0.35)} y={sy(4.78)} width={s(3.8)} height={s(0.35)} rx={3} fill="var(--cad-plant-fill)" stroke="var(--cad-plant-stroke)" strokeWidth={1.2} />
      {[0.6, 1.1, 1.8, 2.6, 3.3, 3.85].map((vx, i) => (
        <path
          key={`es-vine-${i}`}
          d={`M ${s(vx)} ${sy(4.43)} Q ${s(vx - 0.08)} ${sy(3.95)} ${s(vx + 0.04)} ${sy(3.55)}`}
          fill="none"
          stroke="var(--cad-plant-stroke)"
          strokeWidth={2.4}
        />
      ))}

      <rect x={s(0.0)} y={sy(8.1)} width={s(4.5)} height={s(1.1)} fill="#f5f0e6" stroke="var(--cad-ink)" strokeWidth={1.6} />
      <rect x={s(0.25)} y={sy(8.35)} width={s(4.0)} height={s(0.35)} fill="var(--cad-plant-fill)" stroke="var(--cad-plant-stroke)" strokeWidth={1.2} />
      <rect x={s(0.2)} y={sy(9.85)} width={s(3.0)} height={s(1.75)} fill="#ede6d9" stroke="var(--cad-ink)" strokeWidth={1.1} opacity={0.7} />
      <rect x={s(0.1)} y={sy(9.7)} width={s(0.18)} height={s(1.6)} fill="#92623a" stroke="var(--cad-ink)" strokeWidth={1} />
      <rect x={s(4.22)} y={sy(9.7)} width={s(0.18)} height={s(1.6)} fill="#92623a" stroke="var(--cad-ink)" strokeWidth={1} />
      <rect x={s(0.0)} y={sy(9.85)} width={s(4.5)} height={s(0.2)} fill="#92623a" stroke="var(--cad-ink)" strokeWidth={1.2} />

      {showWindSun && (
        <g>
          {[0, 1, 2].map((i) => (
            <line
              key={`es-sun-${i}`}
              x1={s(-1.1 + i * 0.45)}
              y1={sy(8.5 - i * 0.6)}
              x2={s(0.35)}
              y2={sy(6.2 - i * 0.6)}
              stroke="var(--cad-sun)"
              strokeWidth={2.2}
              markerEnd="url(#arrow-sun)"
            />
          ))}
          <text x={s(-0.85)} y={sy(8.9)} fontSize={10.5} fontWeight={700} fill="var(--cad-sun)">
            Nắng Tây–Nam
          </text>
        </g>
      )}

      {renderElevationMarker(s(-0.2), ELEVATIONS.sidewalk.y, 'Vỉa hè', 'left', 34)}
      {renderElevationMarker(s(-0.2), ELEVATIONS.t1.y, 'Nền T1', 'left', -6)}
      {renderElevationMarker(s(-0.2), ELEVATIONS.t2.y, 'Sàn T2', 'left')}
      {renderElevationMarker(s(-0.2), ELEVATIONS.t3.y, 'Sân thượng', 'left')}
      {renderElevationMarker(s(-0.2), ELEVATIONS.tumRoof.y, 'Mái Tum', 'left', 10)}
      {renderElevationMarker(s(-0.2), ELEVATIONS.skylightGlass.y, 'Giếng trời', 'left', -24)}

      <line x1={s(0)} y1={sy(-0.8)} x2={s(4.5)} y2={sy(-0.8)} stroke="var(--cad-dim)" strokeWidth={1.2} />
      <text x={s(2.25)} y={sy(-1.05)} textAnchor="middle" fontSize={12.5} fontWeight={800} fill="var(--cad-ink)">
        MẶT TIỀN NAM: 4,50 m
      </text>

      <g transform="translate(650, 140)">
        <rect x={0} y={0} width={520} height={360} rx={8} fill="var(--cad-panel)" stroke="var(--cad-border)" strokeWidth={1.3} />
        <text x={20} y={32} fontSize={14} fontWeight={800} fill="var(--cad-accent)">
          NGÔN NGỮ MẶT ĐỨNG CHÍNH (HƯỚNG NAM)
        </text>
        <text x={20} y={68} fontSize={12} fill="var(--cad-ink)">
          • Tầng 1: Hiên lùi 1,60 m che nắng mưa, đậu xe máy gọn gàng
        </text>
        <text x={20} y={98} fontSize={12} fill="var(--cad-ink)">
          • Tầng 2: Ban công vòm cong sơn kem trắng ấm tạo chiều sâu mặt phố
        </text>
        <text x={20} y={128} fontSize={12} fill="var(--cad-ink)">
          • Lam dọc nhôm giả gỗ phía Tây–Nam cắt nắng chiều xiên vào PN chính
        </text>
        <text x={20} y={158} fontSize={12} fill="var(--cad-ink)">
          • Hệ bồn cây 3 tầng (hiên – ban công – sân thượng) hạ nhiệt vi khí hậu
        </text>
        <text x={20} y={188} fontSize={12} fill="var(--cad-ink)">
          • Tầng Tum: Giàn pergola che nắng nhẹ cho không gian trà &amp; BBQ
        </text>
        <text x={20} y={218} fontSize={12} fill="var(--cad-ink)">
          • Mái: Giàn pin NLMT 12° (Khoang 3) + giếng trời 4,40 m² tại +10,35 m
        </text>
      </g>
    </g>
  );
}

function renderElevNorth(showWindSun: boolean): React.ReactElement {
  // Looking South from North: East (X=4.50) is on Left (s=0), West (X=0.00) is on Right (s=450)
  const nx = (xM: number) => s(4.5 - xM);
  const tankItem = FURNITURE_ITEMS.find((f) => f.id === 't3-water-tank');

  return (
    <g>
      <text x={s(2.25)} y={sy(12.25)} textAnchor="middle" fontSize={15.5} fontWeight={800} fill="var(--cad-ink)">
        KT-07 · MẶT ĐỨNG SAU HƯỚNG BẮC (NHÌN TỪ PHÍA BẮC)
      </text>
      <text x={s(2.25)} y={sy(11.95)} textAnchor="middle" fontSize={11} fill="var(--cad-ink-muted)">
        Trục B Đông (trái) → Trục A Tây (phải) · Lam bão tường hậu – Ô thông trời Khoang 5 – Bồn 1.000L nâng +10,00 m
      </text>

      <rect x={s(-1.6)} y={sy(10.0)} width={s(1.6)} height={s(10.2)} fill="none" stroke="var(--cad-grid)" strokeWidth={1.2} strokeDasharray="8 6" />
      <rect x={s(4.5)} y={sy(10.0)} width={s(1.6)} height={s(10.2)} fill="none" stroke="var(--cad-grid)" strokeWidth={1.2} strokeDasharray="8 6" />
      <line x1={s(-1.6)} y1={sy(-0.2)} x2={s(6.1)} y2={sy(-0.2)} stroke="var(--cad-ink)" strokeWidth={2.2} />

      <rect x={s(0.0)} y={sy(10.0)} width={s(4.5)} height={s(3.0)} fill="var(--cad-paper)" stroke="var(--cad-grid)" strokeWidth={1.2} strokeDasharray="6 4" />
      <rect x={nx(SKYLIGHT.xEnd)} y={sy(ELEVATIONS.skylightGlass.y)} width={s(SKYLIGHT.widthX)} height={s(SKYLIGHT.curbHeightM)} fill="var(--cad-sky-glass)" stroke="var(--cad-sky-stroke)" strokeWidth={1.2} />

      {/* T1 Rear Wall (solid up to Y=2.20m, storm louvers above Y=2.20m over Garden X=0.20..2.70) */}
      <rect x={s(0.0)} y={sy(3.6)} width={s(4.5)} height={s(3.6)} fill="#f1f5f9" stroke="var(--cad-ink)" strokeWidth={1.6} />
      {/* Ground WC louver window East-North (X=3.25..3.90 => nx=0.60..1.25) */}
      <rect x={nx(3.9)} y={sy(2.6)} width={s(0.65)} height={s(0.75)} fill="var(--cad-glass)" stroke="var(--cad-ink)" strokeWidth={1.3} />
      <text x={nx(3.55)} y={sy(1.45)} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="var(--cad-ink)">
        WC Trệt
      </text>
      {/* Storm louvers above Y=2.20m (X=0.35..2.65 => nx=1.85..4.15) */}
      <rect x={nx(2.65)} y={sy(3.35)} width={s(2.3)} height={s(1.15)} fill="var(--cad-outdoor)" stroke="var(--cad-wind)" strokeWidth={1.3} />
      {[0, 1, 2, 3].map((idx) => (
        <line
          key={`en-lv-${idx}`}
          x1={nx(2.6)}
          y1={sy(2.4 + idx * 0.24)}
          x2={nx(0.4)}
          y2={sy(2.4 + idx * 0.24)}
          stroke="var(--cad-wind)"
          strokeWidth={1.5}
        />
      ))}
      <text x={nx(1.5)} y={sy(1.6)} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="var(--cad-plant-stroke)">
        Lam bão Y &gt; 2,20 m &amp; Vườn sau
      </text>

      {/* T2 Rear Green Loggia (Walkable East X=2.30..4.30 => nx=0.20..2.20, Open-to-sky void West X=0.20..2.30 => nx=2.20..4.30) */}
      <rect x={s(0.0)} y={sy(7.0)} width={s(4.5)} height={s(3.4)} fill="#f5f0e6" stroke="var(--cad-ink)" strokeWidth={1.8} />
      <rect x={s(0.2)} y={sy(6.8)} width={s(4.1)} height={s(2.15)} fill="var(--cad-paper)" stroke="var(--cad-ink)" strokeWidth={1.3} />
      {/* PN3 sliding glass door recessed (X=1.35..3.55 => nx=0.95..3.15) */}
      <rect x={nx(3.55)} y={sy(6.15)} width={s(2.2)} height={s(2.55)} fill="var(--cad-glass)" opacity={0.45} stroke="var(--cad-glass-stroke)" strokeWidth={1.2} />
      {/* East walkable loggia railing + planter (X=2.30..4.30 => nx=0.20..2.20) */}
      <rect x={nx(4.3)} y={sy(4.65)} width={s(2.0)} height={s(1.05)} fill="var(--cad-glass)" opacity={0.3} stroke="var(--cad-ink)" strokeWidth={1.2} />
      <rect x={nx(4.25)} y={sy(4.8)} width={s(1.85)} height={s(0.35)} fill="var(--cad-plant-fill)" stroke="var(--cad-plant-stroke)" strokeWidth={1.2} />
      {/* West open-to-sky garden void indicator (X=0.20..2.30 => nx=2.20..4.30) */}
      <rect x={nx(2.3)} y={sy(4.65)} width={s(2.1)} height={s(1.05)} fill="var(--cad-sky-glass)" opacity={0.35} stroke="var(--cad-sky-stroke)" strokeWidth={1.3} strokeDasharray="5 4" />
      <text x={nx(1.25)} y={sy(4.2)} textAnchor="middle" fontSize={9.5} fontWeight={700} fill="var(--cad-sky-stroke)">
        Ô thông trời T1
      </text>
      <text x={s(2.25)} y={sy(6.48)} textAnchor="middle" fontSize={11} fontWeight={700} fill="var(--cad-ink)">
        Lô gia xanh sau PN3 &amp; Ô thông trời
      </text>

      {/* T3 Open Vertical Airflow Shaft & Elevated 1000L Water Tank at Y = +10.00 m */}
      <rect x={s(0.0)} y={sy(10.0)} width={s(0.2)} height={s(3.0)} fill="var(--cad-wall-ext)" stroke="var(--cad-ink)" strokeWidth={1.4} />
      <rect x={s(4.3)} y={sy(10.0)} width={s(0.2)} height={s(3.0)} fill="var(--cad-wall-ext)" stroke="var(--cad-ink)" strokeWidth={1.4} />
      <line x1={s(0.2)} y1={sy(7.0)} x2={s(4.3)} y2={sy(9.86)} stroke="var(--cad-grid)" strokeWidth={1} strokeDasharray="6 5" />
      <line x1={s(4.3)} y1={sy(7.0)} x2={s(0.2)} y2={sy(9.86)} stroke="var(--cad-grid)" strokeWidth={1} strokeDasharray="6 5" />

      {/* Elevated technical roof slab + 1,000L Water Tank at Y=+10.00..+11.45 m */}
      <rect x={nx(4.3)} y={sy(ELEVATIONS.tumRoof.y)} width={s(1.8)} height={s(0.14)} fill="var(--cad-slab)" stroke="var(--cad-ink)" strokeWidth={1.4} />
      {tankItem && (
        <rect
          x={nx(tankItem.x + tankItem.w)}
          y={sy(tankItem.y + tankItem.h)}
          width={s(tankItem.w)}
          height={s(tankItem.h)}
          rx={10}
          fill="#cbd5e1"
          stroke="var(--cad-ink)"
          strokeWidth={1.4}
        />
      )}
      <text x={nx(3.45)} y={sy(11.65)} textAnchor="middle" fontSize={10} fontWeight={800} fill="var(--cad-accent)">
        Bồn 1.000L (+10,00 m)
      </text>
      <text x={s(2.4)} y={sy(8.5)} textAnchor="middle" fontSize={11} fontWeight={700} fill="var(--cad-wind)">
        Giếng thoáng đứng hở
      </text>

      {showWindSun && (
        <path
          d={`M ${s(3.2)} ${sy(2.5)} C ${s(3.2)} ${sy(5.2)}, ${s(3.0)} ${sy(8.0)}, ${s(2.8)} ${sy(10.6)}`}
          fill="none"
          stroke="var(--cad-wind)"
          strokeWidth={2.8}
          strokeDasharray="10 6"
          markerEnd="url(#arrow-wind)"
        />
      )}

      {renderElevationMarker(s(-0.2), ELEVATIONS.sidewalk.y, 'Vỉa hè', 'left', 34)}
      {renderElevationMarker(s(-0.2), ELEVATIONS.t1.y, 'Nền T1', 'left', -6)}
      {renderElevationMarker(s(-0.2), ELEVATIONS.t2.y, 'Sàn T2', 'left')}
      {renderElevationMarker(s(-0.2), ELEVATIONS.t3.y, 'Sàn Tum', 'left')}
      {renderElevationMarker(s(-0.2), ELEVATIONS.tumRoof.y, 'Mái / Bồn 1000L', 'left')}

      <line x1={s(0)} y1={sy(-0.8)} x2={s(4.5)} y2={sy(-0.8)} stroke="var(--cad-dim)" strokeWidth={1.2} />
      <text x={s(2.25)} y={sy(-1.05)} textAnchor="middle" fontSize={12.5} fontWeight={800} fill="var(--cad-ink)">
        MẶT SAU BẮC: 4,50 m (TRỤC B ĐÔNG TRÁI — TRỤC A TÂY PHẢI)
      </text>

      <g transform="translate(650, 140)">
        <rect x={0} y={0} width={520} height={360} rx={8} fill="var(--cad-panel)" stroke="var(--cad-border)" strokeWidth={1.3} />
        <text x={20} y={32} fontSize={14} fontWeight={800} fill="var(--cad-accent)">
          GIẢI PHÁP MẶT ĐỨNG SAU V2-A (HƯỚNG BẮC)
        </text>
        <text x={20} y={68} fontSize={12} fill="var(--cad-ink)">
          • Khoang 5 (1,50 m): Cắt ô thông trời T2 (X=0,20..2,30) xuống thẳng Vườn T1
        </text>
        <text x={20} y={98} fontSize={12} fill="var(--cad-ink)">
          • Tầng 1: Lam chắn bão trên Y=2,20 m &amp; cửa WC trệt mở Tây ra vườn
        </text>
        <text x={20} y={128} fontSize={12} fill="var(--cad-ink)">
          • Tầng 2: Sàn lô gia xanh phía Đông (X=2,30..4,30) đón gió Bắc cho PN3
        </text>
        <text x={20} y={158} fontSize={12} fill="var(--cad-ink)">
          • Tầng Tum: Giếng thoáng đứng không đổ sàn mái, thoát khí nóng đối lưu
        </text>
        <text x={20} y={188} fontSize={12} fill="var(--cad-ink)">
          • Bồn nước 1.000 L đặt nâng lên sàn mái kỹ thuật +10,00 m (cột áp 4,30 m)
        </text>
      </g>
    </g>
  );
}

export function Section2DCanvas({
  mode,
  showFurniture,
  showWindSun,
  theme,
}: Section2DCanvasProps): React.ReactElement {
  const isLongitudinal = mode === 'section-aa';
  const viewBox = isLongitudinal ? '-220 -70 2060 1500' : '-330 -70 1560 1500';

  return (
    <svg
      className={`cad-svg cad-theme-${theme}`}
      viewBox={viewBox}
      preserveAspectRatio="xMidYMid meet"
      style={{ width: '100%', height: '100%', maxWidth: '100%', maxHeight: '100%', display: 'block' }}
      role="img"
      aria-label={mode}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <pattern id="hatch-earth" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="16" stroke="var(--cad-ink-muted)" strokeWidth="1.2" opacity="0.4" />
        </pattern>
        <marker id="arrow-wind" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="var(--cad-wind)" />
        </marker>
        <marker id="arrow-sun" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="var(--cad-sun)" />
        </marker>
      </defs>

      {mode === 'section-aa' && renderSectionAA(showFurniture, showWindSun)}
      {mode === 'section-bb' && renderSectionBB(showWindSun)}
      {mode === 'elev-south' && renderElevSouth(showWindSun)}
      {mode === 'elev-north' && renderElevNorth(showWindSun)}
    </svg>
  );
}
