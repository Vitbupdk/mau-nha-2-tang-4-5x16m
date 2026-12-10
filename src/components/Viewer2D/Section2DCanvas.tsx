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
const Z_CUT_BB = HOUSE_SPEC.t2CoreCrossSectionX.cutZ; // 6.92 m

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

  // Open-riser floating stair steps (T1 -> T2, 19 risers in Bay 2 Z=5.00..8.80):
  // Flight 1 (West, dashed behind) rises Right->Left (Z=7.90 -> 5.90)
  // Mid-landing at LEFT (Z=5.00..5.90): West 9h, East 10h (1 straight step)
  // Flight 2 (East, solid) rises Left->Right (Z=5.90 -> 7.90) onto concrete Top Landing (Z=7.90..8.80)
  const buildSectionStairData = (s: typeof s1, baseY: number) => {
    const flight1 = Array.from({ length: s.treadsPerFlight }, (_, i) => {
      const z0 = s.flightZEnd - i * s.treadDepthM;
      const y1 = baseY + (i + 1) * s.riserHeightM;
      return { z0, z1: z0 - s.treadDepthM, y1 };
    });
    const westMidY = baseY + (s.treadsPerFlight + 1) * s.riserHeightM; // 9h
    const eastMidY = baseY + (s.treadsPerFlight + 2) * s.riserHeightM; // 10h
    const flight2 = Array.from({ length: s.treadsPerFlight }, (_, i) => {
      const z0 = s.flightZStart + i * s.treadDepthM;
      const y1 = baseY + (s.treadsPerFlight + 3 + i) * s.riserHeightM; // 11h..18h
      return { z0, z1: z0 + s.treadDepthM, y1 };
    });
    return { flight1, westMidY, eastMidY, flight2, topY: baseY + s.totalRiseM };
  };

  const stair1 = buildSectionStairData(s1, ELEVATIONS.t1.y);
  const stair2 = buildSectionStairData(s2, ELEVATIONS.t2.y);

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
        KT-04 · MẶT CẮT DỌC A–A′ (GIẾNG TRỜI KHOANG 2 · THANG HỞ CỔ · CHIẾU TỚI THỰC)
      </text>
      <text x={s(8.0)} y={sy(11.98)} textAnchor="middle" fontSize={11} fill="var(--cad-ink-muted)">
        Trục dọc 16,00 m: Mặt tiền Nam (trái) → Khoang 2 Thang 19+19 bậc &amp; Chiếu tới BTCT Z=7,90..8,80 + Giếng trời 4,84 m² → Vườn sau &amp; Bồn 1.000L (+9,80 m)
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

      {/* Bay 2 Enlarged Skylight shaft highlight (Z=5.40..7.60) */}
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
        y={sy(9.8)}
        width={s(1.3)}
        height={sy(0.0) - sy(9.8)}
        fill="var(--cad-sky-glass)"
        opacity={0.2}
      />

      {/* T1 Slab (Y=0.00 down to -0.20) */}
      <rect x={s(0.0)} y={sy(0.0)} width={s(16.0)} height={s(0.2)} fill="var(--cad-slab)" stroke="var(--cad-ink)" strokeWidth={1.6} />

      {/* T2 Floor Slab (Y=3.50) driven by SLAB_CUTOUTS — solid top landing at Z=7.90..8.80! */}
      <rect
        x={s(0.0)}
        y={sy(ELEVATIONS.t2.y)}
        width={s(t2StairVoid ? t2StairVoid.z : 5.0)}
        height={s(slabThick)}
        fill="var(--cad-slab)"
        stroke="var(--cad-ink)"
        strokeWidth={1.6}
      />
      <rect
        x={s(t2StairVoid ? t2StairVoid.z + t2StairVoid.d : 7.9)}
        y={sy(ELEVATIONS.t2.y)}
        width={s((t2Bay5Void ? t2Bay5Void.z : 14.5) - (t2StairVoid ? t2StairVoid.z + t2StairVoid.d : 7.9))}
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

      {/* T3 / Tum Floor Slab (Y=6.80) driven by SLAB_CUTOUTS — solid top landing at Z=7.90..8.80! */}
      <rect
        x={s(0.0)}
        y={sy(ELEVATIONS.t3.y)}
        width={s(t3StairVoid ? t3StairVoid.z : 5.0)}
        height={s(slabThick)}
        fill="var(--cad-slab)"
        stroke="var(--cad-ink)"
        strokeWidth={1.6}
      />
      <rect
        x={s(t3StairVoid ? t3StairVoid.z + t3StairVoid.d : 7.9)}
        y={sy(ELEVATIONS.t3.y)}
        width={s(14.5 - (t3StairVoid ? t3StairVoid.z + t3StairVoid.d : 7.9))}
        height={s(slabThick)}
        fill="var(--cad-slab)"
        stroke="var(--cad-ink)"
        strokeWidth={1.6}
      />

      {/* Pergola overhead on T3 Front Terrace (Z=0.20..4.89) */}
      <rect x={s(0.2)} y={sy(9.48)} width={s(4.69)} height={s(0.18)} fill="#92623a" opacity={0.8} stroke="var(--cad-ink)" strokeWidth={1} />
      <rect x={s(0.2)} y={sy(9.48)} width={s(0.14)} height={s(2.68)} fill="#92623a" opacity={0.8} />

      {/* Tum BTCT Roof Slab (Y=9.80) over Bay 2 + Bay 3 (Z=5.00..11.60), cut at SKYLIGHT (Z=5.40..7.60) */}
      <rect x={s(5.0)} y={sy(ELEVATIONS.tumRoof.y)} width={s(SKYLIGHT.zStart - 5.0)} height={s(slabThick)} fill="var(--cad-slab)" stroke="var(--cad-ink)" strokeWidth={1.6} />
      <rect x={s(SKYLIGHT.zEnd)} y={sy(ELEVATIONS.tumRoof.y)} width={s(11.6 - SKYLIGHT.zEnd)} height={s(slabThick)} fill="var(--cad-slab)" stroke="var(--cad-ink)" strokeWidth={1.6} />
      {/* XPS thermal insulation layer on Tum roof */}
      <rect x={s(5.0)} y={sy(9.88)} width={s(SKYLIGHT.zStart - 5.0)} height={s(0.08)} fill="#fbbf24" opacity={0.5} stroke="var(--cad-ink)" strokeWidth={0.8} />
      <rect x={s(SKYLIGHT.zEnd)} y={sy(9.88)} width={s(11.6 - SKYLIGHT.zEnd)} height={s(0.08)} fill="#fbbf24" opacity={0.5} stroke="var(--cad-ink)" strokeWidth={0.8} />

      {/* Elevated Technical Roof Slab in Bay 4 (Y=+9.80 m, Z=12.80..14.50) supporting 1,000L Water Tank */}
      <rect x={s(12.8)} y={sy(ELEVATIONS.tumRoof.y)} width={s(1.7)} height={s(slabThick)} fill="var(--cad-slab)" stroke="var(--cad-ink)" strokeWidth={1.6} />
      <line x1={s(12.85)} y1={sy(6.8)} x2={s(12.85)} y2={sy(9.66)} stroke="var(--cad-ink)" strokeWidth={1.3} strokeDasharray="5 3" />

      {/* Enlarged Skylight Curb (+10.15 m, 2.20 x 2.20 m = 4.84 m2) & Operable Winter-Seal Dampers + Storm Louvers */}
      <rect x={s(SKYLIGHT.zStart - 0.14)} y={sy(ELEVATIONS.skylightGlass.y)} width={s(0.14)} height={s(SKYLIGHT.curbHeightM)} fill="var(--cad-wall-ext)" stroke="var(--cad-ink)" strokeWidth={1.2} />
      <rect x={s(SKYLIGHT.zEnd)} y={sy(ELEVATIONS.skylightGlass.y)} width={s(0.14)} height={s(SKYLIGHT.curbHeightM)} fill="var(--cad-wall-ext)" stroke="var(--cad-ink)" strokeWidth={1.2} />
      {[0, 1, 2].map((i) => (
        <g key={`aa-sky-lv-${i}`}>
          <line x1={s(SKYLIGHT.zStart - 0.14)} y1={sy(9.9 + i * 0.08)} x2={s(SKYLIGHT.zStart)} y2={sy(9.94 + i * 0.08)} stroke="var(--cad-wind)" strokeWidth={2} />
          <line x1={s(SKYLIGHT.zEnd)} y1={sy(9.94 + i * 0.08)} x2={s(SKYLIGHT.zEnd + 0.14)} y2={sy(9.9 + i * 0.08)} stroke="var(--cad-wind)" strokeWidth={2} />
        </g>
      ))}
      <rect x={s(SKYLIGHT.zStart - 0.2)} y={sy(10.22)} width={s(SKYLIGHT.depthZ + 0.4)} height={s(0.07)} fill="var(--cad-glass)" stroke="var(--cad-sky-stroke)" strokeWidth={1.6} />
      <text x={s((SKYLIGHT.zStart + SKYLIGHT.zEnd) / 2)} y={sy(10.45)} textAnchor="middle" fontSize={10} fontWeight={700} fill="var(--cad-sky-stroke)">
        GIẾNG TRỜI 4,84 m² (VAN KÍN MÙA ĐÔNG)
      </text>

      {/* Solar PV Panels tilted 12 deg facing South on Bay 3 Worship Roof (Z=8.80..11.60) */}
      <g>
        <line x1={s(8.95)} y1={sy(ELEVATIONS.solarPv.yMin)} x2={s(11.45)} y2={sy(ELEVATIONS.solarPv.yMax)} stroke="#1d4ed8" strokeWidth={6} strokeLinecap="round" />
        <line x1={s(9.15)} y1={sy(9.88)} x2={s(9.15)} y2={sy(9.98)} stroke="var(--cad-ink)" strokeWidth={2} />
        <line x1={s(11.25)} y1={sy(9.88)} x2={s(11.25)} y2={sy(10.5)} stroke="var(--cad-ink)" strokeWidth={2} />
        <text x={s(10.2)} y={sy(10.75)} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="#1d4ed8">
          PIN NLMT 12° HƯỚNG NAM
        </text>
      </g>

      {/* Laundry translucent sloped canopy roof (Z=11.60..12.80 up to elevated tank slab) */}
      <polygon
        points={`${s(11.6)},${sy(9.65)} ${s(12.8)},${sy(9.48)} ${s(12.8)},${sy(9.55)} ${s(11.6)},${sy(9.72)}`}
        fill="var(--cad-glass)"
        stroke="var(--cad-glass-stroke)"
        strokeWidth={1.4}
      />

      {/* T1/T2/T3 Walls, Parapets & Openings intersecting X_CUT = 2.15 directly from SSOT */}
      {aaCutWalls.map((w) => renderSectionCutWall(w, 'x', X_CUT_AA, 'aa'))}

      {/* Open-Riser Floating Steel-Stringer Oak Stairs T1 -> T2 & T2 -> T3 (19 risers each, Z=5.00..8.80) */}
      {[
        { spec: s1, data: stair1, baseY: ELEVATIONS.t1.y, key: 's1' },
        { spec: s2, data: stair2, baseY: ELEVATIONS.t2.y, key: 's2' },
      ].map(({ spec, data, baseY, key }) => (
        <g key={`aa-${key}`} className="cad-stair-sec">
          {/* Flight 1 (West, dashed behind) rising Right->Left (Z=7.90 -> 5.90) */}
          <line
            x1={s(spec.flightZEnd)}
            y1={sy(baseY + 0.05)}
            x2={s(spec.flightZStart)}
            y2={sy(data.westMidY - 0.1)}
            stroke="#64748b"
            strokeWidth={2.2}
            strokeDasharray="5 3"
          />
          {data.flight1.map((st, idx) => (
            <line
              key={`aa-${key}-f1-${idx}`}
              x1={s(st.z0)}
              y1={sy(st.y1)}
              x2={s(st.z1)}
              y2={sy(st.y1)}
              stroke="var(--cad-ink-muted)"
              strokeWidth={2}
              strokeDasharray="4 3"
            />
          ))}

          {/* Mid-landing at LEFT (Z=5.00..5.90): West half (9h) + East half (10h) */}
          <rect
            x={s(spec.midLandingZStart)}
            y={sy(data.westMidY)}
            width={s(spec.landingLengthM)}
            height={s(0.08)}
            fill="var(--cad-slab)"
            stroke="var(--cad-ink-muted)"
            strokeWidth={1.1}
            strokeDasharray="4 2"
          />
          <rect
            x={s(spec.midLandingZStart)}
            y={sy(data.eastMidY)}
            width={s(spec.landingLengthM)}
            height={s(0.1)}
            fill="var(--cad-slab)"
            stroke="var(--cad-ink)"
            strokeWidth={1.3}
          />

          {/* Flight 2 (East, solid) rising Left->Right (Z=5.90 -> 7.90) onto concrete Top Landing slab (Z=7.90..8.80) */}
          <line
            x1={s(spec.flightZStart)}
            y1={sy(data.eastMidY + spec.riserHeightM - 0.12)}
            x2={s(spec.flightZEnd)}
            y2={sy(data.topY - 0.12)}
            stroke="#475569"
            strokeWidth={3}
          />
          {data.flight2.map((st, idx) => (
            <line
              key={`aa-${key}-f2-${idx}`}
              x1={s(st.z0)}
              y1={sy(st.y1)}
              x2={s(st.z1)}
              y2={sy(st.y1)}
              stroke="var(--cad-ink)"
              strokeWidth={2.6}
            />
          ))}
        </g>
      ))}

      {/* Optional simplified section furniture (V2-B positions) */}
      {showFurniture && (
        <g opacity={0.8} fill="var(--cad-furn-fill)" stroke="var(--cad-furn-stroke)" strokeWidth={1.2}>
          <rect x={s(0.12)} y={sy(1.08)} width={s(1.26)} height={s(1.08)} rx={8} />
          <rect x={s(1.95)} y={sy(0.78)} width={s(2.45)} height={s(0.78)} rx={3} />
          <rect x={s(5.4)} y={sy(0.25)} width={s(2.2)} height={s(0.25)} fill="var(--cad-plant-fill)" stroke="var(--cad-plant-stroke)" />
          <rect x={s(9.3)} y={sy(0.75)} width={s(1.8)} height={s(0.75)} />
          <rect x={s(12.38)} y={sy(0.85)} width={s(2.0)} height={s(0.85)} fill="var(--cad-kitchen-fill)" />
          <rect x={s(1.65)} y={sy(4.05)} width={s(1.8)} height={s(0.55)} rx={2} />
          <rect x={s(9.6)} y={sy(4.02)} width={s(1.88)} height={s(0.52)} rx={2} />
          <rect x={s(11.85)} y={sy(5.25)} width={s(2.0)} height={s(1.75)} rx={2} />
          <rect x={s(1.75)} y={sy(7.52)} width={s(1.2)} height={s(0.72)} />
          <rect x={s(10.85)} y={sy(8.07)} width={s(0.6)} height={s(1.27)} fill="var(--cad-altar-fill)" />
          <rect x={s(11.85)} y={sy(7.65)} width={s(1.35)} height={s(0.85)} />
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
      <text x={s(13.25)} y={sy(11.58)} textAnchor="middle" fontSize={10} fontWeight={800} fill="var(--cad-accent)">
        Bồn 1.000L
      </text>
      <text x={s(13.25)} y={sy(11.39)} textAnchor="middle" fontSize={9.5} fontWeight={700} fill="var(--cad-accent)">
        (+9,80m · áp 4,20m)
      </text>

      {/* Room labels in Section */}
      <g fontSize={10.5} fontWeight={700} fill="var(--cad-ink)" textAnchor="middle">
        <text x={s(0.75)} y={sy(1.7)}>Hiên xe</text>
        <text x={s(3.25)} y={sy(1.7)}>Phòng khách</text>
        <text x={s(6.9)} y={sy(0.95)}>Thang hở &amp; Vườn</text>
        <text x={s(10.2)} y={sy(1.7)}>Phòng ăn</text>
        <text x={s(13.05)} y={sy(1.7)}>Bếp mở</text>
        <text x={s(15.2)} y={sy(1.35)}>Vườn sau</text>

        <text x={s(0.55)} y={sy(5.2)}>Ban công</text>
        <text x={s(3.05)} y={sy(5.2)}>Ngủ chính</text>
        <text x={s(6.9)} y={sy(4.45)}>Thang hở 19 bậc</text>
        <text x={s(8.35)} y={sy(3.85)} fontSize={9} fill="var(--cad-accent)">Chiếu tới</text>
        <text x={s(10.2)} y={sy(5.2)}>Ngủ 2</text>
        <text x={s(13.05)} y={sy(6.05)}>Ngủ 3</text>
        <text x={s(15.2)} y={sy(5.2)} fill="var(--cad-sky-stroke)">Thông trời</text>

        <text x={s(2.5)} y={sy(8.15)}>Sân thượng xanh</text>
        <text x={s(6.5)} y={sy(8.45)}>Giếng trời</text>
        <text x={s(8.35)} y={sy(7.15)} fontSize={9} fill="var(--cad-accent)">Chiếu tới</text>
        <text x={s(10.2)} y={sy(8.45)}>Phòng thờ</text>
        <text x={s(13.05)} y={sy(8.65)}>Giặt phơi</text>
        <text x={s(15.2)} y={sy(8.45)} fill="var(--cad-wind)">Giếng hở</text>
      </g>

      {/* Wind stack-effect & sun rays */}
      {showWindSun && (
        <g>
          <path
            d={`M ${s(-0.4)} ${sy(1.2)} C ${s(2.6)} ${sy(1.2)}, ${s(5.8)} ${sy(1.6)}, ${s(6.5)} ${sy(6.2)} L ${s(6.5)} ${sy(9.7)}`}
            fill="none"
            stroke="var(--cad-wind)"
            strokeWidth={2.8}
            strokeDasharray="10 6"
            markerEnd="url(#arrow-wind)"
          />
          <path
            d={`M ${s(15.15)} ${sy(2.6)} C ${s(15.15)} ${sy(5.2)}, ${s(15.15)} ${sy(8.2)}, ${s(15.15)} ${sy(10.3)}`}
            fill="none"
            stroke="var(--cad-wind)"
            strokeWidth={2.5}
            strokeDasharray="8 5"
            markerEnd="url(#arrow-wind)"
          />
          <path d={`M ${s(5.4)} ${sy(9.96)} L ${s(4.6)} ${sy(10.22)}`} stroke="var(--cad-wind)" strokeWidth={2.2} markerEnd="url(#arrow-wind)" />
          <path d={`M ${s(7.6)} ${sy(9.96)} L ${s(8.25)} ${sy(10.22)}`} stroke="var(--cad-wind)" strokeWidth={2.2} markerEnd="url(#arrow-wind)" />
          <line x1={s(6.1)} y1={sy(11.1)} x2={s(8.9)} y2={sy(10.15)} stroke="var(--cad-sun)" strokeWidth={2.2} markerEnd="url(#arrow-sun)" />
          <line x1={s(-0.8)} y1={sy(6.6)} x2={s(0.2)} y2={sy(5.3)} stroke="var(--cad-sun)" strokeWidth={2.2} markerEnd="url(#arrow-sun)" />
        </g>
      )}

      {/* Left Elevation Callouts */}
      {renderElevationMarker(s(-0.2), ELEVATIONS.sidewalk.y, 'Vỉa hè', 'left', 34)}
      {renderElevationMarker(s(-0.2), ELEVATIONS.t1.y, 'Sàn T1', 'left', -6)}
      {renderElevationMarker(s(-0.2), ELEVATIONS.t2.y, 'Sàn T2', 'left')}
      {renderElevationMarker(s(-0.2), ELEVATIONS.t3.y, 'Sàn Tum', 'left')}
      {renderElevationMarker(s(-0.2), ELEVATIONS.tumRoof.y, 'Mái Tum', 'left', 12)}
      {renderElevationMarker(s(-0.2), ELEVATIONS.skylightGlass.y, 'Đỉnh giếng trời', 'left', -26)}

      {/* Right Floor-to-Floor Height Chain */}
      <g>
        <line x1={s(16.55)} y1={sy(0.0)} x2={s(16.55)} y2={sy(9.8)} stroke="var(--cad-dim)" strokeWidth={1.2} />
        {[
          { y0: 0.0, y1: 3.5, label: '3,50 m' },
          { y0: 3.5, y1: 6.8, label: '3,30 m' },
          { y0: 6.8, y1: 9.8, label: '3,00 m' },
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
        <line x1={s(16.55) - 5} y1={sy(9.8) + 5} x2={s(16.55) + 5} y2={sy(9.8) - 5} stroke="var(--cad-dim)" strokeWidth={1.8} />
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

      <rect x={s(-1.6)} y={sy(9.8)} width={s(1.6)} height={s(10.0)} fill="none" stroke="var(--cad-grid)" strokeWidth={1.2} strokeDasharray="8 6" />
      <text x={s(-0.8)} y={sy(5.0)} textAnchor="middle" fontSize={10.5} fill="var(--cad-ink-muted)">Nhà kề Tây</text>
      <rect x={s(4.5)} y={sy(9.8)} width={s(1.6)} height={s(10.0)} fill="none" stroke="var(--cad-grid)" strokeWidth={1.2} strokeDasharray="8 6" />
      <text x={s(5.3)} y={sy(5.0)} textAnchor="middle" fontSize={10.5} fill="var(--cad-ink-muted)">Nhà kề Đông</text>

      {/* Enlarged Skylight vertical stack shaft (X=0.45..2.65, width 2.20m) */}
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

      {/* T2 Slab Y=3.50 (open at stairwell X=0.20..2.05, walkable landing X=2.05..3.04, East wet zone X=3.15..4.30) */}
      <rect x={s(2.05)} y={sy(ELEVATIONS.t2.y)} width={s(2.25)} height={s(0.14)} fill="var(--cad-slab)" stroke="var(--cad-ink)" strokeWidth={1.5} />
      {/* Glass guardrail along T2 central landing edge X=2.05 */}
      <line x1={s(2.05)} y1={sy(3.5)} x2={s(2.05)} y2={sy(4.55)} stroke="var(--cad-glass-stroke)" strokeWidth={3} />

      {/* T3 Slab Y=6.80 (open at stairwell & skylight X=0.20..2.65, solid Tum Hall X=2.65..4.30) */}
      <rect x={s(2.65)} y={sy(ELEVATIONS.t3.y)} width={s(1.65)} height={s(0.14)} fill="var(--cad-slab)" stroke="var(--cad-ink)" strokeWidth={1.5} />
      <line x1={s(2.65)} y1={sy(6.8)} x2={s(2.65)} y2={sy(7.85)} stroke="var(--cad-glass-stroke)" strokeWidth={2.5} />

      {/* Tum Roof Slab Y=9.80 (open at skylight X=0.45..2.65) */}
      <rect x={s(0.0)} y={sy(ELEVATIONS.tumRoof.y)} width={s(SKYLIGHT.xStart)} height={s(0.14)} fill="var(--cad-slab)" stroke="var(--cad-ink)" strokeWidth={1.5} />
      <rect x={s(SKYLIGHT.xEnd)} y={sy(ELEVATIONS.tumRoof.y)} width={s(4.5 - SKYLIGHT.xEnd)} height={s(0.14)} fill="var(--cad-slab)" stroke="var(--cad-ink)" strokeWidth={1.5} />

      {/* Skylight Curb +10.15 m (X=0.45..2.65) */}
      <rect x={s(SKYLIGHT.xStart - 0.14)} y={sy(ELEVATIONS.skylightGlass.y)} width={s(0.14)} height={s(SKYLIGHT.curbHeightM)} fill="var(--cad-wall-ext)" stroke="var(--cad-ink)" strokeWidth={1.2} />
      <rect x={s(SKYLIGHT.xEnd)} y={sy(ELEVATIONS.skylightGlass.y)} width={s(0.14)} height={s(SKYLIGHT.curbHeightM)} fill="var(--cad-wall-ext)" stroke="var(--cad-ink)" strokeWidth={1.2} />
      <rect x={s(SKYLIGHT.xStart - 0.2)} y={sy(10.22)} width={s(SKYLIGHT.widthX + 0.4)} height={s(0.07)} fill="var(--cad-glass)" stroke="var(--cad-sky-stroke)" strokeWidth={1.6} />

      {/* Exterior & Partition Walls intersecting Z_CUT = 6.92 directly from SSOT */}
      {bbCutWalls.map((w) => renderSectionCutWall(w, 'z', Z_CUT_BB, 'bb'))}

      {/* Open-Riser Floating Stair Silhouettes (West 0.90 + glass 0.05 + East 0.90) */}
      {[0, 3.5].map((baseFloorY, fIdx) => {
        const rise = fIdx === 0 ? 3.5 : 3.3;
        const midY = baseFloorY + rise * 0.5;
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

      {/* T2 Dry Lavabo / Enclosed WC fixture hint at Z=6.92 (X=3.15..4.30) */}
      <rect x={s(3.72)} y={sy(4.32)} width={s(0.54)} height={s(0.82)} fill="var(--cad-wet)" stroke="var(--cad-ink)" strokeWidth={1.1} />
      <text x={s(3.72)} y={sy(5.35)} textAnchor="middle" fontSize={10} fontWeight={700} fill="var(--cad-ink)">
        Lavabo / WC T2
      </text>
      <text x={s(2.55)} y={sy(5.35)} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="var(--cad-ink)">
        Sảnh T2
      </text>
      <text x={s(3.48)} y={sy(1.8)} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="var(--cad-ink)">
        Lối đi Đông 1,65m
      </text>
      <text x={s(3.48)} y={sy(8.3)} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="var(--cad-ink)">
        Sảnh Tum
      </text>

      {showWindSun && (
        <path
          d={`M ${s(2.8)} ${sy(1.2)} C ${s(2.3)} ${sy(2.8)}, ${s(1.6)} ${sy(4.6)}, ${s(1.55)} ${sy(9.9)}`}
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
      {renderElevationMarker(s(-0.3), ELEVATIONS.tumRoof.y, 'Mái Tum', 'left', 12)}
      {renderElevationMarker(s(-0.3), ELEVATIONS.skylightGlass.y, 'Đỉnh mái kính', 'left', -26)}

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
          • Khu Đông T2 (1,15 m): WC chung 1,80m (đấu lưng WC Master) + Lavabo khô 0,74m + Lối rẽ 1,15m
        </text>
        <text x={20} y={228} fontSize={12} fontWeight={700} fill="var(--cad-sky-stroke)">
          • Giếng trời mở rộng 2,20 × 2,20 m (4,84 m²) chiếu thẳng xuống vườn T1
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

      <rect x={s(-1.6)} y={sy(9.8)} width={s(1.6)} height={s(10.0)} fill="none" stroke="var(--cad-grid)" strokeWidth={1.2} strokeDasharray="8 6" />
      <rect x={s(4.5)} y={sy(9.8)} width={s(1.6)} height={s(10.0)} fill="none" stroke="var(--cad-grid)" strokeWidth={1.2} strokeDasharray="8 6" />
      <line x1={s(-1.6)} y1={sy(-0.2)} x2={s(6.1)} y2={sy(-0.2)} stroke="var(--cad-ink)" strokeWidth={2.2} />

      {/* Background roof silhouette: Solar PV + Enlarged 2.20m Skylight Peak */}
      <rect x={s(0.45)} y={sy(ELEVATIONS.solarPv.yMax)} width={s(3.6)} height={s(0.5)} fill="#1e3a8a" stroke="var(--cad-ink)" strokeWidth={1.2} />
      <rect x={s(SKYLIGHT.xStart)} y={sy(ELEVATIONS.skylightGlass.y)} width={s(SKYLIGHT.widthX)} height={s(SKYLIGHT.curbHeightM)} fill="var(--cad-sky-glass)" stroke="var(--cad-sky-stroke)" strokeWidth={1.2} />

      <rect x={s(0.0)} y={sy(6.8)} width={s(4.5)} height={s(6.8)} fill="#f5f0e6" stroke="var(--cad-ink)" strokeWidth={1.8} />

      <rect x={s(0.25)} y={sy(3.2)} width={s(4.0)} height={s(3.2)} fill="var(--cad-paper)" stroke="var(--cad-ink)" strokeWidth={1.4} />
      <rect x={s(0.45)} y={sy(3.0)} width={s(3.6)} height={s(3.0)} fill="var(--cad-glass)" opacity={0.45} stroke="var(--cad-glass-stroke)" strokeWidth={1.2} />
      {[1.35, 2.25, 3.15].map((mx, i) => (
        <line key={`es-mull-${i}`} x1={s(mx)} y1={sy(3.0)} x2={s(mx)} y2={sy(0.0)} stroke="var(--cad-glass-stroke)" strokeWidth={1.4} />
      ))}
      <rect x={s(3.55)} y={sy(0.55)} width={s(0.65)} height={s(0.55)} fill="var(--cad-plant-fill)" stroke="var(--cad-plant-stroke)" strokeWidth={1.3} />

      <path
        d={`M ${s(0.3)} ${sy(3.5)} L ${s(0.3)} ${sy(5.35)} A ${s(1.95)} ${s(1.3)} 0 0 1 ${s(4.2)} ${sy(5.35)} L ${s(4.2)} ${sy(3.5)} Z`}
        fill="var(--cad-paper)"
        stroke="var(--cad-ink)"
        strokeWidth={1.6}
      />
      <rect x={s(1.0)} y={sy(6.0)} width={s(2.5)} height={s(2.5)} fill="var(--cad-glass)" opacity={0.4} stroke="var(--cad-glass-stroke)" strokeWidth={1.1} />

      {Array.from({ length: 8 }).map((_, i) => (
        <rect
          key={`es-louver-${i}`}
          x={s(0.38 + i * 0.16)}
          y={sy(6.25)}
          width={s(0.06)}
          height={s(2.7)}
          fill="#92623a"
          stroke="#5c3d22"
          strokeWidth={0.7}
        />
      ))}

      <rect x={s(0.25)} y={sy(4.55)} width={s(4.0)} height={s(1.05)} fill="var(--cad-glass)" opacity={0.3} stroke="var(--cad-ink)" strokeWidth={1.2} />
      <rect x={s(0.35)} y={sy(4.68)} width={s(3.8)} height={s(0.35)} rx={3} fill="var(--cad-plant-fill)" stroke="var(--cad-plant-stroke)" strokeWidth={1.2} />
      {[0.6, 1.1, 1.8, 2.6, 3.3, 3.85].map((vx, i) => (
        <path
          key={`es-vine-${i}`}
          d={`M ${s(vx)} ${sy(4.33)} Q ${s(vx - 0.08)} ${sy(3.85)} ${s(vx + 0.04)} ${sy(3.45)}`}
          fill="none"
          stroke="var(--cad-plant-stroke)"
          strokeWidth={2.4}
        />
      ))}

      <rect x={s(0.0)} y={sy(7.85)} width={s(4.5)} height={s(1.05)} fill="#f5f0e6" stroke="var(--cad-ink)" strokeWidth={1.6} />
      <rect x={s(0.25)} y={sy(8.1)} width={s(4.0)} height={s(0.35)} fill="var(--cad-plant-fill)" stroke="var(--cad-plant-stroke)" strokeWidth={1.2} />
      <rect x={s(0.2)} y={sy(9.65)} width={s(3.0)} height={s(1.75)} fill="#ede6d9" stroke="var(--cad-ink)" strokeWidth={1.1} opacity={0.7} />
      <rect x={s(0.1)} y={sy(9.5)} width={s(0.18)} height={s(1.6)} fill="#92623a" stroke="var(--cad-ink)" strokeWidth={1} />
      <rect x={s(4.22)} y={sy(9.5)} width={s(0.18)} height={s(1.6)} fill="#92623a" stroke="var(--cad-ink)" strokeWidth={1} />
      <rect x={s(0.0)} y={sy(9.65)} width={s(4.5)} height={s(0.2)} fill="#92623a" stroke="var(--cad-ink)" strokeWidth={1.2} />

      {showWindSun && (
        <g>
          {[0, 1, 2].map((i) => (
            <line
              key={`es-sun-${i}`}
              x1={s(-1.1 + i * 0.45)}
              y1={sy(8.3 - i * 0.6)}
              x2={s(0.35)}
              y2={sy(6.0 - i * 0.6)}
              stroke="var(--cad-sun)"
              strokeWidth={2.2}
              markerEnd="url(#arrow-sun)"
            />
          ))}
          <text x={s(-0.85)} y={sy(8.7)} fontSize={10.5} fontWeight={700} fill="var(--cad-sun)">
            Nắng Tây–Nam
          </text>
        </g>
      )}

      {renderElevationMarker(s(-0.2), ELEVATIONS.sidewalk.y, 'Vỉa hè', 'left', 34)}
      {renderElevationMarker(s(-0.2), ELEVATIONS.t1.y, 'Nền T1', 'left', -6)}
      {renderElevationMarker(s(-0.2), ELEVATIONS.t2.y, 'Sàn T2', 'left')}
      {renderElevationMarker(s(-0.2), ELEVATIONS.t3.y, 'Sân thượng', 'left')}
      {renderElevationMarker(s(-0.2), ELEVATIONS.tumRoof.y, 'Mái Tum', 'left', 12)}
      {renderElevationMarker(s(-0.2), ELEVATIONS.skylightGlass.y, 'Giếng trời', 'left', -26)}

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
          • Tầng 1: Hiên lùi 1,50 m che nắng mưa, đậu 2 xe máy gọn gàng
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
          • Mái: Giàn pin NLMT 12° (Khoang 3) + giếng trời 4,84 m² tại +10,15 m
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
        Trục B Đông (trái) → Trục A Tây (phải) · Lam bão tường hậu – Ô thông trời Khoang 5 – Bồn 1.000L nâng +9,80 m
      </text>

      <rect x={s(-1.6)} y={sy(9.8)} width={s(1.6)} height={s(10.0)} fill="none" stroke="var(--cad-grid)" strokeWidth={1.2} strokeDasharray="8 6" />
      <rect x={s(4.5)} y={sy(9.8)} width={s(1.6)} height={s(10.0)} fill="none" stroke="var(--cad-grid)" strokeWidth={1.2} strokeDasharray="8 6" />
      <line x1={s(-1.6)} y1={sy(-0.2)} x2={s(6.1)} y2={sy(-0.2)} stroke="var(--cad-ink)" strokeWidth={2.2} />

      <rect x={s(0.0)} y={sy(9.8)} width={s(4.5)} height={s(3.0)} fill="var(--cad-paper)" stroke="var(--cad-grid)" strokeWidth={1.2} strokeDasharray="6 4" />
      <rect x={nx(SKYLIGHT.xEnd)} y={sy(ELEVATIONS.skylightGlass.y)} width={s(SKYLIGHT.widthX)} height={s(SKYLIGHT.curbHeightM)} fill="var(--cad-sky-glass)" stroke="var(--cad-sky-stroke)" strokeWidth={1.2} />

      {/* T1 Rear Wall (solid up to Y=2.20m, storm louvers above Y=2.20m over Garden X=0.20..2.70) */}
      <rect x={s(0.0)} y={sy(3.5)} width={s(4.5)} height={s(3.5)} fill="#f1f5f9" stroke="var(--cad-ink)" strokeWidth={1.6} />
      {/* Ground WC louver window East-North (X=3.25..3.90 => nx=0.60..1.25) */}
      <rect x={nx(3.9)} y={sy(2.6)} width={s(0.65)} height={s(0.75)} fill="var(--cad-glass)" stroke="var(--cad-ink)" strokeWidth={1.3} />
      <text x={nx(3.55)} y={sy(1.45)} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="var(--cad-ink)">
        WC Trệt
      </text>
      {/* Storm louvers above Y=2.20m (X=0.35..2.65 => nx=1.85..4.15) */}
      <rect x={nx(2.65)} y={sy(3.25)} width={s(2.3)} height={s(1.05)} fill="var(--cad-outdoor)" stroke="var(--cad-wind)" strokeWidth={1.3} />
      {[0, 1, 2, 3].map((idx) => (
        <line
          key={`en-lv-${idx}`}
          x1={nx(2.6)}
          y1={sy(2.38 + idx * 0.22)}
          x2={nx(0.4)}
          y2={sy(2.38 + idx * 0.22)}
          stroke="var(--cad-wind)"
          strokeWidth={1.5}
        />
      ))}
      <text x={nx(1.5)} y={sy(1.55)} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="var(--cad-plant-stroke)">
        Lam bão Y &gt; 2,20 m &amp; Vườn sau
      </text>

      {/* T2 Rear Green Loggia (Walkable East X=2.30..4.30 => nx=0.20..2.20, Open-to-sky void West X=0.20..2.30 => nx=2.20..4.30) */}
      <rect x={s(0.0)} y={sy(6.8)} width={s(4.5)} height={s(3.3)} fill="#f5f0e6" stroke="var(--cad-ink)" strokeWidth={1.8} />
      <rect x={s(0.2)} y={sy(6.6)} width={s(4.1)} height={s(2.05)} fill="var(--cad-paper)" stroke="var(--cad-ink)" strokeWidth={1.3} />
      {/* PN3 sliding glass door recessed (X=1.35..3.55 => nx=0.95..3.15) */}
      <rect x={nx(3.55)} y={sy(6.05)} width={s(2.2)} height={s(2.55)} fill="var(--cad-glass)" opacity={0.45} stroke="var(--cad-glass-stroke)" strokeWidth={1.2} />
      {/* East walkable loggia railing + planter (X=2.30..4.30 => nx=0.20..2.20) */}
      <rect x={nx(4.3)} y={sy(4.55)} width={s(2.0)} height={s(1.05)} fill="var(--cad-glass)" opacity={0.3} stroke="var(--cad-ink)" strokeWidth={1.2} />
      <rect x={nx(4.25)} y={sy(4.7)} width={s(1.85)} height={s(0.35)} fill="var(--cad-plant-fill)" stroke="var(--cad-plant-stroke)" strokeWidth={1.2} />
      {/* West open-to-sky garden void indicator (X=0.20..2.30 => nx=2.20..4.30) */}
      <rect x={nx(2.3)} y={sy(4.55)} width={s(2.1)} height={s(1.05)} fill="var(--cad-sky-glass)" opacity={0.35} stroke="var(--cad-sky-stroke)" strokeWidth={1.3} strokeDasharray="5 4" />
      <text x={nx(1.25)} y={sy(4.1)} textAnchor="middle" fontSize={9.5} fontWeight={700} fill="var(--cad-sky-stroke)">
        Ô thông trời T1
      </text>
      <text x={s(2.25)} y={sy(6.35)} textAnchor="middle" fontSize={11} fontWeight={700} fill="var(--cad-ink)">
        Lô gia xanh sau PN3 &amp; Ô thông trời
      </text>

      {/* T3 Open Vertical Airflow Shaft & Elevated 1000L Water Tank at Y = +9.80 m */}
      <rect x={s(0.0)} y={sy(9.8)} width={s(0.2)} height={s(3.0)} fill="var(--cad-wall-ext)" stroke="var(--cad-ink)" strokeWidth={1.4} />
      <rect x={s(4.3)} y={sy(9.8)} width={s(0.2)} height={s(3.0)} fill="var(--cad-wall-ext)" stroke="var(--cad-ink)" strokeWidth={1.4} />
      <line x1={s(0.2)} y1={sy(6.8)} x2={s(4.3)} y2={sy(9.66)} stroke="var(--cad-grid)" strokeWidth={1} strokeDasharray="6 5" />
      <line x1={s(4.3)} y1={sy(6.8)} x2={s(0.2)} y2={sy(9.66)} stroke="var(--cad-grid)" strokeWidth={1} strokeDasharray="6 5" />

      {/* Elevated technical roof slab + 1,000L Water Tank at Y=+9.80..+11.25 m */}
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
      <text x={nx(3.45)} y={sy(11.45)} textAnchor="middle" fontSize={10} fontWeight={800} fill="var(--cad-accent)">
        Bồn 1.000L (+9,80 m)
      </text>
      <text x={s(2.4)} y={sy(8.3)} textAnchor="middle" fontSize={11} fontWeight={700} fill="var(--cad-wind)">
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
          • Bồn nước 1.000 L đặt nâng lên sàn mái kỹ thuật +9,80 m (cột áp 4,20 m)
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
