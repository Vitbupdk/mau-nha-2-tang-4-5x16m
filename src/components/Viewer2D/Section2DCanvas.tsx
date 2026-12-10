import React from 'react';
import {
  BAYS,
  ELEVATIONS,
  HOUSE_SPEC,
  SKYLIGHT,
  STAIRS,
} from '../../data/houseSpec';

export type SectionMode = 'section-aa' | 'section-bb' | 'elev-south' | 'elev-north';

export interface Section2DCanvasProps {
  mode: SectionMode;
  showFurniture: boolean;
  showWindSun: boolean;
  theme: 'light' | 'dark';
}

const SCALE = 100; // 1 m = 100 SVG units
const TOP_Y_M = 11.5;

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
  stepYPx = 0
): React.ReactElement {
  const y0 = sy(elevM);
  const y = y0 + stepYPx;
  const dir = align === 'left' ? -1 : 1;
  const bendX = xSvg + dir * 16;
  const flagEnd = xSvg + dir * 96;
  return (
    <g key={`elev-${label}-${elevM}`}>
      {/* Horizontal or stepped dogleg leader */}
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
      {/* Triangle level symbol */}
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
  const cs = HOUSE_SPEC.t2CoreCrossSectionX;
  const s1 = STAIRS.t1ToT2;
  const s2 = STAIRS.t2ToT3;
  const slabThick = 0.14;

  // T1 stair steps (10 steps up to landing at Y=1.88, 10 steps returning to Y=3.60)
  const t1StepsFirst = Array.from({ length: s1.treadsPerFlight }, (_, i) => {
    const z0 = s1.zStart + i * s1.treadDepthM;
    const y0 = i * s1.riserHeightM;
    const y1 = (i + 1) * s1.riserHeightM;
    return { z0, z1: z0 + s1.treadDepthM, y0, y1 };
  });
  const t1LandingY = (s1.treadsPerFlight + 1) * s1.riserHeightM; // ~1.885m
  const t1StepsSecond = Array.from({ length: s1.treadsPerFlight }, (_, i) => {
    const z0 = s1.zStart + s1.treadsLengthM - i * s1.treadDepthM;
    const y0 = t1LandingY + i * s1.riserHeightM;
    const y1 = t1LandingY + (i + 1) * s1.riserHeightM;
    return { z0, z1: z0 - s1.treadDepthM, y0, y1 };
  });

  // T2 stair steps (9 steps up to landing, 9 steps returning to Y=7.00)
  const t2StepsFirst = Array.from({ length: s2.treadsPerFlight }, (_, i) => {
    const z0 = s2.zStart + i * s2.treadDepthM;
    const y0 = 3.6 + i * s2.riserHeightM;
    const y1 = 3.6 + (i + 1) * s2.riserHeightM;
    return { z0, z1: z0 + s2.treadDepthM, y0, y1 };
  });
  const t2LandingY = 3.6 + (s2.treadsPerFlight + 1) * s2.riserHeightM; // ~5.39m
  const t2StepsSecond = Array.from({ length: s2.treadsPerFlight }, (_, i) => {
    const z0 = s2.zStart + s2.treadsLengthM - i * s2.treadDepthM;
    const y0 = t2LandingY + i * s2.riserHeightM;
    const y1 = t2LandingY + (i + 1) * s2.riserHeightM;
    return { z0, z1: z0 - s2.treadDepthM, y0, y1 };
  });

  const zGrid = [
    { label: '1', z: 0.0 },
    { label: '2', z: 5.1 },
    { label: '3', z: 8.1 },
    { label: '4', z: 11.5 },
    { label: '5', z: 14.5 },
    { label: '6', z: 16.0 },
  ];

  return (
    <g>
      {/* Header badge */}
      <text x={s(8.0)} y={sy(11.75)} textAnchor="middle" fontSize={16} fontWeight={800} fill="var(--cad-ink)">
        KT-04 · MẶT CẮT DỌC A–A′ (CẮT QUA LÕI THANG &amp; GIẾNG TRỜI)
      </text>
      <text x={s(8.0)} y={sy(11.45)} textAnchor="middle" fontSize={11} fill="var(--cad-ink-muted)">
        Trục dọc 16,00 m: Mặt tiền Nam (trái) → Sân sau &amp; Giếng thoáng Bắc (phải) · Thang 21 + 19 bậc thẳng
      </text>

      {/* Grid lines 1..6 */}
      {zGrid.map((g) => (
        <g key={`aa-grid-${g.label}`}>
          <line
            x1={s(g.z)}
            y1={sy(11.0)}
            x2={s(g.z)}
            y2={sy(-0.7)}
            stroke="var(--cad-grid)"
            strokeWidth={0.9}
            strokeDasharray="10 5 2 5"
          />
          <circle cx={s(g.z)} cy={sy(11.15)} r={15} fill="var(--cad-paper)" stroke="var(--cad-dim)" strokeWidth={1.2} />
          <text x={s(g.z)} y={sy(11.15) + 4} textAnchor="middle" fontSize={12} fontWeight={700} fill="var(--cad-ink)">
            {g.label}
          </text>
        </g>
      ))}

      {/* Earth & Sidewalk */}
      <rect x={s(-1.0)} y={sy(-0.2)} width={s(17.8)} height={s(0.45)} fill="url(#hatch-earth)" opacity={0.6} />
      <line x1={s(-1.0)} y1={sy(-0.2)} x2={s(0.0)} y2={sy(-0.2)} stroke="var(--cad-ink)" strokeWidth={2.2} />

      {/* Skylight shaft vertical highlight (Z=8.50..10.50) */}
      <rect
        x={s(SKYLIGHT.zStart)}
        y={sy(ELEVATIONS.skylightGlass.y)}
        width={s(SKYLIGHT.depthZ)}
        height={sy(0.0) - sy(ELEVATIONS.skylightGlass.y)}
        fill="var(--cad-sky-glass)"
        opacity={0.22}
      />

      {/* Ground plinth & T1 Slab (Y=0.00 down to -0.20) */}
      <rect x={s(0.0)} y={sy(0.0)} width={s(16.0)} height={s(0.2)} fill="var(--cad-slab)" stroke="var(--cad-ink)" strokeWidth={1.6} />

      {/* T2 Floor Slab (Y=3.60) - void at stair & skylight Z=8.10..10.60 */}
      <rect x={s(0.0)} y={sy(3.6)} width={s(8.1)} height={s(slabThick)} fill="var(--cad-slab)" stroke="var(--cad-ink)" strokeWidth={1.6} />
      <rect x={s(10.6)} y={sy(3.6)} width={s(5.4)} height={s(slabThick)} fill="var(--cad-slab)" stroke="var(--cad-ink)" strokeWidth={1.6} />
      {/* Balcony arch apron at Z=0..1.20 */}
      <rect x={s(0.0)} y={sy(4.65)} width={s(0.15)} height={s(1.05)} fill="var(--cad-wall-ext)" stroke="var(--cad-ink)" strokeWidth={1.2} />
      {/* Rear Loggia parapet at Z=15.85..16.00 */}
      <rect x={s(15.85)} y={sy(4.65)} width={s(0.15)} height={s(1.05)} fill="var(--cad-wall-ext)" stroke="var(--cad-ink)" strokeWidth={1.2} />

      {/* T3 / Tum Floor Slab (Y=7.00) - built up to Z=14.50, void at stair Z=8.10..10.35, open shaft Z=14.50..16.00 */}
      <rect x={s(0.0)} y={sy(7.0)} width={s(8.1)} height={s(slabThick)} fill="var(--cad-slab)" stroke="var(--cad-ink)" strokeWidth={1.6} />
      <rect x={s(10.35)} y={sy(7.0)} width={s(4.15)} height={s(slabThick)} fill="var(--cad-slab)" stroke="var(--cad-ink)" strokeWidth={1.6} />
      {/* Front terrace parapet Z=0..0.15, rear shaft railing Z=14.40..14.50 */}
      <rect x={s(0.0)} y={sy(8.05)} width={s(0.15)} height={s(1.05)} fill="var(--cad-wall-ext)" stroke="var(--cad-ink)" strokeWidth={1.2} />
      <rect x={s(14.4)} y={sy(8.05)} width={s(0.1)} height={s(1.05)} fill="var(--cad-wall-int)" stroke="var(--cad-ink)" strokeWidth={1.1} />

      {/* Pergola overhead on T3 Front Terrace (Z=0.20..5.10) */}
      <rect x={s(0.2)} y={sy(9.65)} width={s(4.9)} height={s(0.18)} fill="#92623a" opacity={0.8} stroke="var(--cad-ink)" strokeWidth={1} />
      <rect x={s(0.2)} y={sy(9.65)} width={s(0.14)} height={s(2.65)} fill="#92623a" opacity={0.8} />

      {/* Tum BTCT Roof Slab (Y=10.00) over Worship + Stair Core (Z=5.10..11.50), cut at Skylight Z=8.50..10.50 */}
      <rect x={s(5.1)} y={sy(10.0)} width={s(3.4)} height={s(slabThick)} fill="var(--cad-slab)" stroke="var(--cad-ink)" strokeWidth={1.6} />
      <rect x={s(10.5)} y={sy(10.0)} width={s(1.0)} height={s(slabThick)} fill="var(--cad-slab)" stroke="var(--cad-ink)" strokeWidth={1.6} />
      {/* XPS / Gạch mát roof thermal insulation layer on top of Tum roof */}
      <rect x={s(5.1)} y={sy(10.08)} width={s(3.4)} height={s(0.08)} fill="#fbbf24" opacity={0.5} stroke="var(--cad-ink)" strokeWidth={0.8} />
      <rect x={s(10.5)} y={sy(10.08)} width={s(1.0)} height={s(0.08)} fill="#fbbf24" opacity={0.5} stroke="var(--cad-ink)" strokeWidth={0.8} />

      {/* Skylight Curb (+10.35 m) & Hot-air Exhaust Louvers */}
      <rect x={s(SKYLIGHT.zStart - 0.14)} y={sy(10.35)} width={s(0.14)} height={s(0.35)} fill="var(--cad-wall-ext)" stroke="var(--cad-ink)" strokeWidth={1.2} />
      <rect x={s(SKYLIGHT.zEnd)} y={sy(10.35)} width={s(0.14)} height={s(0.35)} fill="var(--cad-wall-ext)" stroke="var(--cad-ink)" strokeWidth={1.2} />
      {/* Louver blades on skylight curb */}
      {[0, 1, 2].map((i) => (
        <g key={`aa-sky-lv-${i}`}>
          <line x1={s(SKYLIGHT.zStart - 0.14)} y1={sy(10.1 + i * 0.08)} x2={s(SKYLIGHT.zStart)} y2={sy(10.14 + i * 0.08)} stroke="var(--cad-wind)" strokeWidth={2} />
          <line x1={s(SKYLIGHT.zEnd)} y1={sy(10.14 + i * 0.08)} x2={s(SKYLIGHT.zEnd + 0.14)} y2={sy(10.1 + i * 0.08)} stroke="var(--cad-wind)" strokeWidth={2} />
        </g>
      ))}
      {/* Skylight safety glass cap at +10.35 m */}
      <rect x={s(SKYLIGHT.zStart - 0.2)} y={sy(10.42)} width={s(SKYLIGHT.depthZ + 0.4)} height={s(0.07)} fill="var(--cad-glass)" stroke="var(--cad-sky-stroke)" strokeWidth={1.6} />

      {/* Solar PV Panels tilted 12 deg facing South on Worship Roof (Z=5.10..8.10, Y=10.15..10.75) */}
      <g>
        <line x1={s(5.3)} y1={sy(ELEVATIONS.solarPv.yMin)} x2={s(7.9)} y2={sy(ELEVATIONS.solarPv.yMax)} stroke="#1d4ed8" strokeWidth={6} strokeLinecap="round" />
        {/* Mounting struts */}
        <line x1={s(5.5)} y1={sy(10.08)} x2={s(5.5)} y2={sy(10.18)} stroke="var(--cad-ink)" strokeWidth={2} />
        <line x1={s(7.7)} y1={sy(10.08)} x2={s(7.7)} y2={sy(10.7)} stroke="var(--cad-ink)" strokeWidth={2} />
        <text x={s(6.6)} y={sy(10.88)} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="#1d4ed8">
          PIN NLMT 12° HƯỚNG NAM
        </text>
      </g>

      {/* Laundry translucent sloped canopy roof (Z=11.50..14.50) */}
      <polygon
        points={`${s(11.5)},${sy(9.85)} ${s(14.5)},${sy(9.55)} ${s(14.5)},${sy(9.62)} ${s(11.5)},${sy(9.92)}`}
        fill="var(--cad-glass)"
        stroke="var(--cad-glass-stroke)"
        strokeWidth={1.4}
      />
      <line x1={s(14.42)} y1={sy(7.0)} x2={s(14.42)} y2={sy(9.58)} stroke="var(--cad-ink)" strokeWidth={1.6} />

      {/* Key vertical interior/exterior walls cut or in elevation */}
      {/* T1 Front glazed wall Z=1.50, Rear wall Z=15.80..16.00 */}
      <line x1={s(1.5)} y1={sy(0.0)} x2={s(1.5)} y2={sy(3.46)} stroke="var(--cad-glass-stroke)" strokeWidth={2.5} />
      <line x1={s(14.5)} y1={sy(0.0)} x2={s(14.5)} y2={sy(3.46)} stroke="var(--cad-glass-stroke)" strokeWidth={2.2} />
      <rect x={s(15.8)} y={sy(3.6)} width={s(0.2)} height={s(3.6)} fill="var(--cad-wall-ext)" stroke="var(--cad-ink)" strokeWidth={1.2} />

      {/* T2 Partition walls at Z=1.20, 5.10, 8.00, 11.50, 14.40 */}
      <line x1={s(1.2)} y1={sy(3.6)} x2={s(1.2)} y2={sy(6.86)} stroke="var(--cad-glass-stroke)" strokeWidth={2.5} />
      <rect x={s(5.1)} y={sy(6.86)} width={s(0.11)} height={s(3.26)} fill="var(--cad-wall-int)" stroke="var(--cad-ink)" strokeWidth={1} />
      <rect x={s(7.99)} y={sy(6.86)} width={s(0.11)} height={s(3.26)} fill="var(--cad-wall-int)" stroke="var(--cad-ink)" strokeWidth={1} />
      <rect x={s(11.5)} y={sy(6.86)} width={s(0.11)} height={s(3.26)} fill="var(--cad-wall-int)" stroke="var(--cad-ink)" strokeWidth={1} />
      <line x1={s(14.45)} y1={sy(3.6)} x2={s(14.45)} y2={sy(6.86)} stroke="var(--cad-glass-stroke)" strokeWidth={2.2} />

      {/* T3 Worship walls at Z=5.10, 7.99, Laundry glazed wall Z=11.50 */}
      <rect x={s(5.1)} y={sy(9.86)} width={s(0.11)} height={s(2.86)} fill="var(--cad-wall-int)" stroke="var(--cad-ink)" strokeWidth={1} />
      <rect x={s(7.99)} y={sy(9.86)} width={s(0.11)} height={s(2.86)} fill="var(--cad-wall-int)" stroke="var(--cad-ink)" strokeWidth={1} />
      <line x1={s(11.5)} y1={sy(7.0)} x2={s(11.5)} y2={sy(9.86)} stroke="var(--cad-glass-stroke)" strokeWidth={2.2} />

      {/* Stairs T1 -> T2 (21 risers) */}
      <g className="cad-stair-sec">
        {t1StepsFirst.map((st, idx) => (
          <polyline
            key={`aa-s1a-${idx}`}
            points={`${s(st.z0)},${sy(st.y0)} ${s(st.z0)},${sy(st.y1)} ${s(st.z1)},${sy(st.y1)}`}
            fill="none"
            stroke="var(--cad-ink)"
            strokeWidth={1.7}
          />
        ))}
        {/* North landing slab */}
        <rect x={s(s1.zStart + s1.treadsLengthM)} y={sy(t1LandingY)} width={s(s1.landingLengthM)} height={s(0.14)} fill="var(--cad-slab)" stroke="var(--cad-ink)" strokeWidth={1.3} />
        {/* Return flight (dashed/background) */}
        {t1StepsSecond.map((st, idx) => (
          <polyline
            key={`aa-s1b-${idx}`}
            points={`${s(st.z0)},${sy(st.y0)} ${s(st.z0)},${sy(st.y1)} ${s(st.z1)},${sy(st.y1)}`}
            fill="none"
            stroke="var(--cad-ink-muted)"
            strokeWidth={1.2}
            strokeDasharray="4 3"
          />
        ))}
      </g>

      {/* Stairs T2 -> T3 (19 risers) */}
      <g className="cad-stair-sec">
        {t2StepsFirst.map((st, idx) => (
          <polyline
            key={`aa-s2a-${idx}`}
            points={`${s(st.z0)},${sy(st.y0)} ${s(st.z0)},${sy(st.y1)} ${s(st.z1)},${sy(st.y1)}`}
            fill="none"
            stroke="var(--cad-ink)"
            strokeWidth={1.7}
          />
        ))}
        <rect x={s(s2.zStart + s2.treadsLengthM)} y={sy(t2LandingY)} width={s(s2.landingLengthM)} height={s(0.14)} fill="var(--cad-slab)" stroke="var(--cad-ink)" strokeWidth={1.3} />
        {t2StepsSecond.map((st, idx) => (
          <polyline
            key={`aa-s2b-${idx}`}
            points={`${s(st.z0)},${sy(st.y0)} ${s(st.z0)},${sy(st.y1)} ${s(st.z1)},${sy(st.y1)}`}
            fill="none"
            stroke="var(--cad-ink-muted)"
            strokeWidth={1.2}
            strokeDasharray="4 3"
          />
        ))}
      </g>

      {/* Optional simplified section furniture */}
      {showFurniture && (
        <g opacity={0.78} fill="var(--cad-furn-fill)" stroke="var(--cad-furn-stroke)" strokeWidth={1.2}>
          {/* Motorbike on porch */}
          <rect x={s(0.35)} y={sy(1.05)} width={s(1.05)} height={s(1.05)} rx={8} />
          {/* Sofa */}
          <rect x={s(2.1)} y={sy(0.78)} width={s(2.3)} height={s(0.78)} rx={3} />
          {/* Dining table */}
          <rect x={s(5.8)} y={sy(0.75)} width={s(1.7)} height={s(0.75)} />
          {/* Kitchen counter */}
          <rect x={s(12.2)} y={sy(0.85)} width={s(2.1)} height={s(0.85)} fill="var(--cad-kitchen-fill)" />
          {/* T2 Master bed */}
          <rect x={s(2.9)} y={sy(4.15)} width={s(2.0)} height={s(0.55)} rx={2} />
          {/* T2 PN2 bed */}
          <rect x={s(5.3)} y={sy(4.12)} width={s(1.9)} height={s(0.52)} rx={2} />
          {/* T2 PN3 bed */}
          <rect x={s(11.8)} y={sy(5.35)} width={s(2.0)} height={s(1.75)} rx={2} />
          {/* T3 Tea table + BBQ */}
          <rect x={s(1.8)} y={sy(7.72)} width={s(1.1)} height={s(0.72)} />
          {/* T3 Worship altar */}
          <rect x={s(7.3)} y={sy(8.27)} width={s(0.6)} height={s(1.27)} fill="var(--cad-altar-fill)" />
          {/* T3 Washer & 1000L Tank */}
          <rect x={s(11.8)} y={sy(7.85)} width={s(0.8)} height={s(0.85)} />
          <rect x={s(13.4)} y={sy(8.45)} width={s(0.95)} height={s(1.45)} rx={6} />
        </g>
      )}

      {/* Room labels in Section */}
      <g fontSize={11} fontWeight={700} fill="var(--cad-ink)" textAnchor="middle">
        <text x={s(0.75)} y={sy(1.75)}>Hiên xe</text>
        <text x={s(3.3)} y={sy(1.75)}>Phòng khách</text>
        <text x={s(6.6)} y={sy(1.75)}>Phòng ăn</text>
        <text x={s(10.85)} y={sy(0.95)}>Thang 21 bậc</text>
        <text x={s(13.0)} y={sy(1.75)}>Bếp mở</text>
        <text x={s(15.2)} y={sy(1.75)}>Sân sau</text>

        <text x={s(0.65)} y={sy(5.3)}>Ban công</text>
        <text x={s(3.15)} y={sy(5.3)}>Ngủ chính</text>
        <text x={s(6.6)} y={sy(5.3)}>Ngủ 2</text>
        <text x={s(10.85)} y={sy(4.55)}>Thang 19 bậc</text>
        <text x={s(13.0)} y={sy(6.2)}>Ngủ 3</text>
        <text x={s(15.2)} y={sy(5.3)}>Lô gia</text>

        <text x={s(2.6)} y={sy(8.35)}>Sân thượng xanh</text>
        <text x={s(6.45)} y={sy(8.65)}>Phòng thờ</text>
        <text x={s(9.5)} y={sy(8.65)}>Giếng trời</text>
        <text x={s(13.0)} y={sy(8.85)}>Giặt phơi</text>
        <text x={s(15.25)} y={sy(8.65)} fill="var(--cad-wind)">Giếng hở</text>
      </g>

      {/* Wind stack-effect & sun rays */}
      {showWindSun && (
        <g>
          {/* Cool air enters front & rear, rises up skylight chimney */}
          <path
            d={`M ${s(-0.4)} ${sy(1.2)} C ${s(3.0)} ${sy(1.2)}, ${s(8.2)} ${sy(1.5)}, ${s(9.5)} ${sy(6.2)} L ${s(9.5)} ${sy(9.9)}`}
            fill="none"
            stroke="var(--cad-wind)"
            strokeWidth={2.8}
            strokeDasharray="10 6"
            markerEnd="url(#arrow-wind)"
          />
          <path
            d={`M ${s(15.3)} ${sy(1.5)} C ${s(15.2)} ${sy(4.8)}, ${s(15.3)} ${sy(8.2)}, ${s(15.3)} ${sy(10.5)}`}
            fill="none"
            stroke="var(--cad-wind)"
            strokeWidth={2.5}
            strokeDasharray="8 5"
            markerEnd="url(#arrow-wind)"
          />
          {/* Hot air exhaust at skylight louvers */}
          <path d={`M ${s(8.5)} ${sy(10.16)} L ${s(7.7)} ${sy(10.42)}`} stroke="var(--cad-wind)" strokeWidth={2.2} markerEnd="url(#arrow-wind)" />
          <path d={`M ${s(10.5)} ${sy(10.16)} L ${s(11.3)} ${sy(10.42)}`} stroke="var(--cad-wind)" strokeWidth={2.2} markerEnd="url(#arrow-wind)" />
          {/* South sun rays onto PV & louvers */}
          <line x1={s(3.4)} y1={sy(11.3)} x2={s(5.9)} y2={sy(10.35)} stroke="var(--cad-sun)" strokeWidth={2.2} markerEnd="url(#arrow-sun)" />
          <line x1={s(-0.8)} y1={sy(6.8)} x2={s(0.2)} y2={sy(5.5)} stroke="var(--cad-sun)" strokeWidth={2.2} markerEnd="url(#arrow-sun)" />
        </g>
      )}

      {/* Left Elevation Callouts (-0,20 stepped down 34px so it never overlaps ±0,00) */}
      {renderElevationMarker(s(-0.2), ELEVATIONS.sidewalk.y, 'Vỉa hè', 'left', 34)}
      {renderElevationMarker(s(-0.2), ELEVATIONS.t1.y, 'Sàn T1', 'left', -6)}
      {renderElevationMarker(s(-0.2), ELEVATIONS.t2.y, 'Sàn T2', 'left')}
      {renderElevationMarker(s(-0.2), ELEVATIONS.t3.y, 'Sàn Tum', 'left')}
      {renderElevationMarker(s(-0.2), ELEVATIONS.tumRoof.y, 'Mái Tum', 'left')}
      {renderElevationMarker(s(10.7), ELEVATIONS.skylightGlass.y, 'Đỉnh giếng trời', 'right', -26)}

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

      {/* Bottom Bay Dimension Chain */}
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
          TỔNG CHIỀU DÀI: 5,10 + 3,00 + 3,40 + 3,00 + 1,50 = 16,00 m · DỰ PHÒNG KẾT CẤU: {cs.totalM > 0 ? '3 TẦNG + 1 TUM' : ''}
        </text>
      </g>
    </g>
  );
}

function renderSectionBB(showWindSun: boolean): React.ReactElement {
  const cs = HOUSE_SPEC.t2CoreCrossSectionX;
  const xSegments = [
    { label: '0,20', x0: 0.0, w: cs.westWall },
    { label: '1,85 (Thang)', x0: 0.2, w: cs.stairWell },
    { label: '0,99 (Sảnh)', x0: 2.05, w: cs.centerLanding },
    { label: '0,11', x0: 3.04, w: cs.partition },
    { label: '1,15 (WC/Lavabo)', x0: 3.15, w: cs.eastWcZone },
    { label: '0,20', x0: 4.3, w: cs.eastWall },
  ];

  return (
    <g>
      <text x={s(2.25)} y={sy(11.75)} textAnchor="middle" fontSize={15.5} fontWeight={800} fill="var(--cad-ink)">
        KT-05 · MẶT CẮT NGANG B–B′ (TẠI LÕI THANG KHOANG 3)
      </text>
      <text x={s(2.25)} y={sy(11.45)} textAnchor="middle" fontSize={11} fill="var(--cad-ink-muted)">
        Mặt cắt X = 0,20 + 1,85 + 0,99 + 0,11 + 1,15 + 0,20 = 4,50 m
      </text>

      {/* Grid A & B */}
      {[
        { label: 'A (Tây)', x: 0.1 },
        { label: 'B (Đông)', x: 4.4 },
      ].map((g) => (
        <g key={`bb-grid-${g.label}`}>
          <line x1={s(g.x)} y1={sy(11.0)} x2={s(g.x)} y2={sy(-0.7)} stroke="var(--cad-grid)" strokeWidth={0.9} strokeDasharray="10 5 2 5" />
          <circle cx={s(g.x)} cy={sy(11.15)} r={15} fill="var(--cad-paper)" stroke="var(--cad-dim)" strokeWidth={1.2} />
          <text x={s(g.x)} y={sy(11.15) + 4} textAnchor="middle" fontSize={11} fontWeight={700} fill="var(--cad-ink)">
            {g.label[0]}
          </text>
        </g>
      ))}

      {/* Faint dashed adjacent neighbor outlines */}
      <rect x={s(-1.6)} y={sy(10.0)} width={s(1.6)} height={s(10.2)} fill="none" stroke="var(--cad-grid)" strokeWidth={1.2} strokeDasharray="8 6" />
      <text x={s(-0.8)} y={sy(5.0)} textAnchor="middle" fontSize={10.5} fill="var(--cad-ink-muted)">Nhà kề Tây</text>
      <rect x={s(4.5)} y={sy(10.0)} width={s(1.6)} height={s(10.2)} fill="none" stroke="var(--cad-grid)" strokeWidth={1.2} strokeDasharray="8 6" />
      <text x={s(5.3)} y={sy(5.0)} textAnchor="middle" fontSize={10.5} fill="var(--cad-ink-muted)">Nhà kề Đông</text>

      {/* Skylight vertical stack shaft (X=0.65..2.05) */}
      <rect
        x={s(SKYLIGHT.xStart)}
        y={sy(ELEVATIONS.skylightGlass.y)}
        width={s(SKYLIGHT.widthX)}
        height={sy(0.0) - sy(ELEVATIONS.skylightGlass.y)}
        fill="var(--cad-sky-glass)"
        opacity={0.25}
      />

      {/* Exterior party walls (0.20 m) */}
      <rect x={s(0.0)} y={sy(10.0)} width={s(0.2)} height={s(10.2)} fill="var(--cad-wall-ext)" stroke="var(--cad-ink)" strokeWidth={1.4} />
      <rect x={s(4.3)} y={sy(10.0)} width={s(0.2)} height={s(10.2)} fill="var(--cad-wall-ext)" stroke="var(--cad-ink)" strokeWidth={1.4} />

      {/* Ground slab Y=0.00 */}
      <rect x={s(0.0)} y={sy(0.0)} width={s(4.5)} height={s(0.2)} fill="var(--cad-slab)" stroke="var(--cad-ink)" strokeWidth={1.5} />

      {/* T2 Slab Y=3.60 (open at stairwell X=0.20..2.05) */}
      <rect x={s(2.05)} y={sy(3.6)} width={s(2.25)} height={s(0.14)} fill="var(--cad-slab)" stroke="var(--cad-ink)" strokeWidth={1.5} />

      {/* T3 Slab Y=7.00 (open at stairwell X=0.20..2.05) */}
      <rect x={s(2.05)} y={sy(7.0)} width={s(2.25)} height={s(0.14)} fill="var(--cad-slab)" stroke="var(--cad-ink)" strokeWidth={1.5} />

      {/* Tum Roof Slab Y=10.00 (open at skylight X=0.65..2.05) */}
      <rect x={s(0.0)} y={sy(10.0)} width={s(0.65)} height={s(0.14)} fill="var(--cad-slab)" stroke="var(--cad-ink)" strokeWidth={1.5} />
      <rect x={s(2.05)} y={sy(10.0)} width={s(2.45)} height={s(0.14)} fill="var(--cad-slab)" stroke="var(--cad-ink)" strokeWidth={1.5} />

      {/* Skylight Curb +10.35 m */}
      <rect x={s(0.51)} y={sy(10.35)} width={s(0.14)} height={s(0.35)} fill="var(--cad-wall-ext)" stroke="var(--cad-ink)" strokeWidth={1.2} />
      <rect x={s(2.05)} y={sy(10.35)} width={s(0.14)} height={s(0.35)} fill="var(--cad-wall-ext)" stroke="var(--cad-ink)" strokeWidth={1.2} />
      <rect x={s(0.45)} y={sy(10.42)} width={s(1.8)} height={s(0.07)} fill="var(--cad-glass)" stroke="var(--cad-sky-stroke)" strokeWidth={1.6} />

      {/* T2 Partition 0.11 m at X=3.04..3.15 */}
      <rect x={s(3.04)} y={sy(6.86)} width={s(0.11)} height={s(3.26)} fill="var(--cad-wall-int)" stroke="var(--cad-ink)" strokeWidth={1.1} />

      {/* Stair flight silhouettes in cross section (West 0.90 + glass 0.05 + East 0.90) */}
      {[0, 3.6].map((baseFloorY, fIdx) => {
        const rise = fIdx === 0 ? 3.6 : 3.4;
        const midY = baseFloorY + rise * 0.52;
        return (
          <g key={`bb-stair-${fIdx}`}>
            {/* West flight profile */}
            <rect x={s(0.2)} y={sy(midY)} width={s(0.9)} height={s(midY - baseFloorY)} fill="var(--cad-stair-fill)" stroke="var(--cad-ink)" strokeWidth={1.2} />
            {/* East flight profile */}
            <rect x={s(1.15)} y={sy(baseFloorY + rise)} width={s(0.9)} height={s(rise * 0.48)} fill="var(--cad-stair-fill)" stroke="var(--cad-ink)" strokeWidth={1.2} />
            {/* Center 10mm glass railing */}
            <line x1={s(1.125)} y1={sy(baseFloorY)} x2={s(1.125)} y2={sy(baseFloorY + rise + 0.9)} stroke="var(--cad-glass-stroke)" strokeWidth={2.5} />
          </g>
        );
      })}

      {/* T2 Dry Lavabo / Enclosed WC fixture hints (X=3.15..4.30) */}
      <rect x={s(3.15)} y={sy(4.42)} width={s(0.52)} height={s(0.82)} fill="var(--cad-wet)" stroke="var(--cad-ink)" strokeWidth={1.1} />
      <text x={s(3.72)} y={sy(5.4)} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="var(--cad-ink)">
        Lavabo / WC T2
      </text>
      <text x={s(2.55)} y={sy(5.4)} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="var(--cad-ink)">
        Sảnh T2
      </text>
      <text x={s(3.2)} y={sy(1.8)} textAnchor="middle" fontSize={11} fontWeight={700} fill="var(--cad-ink)">
        Lối đi Đông &amp; Tiểu cảnh T1
      </text>
      <text x={s(3.2)} y={sy(8.5)} textAnchor="middle" fontSize={11} fontWeight={700} fill="var(--cad-ink)">
        Sảnh Tum
      </text>

      {showWindSun && (
        <path
          d={`M ${s(3.2)} ${sy(1.2)} C ${s(2.4)} ${sy(2.6)}, ${s(1.4)} ${sy(4.2)}, ${s(1.35)} ${sy(10.1)}`}
          fill="none"
          stroke="var(--cad-wind)"
          strokeWidth={2.8}
          strokeDasharray="10 6"
          markerEnd="url(#arrow-wind)"
        />
      )}

      {/* Elevation markers on Left (-0,20 stepped down 34px, +10,35 stepped up 24px) */}
      {renderElevationMarker(s(-0.3), ELEVATIONS.sidewalk.y, 'Vỉa hè', 'left', 34)}
      {renderElevationMarker(s(-0.3), ELEVATIONS.t1.y, 'Sàn T1', 'left', -6)}
      {renderElevationMarker(s(-0.3), ELEVATIONS.t2.y, 'Sàn T2', 'left')}
      {renderElevationMarker(s(-0.3), ELEVATIONS.t3.y, 'Sàn Tum', 'left')}
      {renderElevationMarker(s(-0.3), ELEVATIONS.tumRoof.y, 'Mái Tum', 'left', 10)}
      {renderElevationMarker(s(-0.3), ELEVATIONS.skylightGlass.y, 'Đỉnh mái kính', 'left', -24)}

      {/* Exact X cross-section dimension chain at bottom */}
      <g>
        <line x1={s(0)} y1={sy(-0.8)} x2={s(4.5)} y2={sy(-0.8)} stroke="var(--cad-dim)" strokeWidth={1.2} />
        {xSegments.map((seg, i) => (
          <g key={`bb-dim-${i}`}>
            <line x1={s(seg.x0) - 4} y1={sy(-0.8) + 4} x2={s(seg.x0) + 4} y2={sy(-0.8) - 4} stroke="var(--cad-dim)" strokeWidth={1.6} />
            <text
              x={s(seg.x0 + seg.w / 2)}
              y={sy(i % 2 === 0 ? -1.02 : -1.24)}
              textAnchor="middle"
              fontSize={10.5}
              fontWeight={700}
              fill="var(--cad-ink)"
            >
              {seg.label}
            </text>
          </g>
        ))}
        <line x1={s(4.5) - 4} y1={sy(-0.8) + 4} x2={s(4.5) + 4} y2={sy(-0.8) - 4} stroke="var(--cad-dim)" strokeWidth={1.6} />
        <text x={s(2.25)} y={sy(-1.52)} textAnchor="middle" fontSize={12.5} fontWeight={800} fill="var(--cad-accent)">
          TỔNG MẶT CẮT NGANG: 4,50 m
        </text>
      </g>

      {/* Right-hand Spec Key Box */}
      <g transform="translate(650, 140)">
        <rect x={0} y={0} width={520} height={360} rx={8} fill="var(--cad-panel)" stroke="var(--cad-border)" strokeWidth={1.3} />
        <text x={20} y={32} fontSize={14} fontWeight={800} fill="var(--cad-accent)">
          CHÚ THÍCH MẶT CẮT NGANG KHOANG 3 (B–B′)
        </text>
        <text x={20} y={66} fontSize={12} fill="var(--cad-ink)">
          • Tường biên Tây / Đông: 0,20 m (xây gạch đặc, cách âm 2 nhà kề)
        </text>
        <text x={20} y={96} fontSize={12} fill="var(--cad-ink)">
          • Lồng cầu thang thẳng: 1,85 m = 0,90 (Tây) + 0,05 (kính) + 0,90 (Đông)
        </text>
        <text x={20} y={126} fontSize={12} fill="var(--cad-ink)">
          • Sảnh trung tâm T2: 0,99 m kết nối độc lập PN2, Hành lang Đông &amp; PN3
        </text>
        <text x={20} y={156} fontSize={12} fill="var(--cad-ink)">
          • Vách ngăn kỹ thuật: 0,11 m tách khu giao thông với khu ướt
        </text>
        <text x={20} y={186} fontSize={12} fill="var(--cad-ink)">
          • Khu Đông T2 (1,15 m): Lối rẽ 1,00 m + Lavabo khô + WC tắm kín
        </text>
        <text x={20} y={228} fontSize={12} fontWeight={700} fill="var(--cad-sky-stroke)">
          • Giếng trời 1,40 × 2,00 m xuyên suốt từ Tầng 1 lên mái kính +10,35 m
        </text>
        <text x={20} y={258} fontSize={12} fill="var(--cad-ink-muted)">
          • Gờ bê tông +0,35 m chống hắt mưa kèm lam chớp thoát khí nóng đỉnh mái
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
      <text x={s(2.25)} y={sy(11.75)} textAnchor="middle" fontSize={15.5} fontWeight={800} fill="var(--cad-ink)">
        KT-06 · MẶT ĐỨNG CHÍNH HƯỚNG NAM (MẶT TIỀN 4,50 M)
      </text>
      <text x={s(2.25)} y={sy(11.45)} textAnchor="middle" fontSize={11} fill="var(--cad-ink-muted)">
        Hiên xe máy – Ban công vòm kem/trắng + lam dọc chắn nắng Tây–Nam – Sân thượng pergola xanh – Pin NLMT 12°
      </text>

      {/* Neighbors dashed */}
      <rect x={s(-1.6)} y={sy(10.0)} width={s(1.6)} height={s(10.2)} fill="none" stroke="var(--cad-grid)" strokeWidth={1.2} strokeDasharray="8 6" />
      <rect x={s(4.5)} y={sy(10.0)} width={s(1.6)} height={s(10.2)} fill="none" stroke="var(--cad-grid)" strokeWidth={1.2} strokeDasharray="8 6" />

      {/* Sidewalk */}
      <line x1={s(-1.6)} y1={sy(-0.2)} x2={s(6.1)} y2={sy(-0.2)} stroke="var(--cad-ink)" strokeWidth={2.2} />

      {/* Background roof silhouette: Solar PV + Skylight Peak */}
      <rect x={s(0.45)} y={sy(ELEVATIONS.solarPv.yMax)} width={s(3.6)} height={s(0.5)} fill="#1e3a8a" stroke="var(--cad-ink)" strokeWidth={1.2} />
      <rect x={s(0.65)} y={sy(10.35)} width={s(1.4)} height={s(0.35)} fill="var(--cad-sky-glass)" stroke="var(--cad-sky-stroke)" strokeWidth={1.2} />

      {/* Main Facade Cream/White Frame */}
      <rect x={s(0.0)} y={sy(7.0)} width={s(4.5)} height={s(7.0)} fill="#f5f0e6" stroke="var(--cad-ink)" strokeWidth={1.8} />

      {/* T1 Ground Porch Opening (X=0.25..4.25, Y=0.00..3.30) */}
      <rect x={s(0.25)} y={sy(3.3)} width={s(4.0)} height={s(3.3)} fill="var(--cad-paper)" stroke="var(--cad-ink)" strokeWidth={1.4} />
      {/* Recessed glass sliding door */}
      <rect x={s(0.45)} y={sy(3.1)} width={s(3.6)} height={s(3.1)} fill="var(--cad-glass)" opacity={0.45} stroke="var(--cad-glass-stroke)" strokeWidth={1.2} />
      {[1.35, 2.25, 3.15].map((mx, i) => (
        <line key={`es-mull-${i}`} x1={s(mx)} y1={sy(3.1)} x2={s(mx)} y2={sy(0.0)} stroke="var(--cad-glass-stroke)" strokeWidth={1.4} />
      ))}
      {/* T1 Porch planter */}
      <rect x={s(3.55)} y={sy(0.55)} width={s(0.65)} height={s(0.55)} fill="var(--cad-plant-fill)" stroke="var(--cad-plant-stroke)" strokeWidth={1.3} />

      {/* T2 Iconic Arched Balcony Opening (Y=3.60..6.80) */}
      <path
        d={`M ${s(0.3)} ${sy(3.6)} L ${s(0.3)} ${sy(5.45)} A ${s(1.95)} ${s(1.35)} 0 0 1 ${s(4.2)} ${sy(5.45)} L ${s(4.2)} ${sy(3.6)} Z`}
        fill="var(--cad-paper)"
        stroke="var(--cad-ink)"
        strokeWidth={1.6}
      />
      {/* Balcony glass door inside arch */}
      <rect x={s(1.0)} y={sy(6.1)} width={s(2.5)} height={s(2.5)} fill="var(--cad-glass)" opacity={0.4} stroke="var(--cad-glass-stroke)" strokeWidth={1.1} />

      {/* Vertical West-South Timber/Alu Sun Louvers (X=0.35..1.65) */}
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

      {/* T2 Balcony Glass Railing & 3-tier Trailing Planters */}
      <rect x={s(0.25)} y={sy(4.65)} width={s(4.0)} height={s(1.05)} fill="var(--cad-glass)" opacity={0.3} stroke="var(--cad-ink)" strokeWidth={1.2} />
      <rect x={s(0.35)} y={sy(4.78)} width={s(3.8)} height={s(0.35)} rx={3} fill="var(--cad-plant-fill)" stroke="var(--cad-plant-stroke)" strokeWidth={1.2} />
      {/* Trailing vines */}
      {[0.6, 1.1, 1.8, 2.6, 3.3, 3.85].map((vx, i) => (
        <path
          key={`es-vine-${i}`}
          d={`M ${s(vx)} ${sy(4.43)} Q ${s(vx - 0.08)} ${sy(3.95)} ${s(vx + 0.04)} ${sy(3.55)}`}
          fill="none"
          stroke="var(--cad-plant-stroke)"
          strokeWidth={2.4}
        />
      ))}

      {/* T3 Rooftop Terrace & Pergola (Y=7.00..9.80) */}
      {/* Terrace railing & planter */}
      <rect x={s(0.0)} y={sy(8.1)} width={s(4.5)} height={s(1.1)} fill="#f5f0e6" stroke="var(--cad-ink)" strokeWidth={1.6} />
      <rect x={s(0.25)} y={sy(8.35)} width={s(4.0)} height={s(0.35)} fill="var(--cad-plant-fill)" stroke="var(--cad-plant-stroke)" strokeWidth={1.2} />
      {/* Worship facade recessed behind terrace */}
      <rect x={s(0.2)} y={sy(9.85)} width={s(3.0)} height={s(1.75)} fill="#ede6d9" stroke="var(--cad-ink)" strokeWidth={1.1} opacity={0.7} />
      {/* Pergola columns & top beams */}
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

      {/* Elevation Markers (-0,20 stepped down 34px, +10,35 stepped up 24px) */}
      {renderElevationMarker(s(-0.2), ELEVATIONS.sidewalk.y, 'Vỉa hè', 'left', 34)}
      {renderElevationMarker(s(-0.2), ELEVATIONS.t1.y, 'Nền T1', 'left', -6)}
      {renderElevationMarker(s(-0.2), ELEVATIONS.t2.y, 'Sàn T2', 'left')}
      {renderElevationMarker(s(-0.2), ELEVATIONS.t3.y, 'Sân thượng', 'left')}
      {renderElevationMarker(s(-0.2), ELEVATIONS.tumRoof.y, 'Mái Tum', 'left', 10)}
      {renderElevationMarker(s(-0.2), ELEVATIONS.skylightGlass.y, 'Giếng trời', 'left', -24)}

      {/* Width dim */}
      <line x1={s(0)} y1={sy(-0.8)} x2={s(4.5)} y2={sy(-0.8)} stroke="var(--cad-dim)" strokeWidth={1.2} />
      <text x={s(2.25)} y={sy(-1.05)} textAnchor="middle" fontSize={12.5} fontWeight={800} fill="var(--cad-ink)">
        MẶT TIỀN NAM: 4,50 m
      </text>

      {/* Right-hand Facade Key Box */}
      <g transform="translate(650, 140)">
        <rect x={0} y={0} width={520} height={360} rx={8} fill="var(--cad-panel)" stroke="var(--cad-border)" strokeWidth={1.3} />
        <text x={20} y={32} fontSize={14} fontWeight={800} fill="var(--cad-accent)">
          NGÔN NGỮ MẶT ĐỨNG CHÍNH (HƯỚNG NAM)
        </text>
        <text x={20} y={68} fontSize={12} fill="var(--cad-ink)">
          • Tầng 1: Hiên lùi 1,50 m che nắng mưa, đậu 2–3 xe máy gọn gàng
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
          • Mái: Giàn pin NLMT 12° hướng Nam + đỉnh mái kính +10,35 m
        </text>
      </g>
    </g>
  );
}

function renderElevNorth(showWindSun: boolean): React.ReactElement {
  // Looking South from North: East (X=4.50) is on Left (s=0), West (X=0.00) is on Right (s=450)
  const nx = (xM: number) => s(4.5 - xM);

  return (
    <g>
      <text x={s(2.25)} y={sy(11.75)} textAnchor="middle" fontSize={15.5} fontWeight={800} fill="var(--cad-ink)">
        KT-07 · MẶT ĐỨNG SAU HƯỚNG BẮC (NHÌN TỪ PHÍA BẮC)
      </text>
      <text x={s(2.25)} y={sy(11.45)} textAnchor="middle" fontSize={11} fill="var(--cad-ink-muted)">
        Trục B Đông (trái) → Trục A Tây (phải) · Sân sau &amp; WC trệt – Lô gia xanh PN3 – Giếng thoáng đứng hở
      </text>

      {/* Neighbors dashed */}
      <rect x={s(-1.6)} y={sy(10.0)} width={s(1.6)} height={s(10.2)} fill="none" stroke="var(--cad-grid)" strokeWidth={1.2} strokeDasharray="8 6" />
      <rect x={s(4.5)} y={sy(10.0)} width={s(1.6)} height={s(10.2)} fill="none" stroke="var(--cad-grid)" strokeWidth={1.2} strokeDasharray="8 6" />
      <line x1={s(-1.6)} y1={sy(-0.2)} x2={s(6.1)} y2={sy(-0.2)} stroke="var(--cad-ink)" strokeWidth={2.2} />

      {/* Background Tum Roof + Skylight + Laundry Canopy */}
      <rect x={s(0.0)} y={sy(10.0)} width={s(4.5)} height={s(3.0)} fill="var(--cad-paper)" stroke="var(--cad-grid)" strokeWidth={1.2} strokeDasharray="6 4" />
      <rect x={nx(2.05)} y={sy(10.35)} width={s(1.4)} height={s(0.35)} fill="var(--cad-sky-glass)" stroke="var(--cad-sky-stroke)" strokeWidth={1.2} />

      {/* T1 Rear Wall + Ground WC (East X=2.81..4.30 => nx=0.20..1.69) + Courtyard Wall (West) */}
      <rect x={s(0.0)} y={sy(3.6)} width={s(4.5)} height={s(3.6)} fill="#f1f5f9" stroke="var(--cad-ink)" strokeWidth={1.6} />
      {/* WC East-North corner (left side) exhaust louver window */}
      <rect x={nx(3.95)} y={sy(2.65)} width={s(0.7)} height={s(0.75)} fill="var(--cad-glass)" stroke="var(--cad-ink)" strokeWidth={1.3} />
      <text x={nx(3.6)} y={sy(1.45)} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="var(--cad-ink)">
        WC Trệt (cửa gió)
      </text>
      {/* Courtyard ventilation grille / breeze block screen on West side (right side) */}
      <rect x={nx(2.55)} y={sy(3.2)} width={s(2.15)} height={s(2.1)} fill="var(--cad-outdoor)" stroke="var(--cad-plant-stroke)" strokeWidth={1.3} />
      <text x={nx(1.45)} y={sy(2.15)} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="var(--cad-plant-stroke)">
        Ô thoáng sân vườn sau
      </text>

      {/* T2 Rear Green Loggia for PN3 (Y=3.60..7.00) */}
      <rect x={s(0.0)} y={sy(7.0)} width={s(4.5)} height={s(3.4)} fill="#f5f0e6" stroke="var(--cad-ink)" strokeWidth={1.8} />
      <rect x={s(0.2)} y={sy(6.8)} width={s(4.1)} height={s(2.15)} fill="var(--cad-paper)" stroke="var(--cad-ink)" strokeWidth={1.3} />
      {/* PN3 sliding glass door recessed */}
      <rect x={nx(4.1)} y={sy(6.1)} width={s(1.85)} height={s(2.5)} fill="var(--cad-glass)" opacity={0.45} stroke="var(--cad-glass-stroke)" strokeWidth={1.2} />
      {/* Loggia glass railing + planter */}
      <rect x={s(0.2)} y={sy(4.65)} width={s(4.1)} height={s(1.05)} fill="var(--cad-glass)" opacity={0.28} stroke="var(--cad-ink)" strokeWidth={1.2} />
      <rect x={s(0.3)} y={sy(4.78)} width={s(3.9)} height={s(0.35)} fill="var(--cad-plant-fill)" stroke="var(--cad-plant-stroke)" strokeWidth={1.2} />
      <text x={s(2.25)} y={sy(6.45)} textAnchor="middle" fontSize={11} fontWeight={700} fill="var(--cad-ink)">
        Lô gia xanh sau PN3
      </text>

      {/* T3 Open Vertical Airflow Shaft & Covered Laundry Terrace + 1000L Tank */}
      {/* Side party walls continuing up to Y=10.00 */}
      <rect x={s(0.0)} y={sy(9.6)} width={s(0.2)} height={s(2.6)} fill="var(--cad-wall-ext)" stroke="var(--cad-ink)" strokeWidth={1.4} />
      <rect x={s(4.3)} y={sy(9.6)} width={s(0.2)} height={s(2.6)} fill="var(--cad-wall-ext)" stroke="var(--cad-ink)" strokeWidth={1.4} />
      {/* Open shaft dashed frame */}
      <line x1={s(0.2)} y1={sy(7.0)} x2={s(4.3)} y2={sy(9.6)} stroke="var(--cad-grid)" strokeWidth={1} strokeDasharray="6 5" />
      <line x1={s(4.3)} y1={sy(7.0)} x2={s(0.2)} y2={sy(9.6)} stroke="var(--cad-grid)" strokeWidth={1} strokeDasharray="6 5" />
      {/* 1000L Stainless Water Tank on East-North technical pad (X=2.85..4.05 => nx=0.45..1.65) */}
      <rect x={nx(4.05)} y={sy(8.45)} width={s(1.2)} height={s(1.45)} rx={10} fill="#cbd5e1" stroke="var(--cad-ink)" strokeWidth={1.4} />
      <text x={nx(3.45)} y={sy(7.78)} textAnchor="middle" fontSize={10} fontWeight={800} fill="var(--cad-ink)">
        Bồn 1.000L
      </text>
      <text x={s(2.9)} y={sy(8.5)} textAnchor="middle" fontSize={11} fontWeight={700} fill="var(--cad-wind)">
        Giếng thoáng đứng hở
      </text>

      {showWindSun && (
        <path
          d={`M ${s(2.8)} ${sy(2.0)} C ${s(2.8)} ${sy(5.0)}, ${s(2.8)} ${sy(8.0)}, ${s(2.8)} ${sy(10.6)}`}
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
      {renderElevationMarker(s(-0.2), ELEVATIONS.tumRoof.y, 'Mái Tum', 'left')}

      <line x1={s(0)} y1={sy(-0.8)} x2={s(4.5)} y2={sy(-0.8)} stroke="var(--cad-dim)" strokeWidth={1.2} />
      <text x={s(2.25)} y={sy(-1.05)} textAnchor="middle" fontSize={12.5} fontWeight={800} fill="var(--cad-ink)">
        MẶT SAU BẮC: 4,50 m (TRỤC B ĐÔNG TRÁI — TRỤC A TÂY PHẢI)
      </text>

      {/* Right-hand Rear Facade Key Box */}
      <g transform="translate(650, 140)">
        <rect x={0} y={0} width={520} height={360} rx={8} fill="var(--cad-panel)" stroke="var(--cad-border)" strokeWidth={1.3} />
        <text x={20} y={32} fontSize={14} fontWeight={800} fill="var(--cad-accent)">
          GIẢI PHÁP MẶT ĐỨNG SAU (HƯỚNG BẮC)
        </text>
        <text x={20} y={68} fontSize={12} fill="var(--cad-ink)">
          • Khoang 5 (1,50 m) tạo giếng thoáng đứng hở suốt chiều cao nhà
        </text>
        <text x={20} y={98} fontSize={12} fill="var(--cad-ink)">
          • Tầng 1: Sân vườn sau đón gió &amp; cửa chớp thoát mùi WC góc Đông–Bắc
        </text>
        <text x={20} y={128} fontSize={12} fill="var(--cad-ink)">
          • Tầng 2: Lô gia xanh riêng cho PN3, đón ánh sáng tán xạ dịu hướng Bắc
        </text>
        <text x={20} y={158} fontSize={12} fill="var(--cad-ink)">
          • Tầng Tum: Giếng thoáng đứng không đổ sàn mái, thoát khí nóng đối lưu
        </text>
        <text x={20} y={188} fontSize={12} fill="var(--cad-ink)">
          • Ô kỹ thuật Bắc (Khoang 4): Đặt bồn nước inox 1.000 L (tránh phòng thờ)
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
  const viewBox = isLongitudinal ? '-220 -70 2060 1430' : '-330 -70 1560 1430';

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
