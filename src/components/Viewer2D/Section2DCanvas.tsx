import React from 'react';
import {
  BAYS,
  DOOR_OPENINGS,
  ELEVATIONS,
  FURNITURE_ITEMS,
  HOUSE_SPEC,
  SHARED_GEOMETRY,
  SKYLIGHT,
  SLAB_CUTOUTS,
  STAIRS,
  WALL_SEGMENTS,
  WINDOW_OPENINGS,
  type StairFlightSpec,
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
const TOP_Y_M = 11.8;
const X_CUT_AA = SHARED_GEOMETRY.sectionCuts.aaX;
const Z_CUT_BB = SHARED_GEOMETRY.sectionCuts.bbZ;

interface CutOpeningSpan {
  key: string;
  y0: number;
  y1: number;
  category: 'door' | 'window';
  kind: string;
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

function renderSectionCutWall(
  wall: WallSegmentSpec,
  cutAxis: 'x' | 'z',
  cutPos: number,
  keyPrefix: string,
): React.ReactElement {
  const horizPos = cutAxis === 'x' ? wall.z : wall.x;
  const horizSize = cutAxis === 'x' ? wall.d : wall.w;
  const wallTop = wall.yBase + wall.heightM;
  const isExt = wall.kind === 'exterior' || wall.kind === 'parapet';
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
        <polyline points={`${xSvg},${y0} ${bendX},${y} ${flagEnd},${y}`} fill="none" stroke="var(--cad-dim)" strokeWidth={1.1} />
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

function buildSectionStairData(spec: StairFlightSpec, baseY: number) {
  const flight1 = Array.from({ length: spec.treadsPerFlight }, (_, i) => {
    const z0 = spec.flightZStart + i * spec.treadDepthM;
    const y1 = baseY + (i + 1) * spec.riserHeightM;
    return { z0, z1: z0 + spec.treadDepthM, y1 };
  });
  const westMidY = baseY + (spec.treadsPerFlight + 1) * spec.riserHeightM;
  const eastMidY = baseY + (spec.treadsPerFlight + (spec.hasMidStep ? 2 : 1)) * spec.riserHeightM;
  const flight2StartStep = spec.treadsPerFlight + (spec.hasMidStep ? 3 : 2);
  const flight2 = Array.from({ length: spec.treadsPerFlight }, (_, i) => {
    const z0 = spec.flightZEnd - i * spec.treadDepthM;
    const y1 = baseY + (flight2StartStep + i) * spec.riserHeightM;
    return { z0, z1: z0 - spec.treadDepthM, y1 };
  });
  return { flight1, westMidY, eastMidY, flight2, topY: baseY + spec.totalRiseM };
}

function renderSectionAA(showFurniture: boolean, showWindSun: boolean): React.ReactElement {
  const s1 = STAIRS.t1ToT2;
  const s2 = STAIRS.t2ToT3;
  const slabThick = SHARED_GEOMETRY.slabThicknessM;
  const roofThick = SHARED_GEOMETRY.roofThicknessM;

  const t2StairVoid = SLAB_CUTOUTS.find((c) => c.id === 'cutout-t2-stairwell');
  const t2RearVent = SLAB_CUTOUTS.find((c) => c.id === 'cutout-t2-rear-vent');
  const t3StairVoid = SLAB_CUTOUTS.find((c) => c.id === 'cutout-t3-stairwell');
  const t3Ext = SHARED_GEOMETRY.t3FloorExtent;
  const tankItem = FURNITURE_ITEMS.find((f) => f.id === 't3-water-tank');
  const rlc = SHARED_GEOMETRY.rearLoggiaCanopy;

  const stair1 = buildSectionStairData(s1, ELEVATIONS.t1.y);
  const stair2 = buildSectionStairData(s2, ELEVATIONS.t2.y);

  const zGrid = [
    { label: '1', z: 0.0 },
    ...BAYS.map((b, idx) => ({ label: String(idx + 2), z: b.zEnd })),
  ];

  const aaCutWalls = WALL_SEGMENTS.filter((w) => w.x <= X_CUT_AA && w.x + w.w >= X_CUT_AA);
  const bayChainStr = BAYS.map((b) => formatM(b.depth)).join(' + ');

  return (
    <g>
      <text x={s(8.0)} y={sy(12.0)} textAnchor="middle" fontSize={15.5} fontWeight={800} fill="var(--cad-ink)">
        KT-04 · MẶT CẮT DỌC A–A′ (V3 TỐI GIẢN · X = {formatM(X_CUT_AA)} m)
      </text>
      <text x={s(8.0)} y={sy(11.68)} textAnchor="middle" fontSize={11} fill="var(--cad-ink-muted)">
        Trục 16,00 m: Mặt tiền Nam tối giản → Thang U 19+19 bậc &amp; Chiếu tới Nam Z=5,00..5,90 + WC xếp chồng → Vườn sau full ngang &amp; Bồn 1.000L (+{formatM(ELEVATIONS.tumRoof.y)} m)
      </text>

      {zGrid.map((g) => (
        <g key={`aa-grid-${g.label}`}>
          <line x1={s(g.z)} y1={sy(11.2)} x2={s(g.z)} y2={sy(-0.7)} stroke="var(--cad-grid)" strokeWidth={0.9} strokeDasharray="10 5 2 5" />
          <circle cx={s(g.z)} cy={sy(11.35)} r={14} fill="var(--cad-paper)" stroke="var(--cad-dim)" strokeWidth={1.2} />
          <text x={s(g.z)} y={sy(11.35) + 4} textAnchor="middle" fontSize={11.5} fontWeight={700} fill="var(--cad-ink)">{g.label}</text>
        </g>
      ))}

      <rect x={s(-1.0)} y={sy(-0.2)} width={s(17.8)} height={s(0.45)} fill="url(#hatch-earth)" opacity={0.6} />
      <line x1={s(-1.0)} y1={sy(-0.2)} x2={s(0.0)} y2={sy(-0.2)} stroke="var(--cad-ink)" strokeWidth={2.2} />

      {/* Stair Skylight & Rear Vent shaft highlights */}
      <rect
        x={s(SKYLIGHT.zStart)}
        y={sy(ELEVATIONS.skylightGlass.y)}
        width={s(SKYLIGHT.depthZ)}
        height={sy(0.0) - sy(ELEVATIONS.skylightGlass.y)}
        fill="var(--cad-sky-glass)"
        opacity={0.2}
      />
      {t2RearVent && (
        <rect
          x={s(t2RearVent.z)}
          y={sy(ELEVATIONS.t3.y)}
          width={s(t2RearVent.d)}
          height={sy(0.0) - sy(ELEVATIONS.t3.y)}
          fill="var(--cad-sky-glass)"
          opacity={0.22}
        />
      )}

      {/* T1 Slab */}
      <rect x={s(0.0)} y={sy(0.0)} width={s(16.0)} height={s(0.2)} fill="var(--cad-slab)" stroke="var(--cad-ink)" strokeWidth={1.6} />

      {/* T2 Floor Slab: solid at Z=0..5.90 (includes South top landing!) and Z=8.80..15.70 */}
      <rect
        x={s(0.0)}
        y={sy(ELEVATIONS.t2.y)}
        width={s(t2StairVoid ? t2StairVoid.z : 5.9)}
        height={s(slabThick)}
        fill="var(--cad-slab)"
        stroke="var(--cad-ink)"
        strokeWidth={1.6}
      />
      <rect
        x={s(t2StairVoid ? t2StairVoid.z + t2StairVoid.d : 8.8)}
        y={sy(ELEVATIONS.t2.y)}
        width={s((t2RearVent ? t2RearVent.z : 15.7) - (t2StairVoid ? t2StairVoid.z + t2StairVoid.d : 8.8))}
        height={s(slabThick)}
        fill="var(--cad-slab)"
        stroke="var(--cad-ink)"
        strokeWidth={1.6}
      />
      {/* T2 Stairwell background dashed slab hint */}
      {t2StairVoid && (
        <rect
          x={s(t2StairVoid.z)}
          y={sy(ELEVATIONS.t2.y)}
          width={s(t2StairVoid.d)}
          height={s(slabThick)}
          fill="none"
          stroke="var(--cad-ink-muted)"
          strokeWidth={1}
          strokeDasharray="5 4"
        />
      )}

      {/* T3 Floor Slab: ONLY Z=0..11.40 (open stairwell Z=5.90..8.80, open Bay 4-5) */}
      <rect
        x={s(0.0)}
        y={sy(ELEVATIONS.t3.y)}
        width={s(t3StairVoid ? t3StairVoid.z : 5.9)}
        height={s(slabThick)}
        fill="var(--cad-slab)"
        stroke="var(--cad-ink)"
        strokeWidth={1.6}
      />
      <rect
        x={s(t3StairVoid ? t3StairVoid.z + t3StairVoid.d : 8.8)}
        y={sy(ELEVATIONS.t3.y)}
        width={s(t3Ext.zEnd - (t3StairVoid ? t3StairVoid.z + t3StairVoid.d : 8.8))}
        height={s(slabThick)}
        fill="var(--cad-slab)"
        stroke="var(--cad-ink)"
        strokeWidth={1.6}
      />

      {/* T2 Rear Drying Loggia polycarbonate canopy */}
      <rect x={s(rlc.zStart)} y={sy(rlc.y)} width={s(rlc.zEnd - rlc.zStart)} height={s(0.06)} fill="var(--cad-glass)" stroke="var(--cad-glass-stroke)" strokeWidth={1.3} />

      {/* Tum BTCT Roof Slab (+9.50) over South Top Landing (5.00..5.90) & Altar (8.80..11.40) */}
      <rect x={s(5.0)} y={sy(ELEVATIONS.tumRoof.y)} width={s(SKYLIGHT.zStart - 5.0)} height={s(roofThick)} fill="var(--cad-slab)" stroke="var(--cad-ink)" strokeWidth={1.6} />
      <rect x={s(SKYLIGHT.zEnd)} y={sy(ELEVATIONS.tumRoof.y)} width={s(t3Ext.zEnd - SKYLIGHT.zEnd)} height={s(roofThick)} fill="var(--cad-slab)" stroke="var(--cad-ink)" strokeWidth={1.6} />

      {/* Stairwell Skylight Curb & Glazing (+9.85 m) */}
      <rect x={s(SKYLIGHT.zStart - 0.12)} y={sy(ELEVATIONS.skylightGlass.y)} width={s(0.12)} height={s(SKYLIGHT.curbHeightM)} fill="var(--cad-wall-ext)" stroke="var(--cad-ink)" strokeWidth={1.2} />
      <rect x={s(SKYLIGHT.zEnd)} y={sy(ELEVATIONS.skylightGlass.y)} width={s(0.12)} height={s(SKYLIGHT.curbHeightM)} fill="var(--cad-wall-ext)" stroke="var(--cad-ink)" strokeWidth={1.2} />
      <rect x={s(SKYLIGHT.zStart - 0.16)} y={sy(ELEVATIONS.skylightGlass.y + 0.04)} width={s(SKYLIGHT.depthZ + 0.32)} height={s(0.06)} fill="var(--cad-glass)" stroke="var(--cad-sky-stroke)" strokeWidth={1.5} />
      <text x={s((SKYLIGHT.zStart + SKYLIGHT.zEnd) / 2)} y={sy(ELEVATIONS.skylightGlass.y + 0.25)} textAnchor="middle" fontSize={10} fontWeight={700} fill="var(--cad-sky-stroke)">
        MÁI KÍNH GIẾNG TRỜI (+{formatM(ELEVATIONS.skylightGlass.y)} m)
      </text>

      {/* Walls intersecting X_CUT_AA */}
      {aaCutWalls.map((w) => renderSectionCutWall(w, 'x', X_CUT_AA, 'aa'))}

      {/* V3 Stairs: Flight 1 (West, dashed) 5.90->7.90, North Mid-Landing 7.90..8.80, Flight 2 (East, solid) 7.90->5.90 */}
      {[
        { spec: s1, data: stair1, baseY: ELEVATIONS.t1.y, key: 's1' },
        { spec: s2, data: stair2, baseY: ELEVATIONS.t2.y, key: 's2' },
      ].map(({ spec, data, baseY, key }) => (
        <g key={`aa-${key}`} className="cad-stair-sec">
          <line
            x1={s(spec.flightZStart)}
            y1={sy(baseY + 0.05)}
            x2={s(spec.flightZEnd)}
            y2={sy(data.westMidY - 0.1)}
            stroke="#64748b"
            strokeWidth={2.2}
            strokeDasharray="5 3"
          />
          {data.flight1.map((st, idx) => (
            <line key={`aa-${key}-f1-${idx}`} x1={s(st.z0)} y1={sy(st.y1)} x2={s(st.z1)} y2={sy(st.y1)} stroke="var(--cad-ink-muted)" strokeWidth={2} strokeDasharray="4 3" />
          ))}
          <rect x={s(spec.midLandingZStart)} y={sy(data.eastMidY)} width={s(spec.landingLengthM)} height={s(0.1)} fill="var(--cad-slab)" stroke="var(--cad-ink)" strokeWidth={1.3} />
          <line
            x1={s(spec.flightZEnd)}
            y1={sy(data.eastMidY + spec.riserHeightM - 0.12)}
            x2={s(spec.flightZStart)}
            y2={sy(data.topY - 0.12)}
            stroke="#475569"
            strokeWidth={3}
          />
          {data.flight2.map((st, idx) => (
            <line key={`aa-${key}-f2-${idx}`} x1={s(st.z0)} y1={sy(st.y1)} x2={s(st.z1)} y2={sy(st.y1)} stroke="var(--cad-ink)" strokeWidth={2.6} />
          ))}
        </g>
      ))}

      {/* Water tank on Altar roof */}
      {tankItem && (
        <g>
          <rect x={s(tankItem.z)} y={sy(tankItem.y + tankItem.h)} width={s(tankItem.d)} height={s(tankItem.h)} rx={6} fill="#cbd5e1" stroke="var(--cad-ink)" strokeWidth={1.3} />
          <text x={s(tankItem.z + tankItem.d / 2)} y={sy(tankItem.y + tankItem.h + 0.25)} textAnchor="middle" fontSize={10} fontWeight={800} fill="var(--cad-accent)">
            Bồn 1.000L (+{formatM(ELEVATIONS.tumRoof.y)} m)
          </text>
        </g>
      )}

      {showFurniture && (
        <g opacity={0.65} fill="var(--cad-furn-fill)" stroke="var(--cad-furn-stroke)" strokeWidth={1.1}>
          {FURNITURE_ITEMS.filter((f) => f.id !== 't3-water-tank' && f.x <= X_CUT_AA && f.x + f.w >= X_CUT_AA).map((f) => (
            <rect key={`sec-f-${f.id}`} x={s(f.z)} y={sy(f.y + f.h)} width={s(f.d)} height={s(f.h)} rx={2} />
          ))}
        </g>
      )}

      {/* Room labels */}
      <g fontSize={10.5} fontWeight={700} fill="var(--cad-ink)" textAnchor="middle">
        <text x={s(1.0)} y={sy(1.7)}>Sân trước</text>
        <text x={s(3.5)} y={sy(1.7)}>Khách mở</text>
        <text x={s(7.4)} y={sy(1.7)}>WC trệt (xếp chồng)</text>
        <text x={s(10.3)} y={sy(1.7)}>Bếp mở</text>
        <text x={s(12.8)} y={sy(1.7)}>Bàn ăn</text>
        <text x={s(14.9)} y={sy(1.5)}>Vườn sau full</text>

        <text x={s(0.5)} y={sy(5.1)}>Ban công</text>
        <text x={s(3.0)} y={sy(5.1)}>PN1 (Bố mẹ)</text>
        <text x={s(5.45)} y={sy(3.85)} fontSize={9} fill="var(--cad-accent)">Chiếu tới</text>
        <text x={s(7.4)} y={sy(5.1)}>WC chung T2</text>
        <text x={s(10.3)} y={sy(5.1)}>PN2 (11t)</text>
        <text x={s(13.3)} y={sy(5.1)}>PN3 (16t &amp; 4t)</text>
        <text x={s(15.3)} y={sy(5.1)}>Lô gia phơi</text>

        <text x={s(2.5)} y={sy(8.1)}>Sân thượng rau</text>
        <text x={s(5.45)} y={sy(7.05)} fontSize={9} fill="var(--cad-accent)">Chiếu tới</text>
        <text x={s(7.3)} y={sy(8.1)}>Lồng thang</text>
        <text x={s(10.1)} y={sy(8.1)}>Phòng thờ</text>
      </g>

      {showWindSun && (
        <g>
          <path
            d={`M ${s(-0.4)} ${sy(1.2)} C ${s(3.0)} ${sy(1.3)}, ${s(5.5)} ${sy(1.8)}, ${s(7.2)} ${sy(6.2)} L ${s(7.2)} ${sy(9.5)}`}
            fill="none"
            stroke="var(--cad-wind)"
            strokeWidth={2.6}
            strokeDasharray="10 6"
            markerEnd="url(#arrow-wind)"
          />
          <path
            d={`M ${s(15.85)} ${sy(2.6)} C ${s(15.85)} ${sy(4.5)}, ${s(15.85)} ${sy(6.5)}, ${s(15.85)} ${sy(8.0)}`}
            fill="none"
            stroke="var(--cad-wind)"
            strokeWidth={2.4}
            strokeDasharray="8 5"
            markerEnd="url(#arrow-wind)"
          />
          <line x1={s(-0.8)} y1={sy(6.4)} x2={s(0.2)} y2={sy(5.1)} stroke="var(--cad-sun)" strokeWidth={2.2} markerEnd="url(#arrow-sun)" />
        </g>
      )}

      {renderElevationMarker(s(-0.2), ELEVATIONS.sidewalk.y, 'Vỉa hè', 'left', 34)}
      {renderElevationMarker(s(-0.2), ELEVATIONS.t1.y, 'Sàn T1', 'left', -6)}
      {renderElevationMarker(s(-0.2), ELEVATIONS.t2.y, 'Sàn T2', 'left')}
      {renderElevationMarker(s(-0.2), ELEVATIONS.t3.y, 'Sàn Tum', 'left')}
      {renderElevationMarker(s(-0.2), ELEVATIONS.tumRoof.y, 'Mái Tum', 'left', 12)}
      {renderElevationMarker(s(-0.2), ELEVATIONS.skylightGlass.y, 'Đỉnh mái kính', 'left', -26)}

      {/* Dynamic Floor-to-Floor Height Chain from ELEVATIONS */}
      <g>
        <line x1={s(16.55)} y1={sy(0.0)} x2={s(16.55)} y2={sy(ELEVATIONS.tumRoof.y)} stroke="var(--cad-dim)" strokeWidth={1.2} />
        {[
          { y0: ELEVATIONS.t1.y, y1: ELEVATIONS.t2.y, label: `${formatM(ELEVATIONS.t1.floorToFloorHeight ?? 3.4)} m` },
          { y0: ELEVATIONS.t2.y, y1: ELEVATIONS.t3.y, label: `${formatM(ELEVATIONS.t2.floorToFloorHeight ?? 3.2)} m` },
          { y0: ELEVATIONS.t3.y, y1: ELEVATIONS.tumRoof.y, label: `${formatM(ELEVATIONS.t3.floorToFloorHeight ?? 2.9)} m` },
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
        <line x1={s(16.55) - 5} y1={sy(ELEVATIONS.tumRoof.y) + 5} x2={s(16.55) + 5} y2={sy(ELEVATIONS.tumRoof.y) - 5} stroke="var(--cad-dim)" strokeWidth={1.8} />
      </g>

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
  const slabThick = SHARED_GEOMETRY.slabThicknessM;
  const roofThick = SHARED_GEOMETRY.roofThicknessM;
  const bbCutWalls = WALL_SEGMENTS.filter((w) => w.z <= Z_CUT_BB && w.z + w.d >= Z_CUT_BB);
  const tankItem = FURNITURE_ITEMS.find((f) => f.id === 't3-water-tank');

  const xSegments = [
    { label: formatM(cs.westWall), x0: 0.0, w: cs.westWall },
    { label: `${formatM(cs.stairWell)} (Thang U)`, x0: 0.2, w: cs.stairWell },
    { label: formatM(cs.partitionWest), x0: 2.05, w: cs.partitionWest },
    { label: `${formatM(cs.wcZone)} (WC T1/T2)`, x0: 2.16, w: cs.wcZone },
    { label: formatM(cs.partitionEast), x0: 3.29, w: cs.partitionEast },
    { label: `${formatM(cs.eastCorridor)} (Hành lang)`, x0: 3.4, w: cs.eastCorridor },
    { label: formatM(cs.eastWall), x0: 4.3, w: cs.eastWall },
  ];

  const stairSpecs = [
    { spec: STAIRS.t1ToT2, baseY: ELEVATIONS.t1.y },
    { spec: STAIRS.t2ToT3, baseY: ELEVATIONS.t2.y },
  ];

  return (
    <g>
      <text x={s(2.25)} y={sy(12.0)} textAnchor="middle" fontSize={15.5} fontWeight={800} fill="var(--cad-ink)">
        KT-05 · MẶT CẮT NGANG B–B′ (TRỤC WC XẾP CHỒNG KHOANG 2 · Z = {formatM(cs.cutZ)} m)
      </text>
      <text x={s(2.25)} y={sy(11.68)} textAnchor="middle" fontSize={11} fill="var(--cad-ink-muted)">
        Mặt cắt X = {formatM(cs.westWall)} + {formatM(cs.stairWell)} + {formatM(cs.partitionWest)} + {formatM(cs.wcZone)} + {formatM(cs.partitionEast)} + {formatM(cs.eastCorridor)} + {formatM(cs.eastWall)} = {formatM(cs.totalM)} m
      </text>

      {[
        { label: 'A (Tây)', x: 0.1 },
        { label: 'B (Đông)', x: 4.4 },
      ].map((g) => (
        <g key={`bb-grid-${g.label}`}>
          <line x1={s(g.x)} y1={sy(11.15)} x2={s(g.x)} y2={sy(-0.7)} stroke="var(--cad-grid)" strokeWidth={0.9} strokeDasharray="10 5 2 5" />
          <circle cx={s(g.x)} cy={sy(11.3)} r={15} fill="var(--cad-paper)" stroke="var(--cad-dim)" strokeWidth={1.2} />
          <text x={s(g.x)} y={sy(11.3) + 4} textAnchor="middle" fontSize={11} fontWeight={700} fill="var(--cad-ink)">{g.label[0]}</text>
        </g>
      ))}

      <rect x={s(-1.6)} y={sy(SHARED_GEOMETRY.neighbors.westHeightM)} width={s(1.6)} height={s(SHARED_GEOMETRY.neighbors.westHeightM + 0.2)} fill="none" stroke="var(--cad-grid)" strokeWidth={1.2} strokeDasharray="8 6" />
      <text x={s(-0.8)} y={sy(5.0)} textAnchor="middle" fontSize={10.5} fill="var(--cad-ink-muted)">Nhà kề Tây</text>
      <rect x={s(4.5)} y={sy(SHARED_GEOMETRY.neighbors.eastHeightM)} width={s(1.6)} height={s(SHARED_GEOMETRY.neighbors.eastHeightM + 0.2)} fill="none" stroke="var(--cad-grid)" strokeWidth={1.2} strokeDasharray="8 6" />
      <text x={s(5.3)} y={sy(5.0)} textAnchor="middle" fontSize={10.5} fill="var(--cad-ink-muted)">Nhà kề Đông</text>

      {/* Stair Skylight vertical shaft */}
      <rect x={s(SKYLIGHT.xStart)} y={sy(ELEVATIONS.skylightGlass.y)} width={s(SKYLIGHT.widthX)} height={sy(0.0) - sy(ELEVATIONS.skylightGlass.y)} fill="var(--cad-sky-glass)" opacity={0.2} />

      {/* Ground slab */}
      <rect x={s(0.0)} y={sy(0.0)} width={s(4.5)} height={s(0.2)} fill="var(--cad-slab)" stroke="var(--cad-ink)" strokeWidth={1.5} />

      {/* T2 Slab (open at stairwell 0.20..2.05) */}
      <rect x={s(2.05)} y={sy(ELEVATIONS.t2.y)} width={s(2.25)} height={s(slabThick)} fill="var(--cad-slab)" stroke="var(--cad-ink)" strokeWidth={1.5} />

      {/* T3 Slab (X=2.05..3.40; East corridor X=3.40..4.30 stays OPEN under poly canopy) */}
      <rect x={s(2.05)} y={sy(ELEVATIONS.t3.y)} width={s(1.35)} height={s(slabThick)} fill="var(--cad-slab)" stroke="var(--cad-ink)" strokeWidth={1.5} />
      <rect x={s(SHARED_GEOMETRY.coreEastSkylight.xStart)} y={sy(SHARED_GEOMETRY.coreEastSkylight.y + 0.03)} width={s(SHARED_GEOMETRY.coreEastSkylight.xEnd - SHARED_GEOMETRY.coreEastSkylight.xStart)} height={s(0.06)} fill="var(--cad-glass)" stroke="var(--cad-sky-stroke)" strokeWidth={1.3} />

      {/* Tum Roof Slab (X=0.0..3.40; open at skylight 0.20..2.05) */}
      <rect x={s(0.0)} y={sy(ELEVATIONS.tumRoof.y)} width={s(SKYLIGHT.xStart)} height={s(roofThick)} fill="var(--cad-slab)" stroke="var(--cad-ink)" strokeWidth={1.5} />
      <rect x={s(SKYLIGHT.xEnd)} y={sy(ELEVATIONS.tumRoof.y)} width={s(3.4 - SKYLIGHT.xEnd)} height={s(roofThick)} fill="var(--cad-slab)" stroke="var(--cad-ink)" strokeWidth={1.5} />

      {tankItem && (
        <g>
          <rect x={s(tankItem.x)} y={sy(tankItem.y + tankItem.h)} width={s(tankItem.w)} height={s(tankItem.h)} rx={6} fill="#cbd5e1" stroke="var(--cad-ink)" strokeWidth={1.3} />
          <text x={s(tankItem.x + tankItem.w / 2)} y={sy(tankItem.y + tankItem.h + 0.22)} textAnchor="middle" fontSize={9.5} fontWeight={800} fill="var(--cad-accent)">
            Bồn đứng 1.000L (7cm/7cm)
          </text>
        </g>
      )}

      {/* Skylight curb & glass */}
      <rect x={s(SKYLIGHT.xStart - 0.1)} y={sy(ELEVATIONS.skylightGlass.y)} width={s(0.1)} height={s(SKYLIGHT.curbHeightM)} fill="var(--cad-wall-ext)" stroke="var(--cad-ink)" strokeWidth={1.2} />
      <rect x={s(SKYLIGHT.xEnd)} y={sy(ELEVATIONS.skylightGlass.y)} width={s(0.1)} height={s(SKYLIGHT.curbHeightM)} fill="var(--cad-wall-ext)" stroke="var(--cad-ink)" strokeWidth={1.2} />
      <rect x={s(SKYLIGHT.xStart - 0.14)} y={sy(ELEVATIONS.skylightGlass.y + 0.04)} width={s(SKYLIGHT.widthX + 0.28)} height={s(0.06)} fill="var(--cad-glass)" stroke="var(--cad-sky-stroke)" strokeWidth={1.5} />

      {bbCutWalls.map((w) => renderSectionCutWall(w, 'z', Z_CUT_BB, 'bb'))}

      {/* Open-riser stair rungs directly from STAIRS specs */}
      {stairSpecs.map(({ spec, baseY }, fIdx) => {
        const wx0 = spec.xStart;
        const wx1 = wx0 + spec.westFlightWidthM;
        const ex0 = wx1 + spec.railingGapM;
        const ex1 = ex0 + spec.eastFlightWidthM;
        const gapMidX = wx1 + spec.railingGapM / 2;
        return (
          <g key={`bb-stair-${fIdx}`}>
            {Array.from({ length: spec.treadsPerFlight }).map((_, rIdx) => {
              const tyW = baseY + (rIdx + 1) * spec.riserHeightM;
              const tyE = baseY + (spec.treadsPerFlight + 3 + rIdx) * spec.riserHeightM;
              return (
                <g key={`bb-rung-${fIdx}-${rIdx}`}>
                  <line x1={s(wx0 + 0.02)} y1={sy(tyW)} x2={s(wx1 - 0.02)} y2={sy(tyW)} stroke="var(--cad-ink)" strokeWidth={2.3} />
                  <line x1={s(ex0 + 0.02)} y1={sy(tyE)} x2={s(ex1 - 0.02)} y2={sy(tyE)} stroke="var(--cad-ink)" strokeWidth={2.3} />
                </g>
              );
            })}
            <line x1={s(gapMidX)} y1={sy(baseY)} x2={s(gapMidX)} y2={sy(baseY + spec.totalRiseM + 0.9)} stroke="var(--cad-glass-stroke)" strokeWidth={2.5} />
          </g>
        );
      })}

      {/* Labels showing stacked WC shaft */}
      <text x={s(2.72)} y={sy(1.7)} textAnchor="middle" fontSize={10} fontWeight={700} fill="var(--cad-ink)">WC trệt</text>
      <text x={s(2.72)} y={sy(5.0)} textAnchor="middle" fontSize={10} fontWeight={700} fill="var(--cad-ink)">WC chung T2</text>
      <text x={s(3.85)} y={sy(1.7)} textAnchor="middle" fontSize={9.5} fontWeight={700} fill="var(--cad-ink)">Lối 0,90m</text>
      <text x={s(3.85)} y={sy(5.0)} textAnchor="middle" fontSize={9.5} fontWeight={700} fill="var(--cad-ink)">Hành lang</text>
      <text x={s(2.7)} y={sy(8.1)} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="var(--cad-ink)">Sảnh Tum</text>
      <text x={s(3.85)} y={sy(7.2)} textAnchor="middle" fontSize={9} fontWeight={700} fill="var(--cad-sky-stroke)">Mái Poly</text>

      {showWindSun && (
        <path
          d={`M ${s(3.85)} ${sy(1.2)} C ${s(2.5)} ${sy(2.8)}, ${s(1.4)} ${sy(5.0)}, ${s(1.15)} ${sy(9.6)}`}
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

      <g>
        <line x1={s(0)} y1={sy(-0.8)} x2={s(4.5)} y2={sy(-0.8)} stroke="var(--cad-dim)" strokeWidth={1.2} />
        {xSegments.map((seg, i) => (
          <g key={`bb-dim-${i}`}>
            <line x1={s(seg.x0) - 4} y1={sy(-0.8) + 4} x2={s(seg.x0) + 4} y2={sy(-0.8) - 4} stroke="var(--cad-dim)" strokeWidth={1.6} />
            <text x={s(seg.x0 + seg.w / 2)} y={sy(i % 2 === 0 ? -1.04 : -1.3)} textAnchor="middle" fontSize={9.5} fontWeight={700} fill="var(--cad-ink)">
              {seg.label}
            </text>
          </g>
        ))}
        <line x1={s(4.5) - 4} y1={sy(-0.8) + 4} x2={s(4.5) + 4} y2={sy(-0.8) - 4} stroke="var(--cad-dim)" strokeWidth={1.6} />
        <text x={s(2.25)} y={sy(-1.62)} textAnchor="middle" fontSize={12.5} fontWeight={800} fill="var(--cad-accent)">
          TỔNG MẶT CẮT NGANG: {formatM(cs.totalM)} m
        </text>
      </g>

      <g transform="translate(650, 140)">
        <rect x={0} y={0} width={520} height={320} rx={8} fill="var(--cad-panel)" stroke="var(--cad-border)" strokeWidth={1.3} />
        <text x={20} y={32} fontSize={14} fontWeight={800} fill="var(--cad-accent)">
          CHÚ THÍCH TRỤC KỸ THUẬT &amp; THANG V3 (Z = {formatM(cs.cutZ)} m)
        </text>
        <text x={20} y={68} fontSize={12} fill="var(--cad-ink)">
          • Tường biên Tây / Đông: 0,20 m + Thang U BTCT: {formatM(STAIRS.t1ToT2.totalWidthM)} m ({formatM(STAIRS.t1ToT2.westFlightWidthM)} + {formatM(STAIRS.t1ToT2.railingGapM)} + {formatM(STAIRS.t1ToT2.eastFlightWidthM)})
        </text>
        <text x={20} y={98} fontSize={12} fill="var(--cad-ink)">
          • WC chung T2 ({formatM(cs.wcZone)} m) xếp chồng 100% lên WC trệt → 1 trục ống nước
        </text>
        <text x={20} y={128} fontSize={12} fill="var(--cad-ink)">
          • Bếp mở T1 (Z=8,80) áp lưng trực tiếp vào trục nước WC
        </text>
        <text x={20} y={158} fontSize={12} fill="var(--cad-ink)">
          • Hành lang Đông {formatM(cs.eastCorridor)} m thông suốt từ Nam tới Bắc
        </text>
        <text x={20} y={196} fontSize={12} fontWeight={700} fill="var(--cad-sky-stroke)">
          • Giếng trời thang {formatM(SKYLIGHT.widthX)} × {formatM(SKYLIGHT.depthZ)} m (+{formatM(ELEVATIONS.skylightGlass.y)} m)
        </text>
        <text x={20} y={248} fontSize={11.5} fontWeight={700} fill="var(--cad-ink)">
          Dự phòng kết cấu móng/cột/dầm cho quy mô tối đa 3 tầng + 1 tum.
        </text>
      </g>
    </g>
  );
}

function renderElevSouth(showWindSun: boolean): React.ReactElement {
  const t1Door = DOOR_OPENINGS.find((d) => d.id === 'sd-t1-front');
  const t2Door = DOOR_OPENINGS.find((d) => d.id === 'sd-t2-balcony');
  const t3Door = DOOR_OPENINGS.find((d) => d.id === 'sd-t3-terrace');
  const t2Parapet = WALL_SEGMENTS.find((w) => w.id === 'w-t2-balcony-parapet');
  const t3Parapet = WALL_SEGMENTS.find((w) => w.id === 'w-t3-front-parapet');
  const lv = SHARED_GEOMETRY.facade.louvers;

  return (
    <g>
      <text x={s(2.25)} y={sy(12.0)} textAnchor="middle" fontSize={15.5} fontWeight={800} fill="var(--cad-ink)">
        KT-06 · MẶT ĐỨNG CHÍNH HƯỚNG NAM — HIỆN ĐẠI TỐI GIẢN V3 (4,50 M)
      </text>
      <text x={s(2.25)} y={sy(11.68)} textAnchor="middle" fontSize={11} fill="var(--cad-ink-muted)">
        Hình khối vuông vức tối giản (bỏ vòm &amp; pergola) – Lam thép hộp Tây–Nam – Sân thượng trồng rau mở
      </text>

      <rect x={s(-1.6)} y={sy(SHARED_GEOMETRY.neighbors.westHeightM)} width={s(1.6)} height={s(SHARED_GEOMETRY.neighbors.westHeightM + 0.2)} fill="none" stroke="var(--cad-grid)" strokeWidth={1.2} strokeDasharray="8 6" />
      <rect x={s(4.5)} y={sy(SHARED_GEOMETRY.neighbors.eastHeightM)} width={s(1.6)} height={s(SHARED_GEOMETRY.neighbors.eastHeightM + 0.2)} fill="none" stroke="var(--cad-grid)" strokeWidth={1.2} strokeDasharray="8 6" />
      <line x1={s(-1.6)} y1={sy(-0.2)} x2={s(6.1)} y2={sy(-0.2)} stroke="var(--cad-ink)" strokeWidth={2.2} />

      {/* Background Skylight peak & Tum core massing */}
      <rect x={s(0.0)} y={sy(ELEVATIONS.tumRoof.y)} width={s(4.5)} height={s(ELEVATIONS.tumRoof.y - ELEVATIONS.t3.y)} fill="#ede6d9" stroke="var(--cad-ink)" strokeWidth={1.1} opacity={0.65} />
      <rect x={s(SKYLIGHT.xStart)} y={sy(ELEVATIONS.skylightGlass.y)} width={s(SKYLIGHT.widthX)} height={s(SKYLIGHT.curbHeightM)} fill="var(--cad-sky-glass)" stroke="var(--cad-sky-stroke)" strokeWidth={1.2} />

      {/* T1 + T2 main minimalist facade frame */}
      <rect x={s(0.0)} y={sy(ELEVATIONS.t3.y)} width={s(4.5)} height={s(ELEVATIONS.t3.y)} fill="#f1ece1" stroke="var(--cad-ink)" strokeWidth={1.8} />

      {/* T1 Front Opening from sd-t1-front */}
      {t1Door && (
        <rect x={s(t1Door.x)} y={sy(t1Door.heightM)} width={s(t1Door.widthM)} height={s(t1Door.heightM)} fill="var(--cad-glass)" opacity={0.45} stroke="var(--cad-glass-stroke)" strokeWidth={1.3} />
      )}
      <rect x={s(3.65)} y={sy(0.6)} width={s(0.62)} height={s(0.6)} fill="var(--cad-plant-fill)" stroke="var(--cad-plant-stroke)" strokeWidth={1.3} />

      {/* T2 Rectangular Minimalist Balcony Frame & Door from sd-t2-balcony */}
      <rect x={s(0.2)} y={sy(ELEVATIONS.t3.y - 0.24)} width={s(4.1)} height={s(ELEVATIONS.t3.y - 0.24 - ELEVATIONS.t2.y)} fill="var(--cad-paper)" stroke="var(--cad-ink)" strokeWidth={1.4} />
      {t2Door && (
        <rect x={s(t2Door.x)} y={sy(ELEVATIONS.t2.y + t2Door.heightM)} width={s(t2Door.widthM)} height={s(t2Door.heightM)} fill="var(--cad-glass)" opacity={0.42} stroke="var(--cad-glass-stroke)" strokeWidth={1.2} />
      )}

      {/* 7 Minimalist SW Steel-Box Sun Louvers from SHARED_GEOMETRY */}
      {Array.from({ length: lv.count }).map((_, i) => (
        <rect
          key={`es-louver-${i}`}
          x={s(lv.xStart + i * lv.stepX)}
          y={sy(lv.yStart + lv.heightM)}
          width={s(lv.widthM)}
          height={s(lv.heightM)}
          fill="#334155"
          stroke="#0f172a"
          strokeWidth={0.6}
        />
      ))}

      {/* T2 Parapet + Planter */}
      {t2Parapet && (
        <rect x={s(t2Parapet.x)} y={sy(t2Parapet.yBase + t2Parapet.heightM)} width={s(t2Parapet.w)} height={s(t2Parapet.heightM)} fill="var(--cad-glass)" opacity={0.3} stroke="var(--cad-ink)" strokeWidth={1.2} />
      )}
      <rect x={s(1.75)} y={sy(ELEVATIONS.t2.y + 0.72)} width={s(2.45)} height={s(0.32)} rx={3} fill="var(--cad-plant-fill)" stroke="var(--cad-plant-stroke)" strokeWidth={1.2} />

      {/* T3 Terrace Parapet & Door */}
      {t3Parapet && (
        <rect x={s(t3Parapet.x)} y={sy(t3Parapet.yBase + t3Parapet.heightM)} width={s(t3Parapet.w)} height={s(t3Parapet.heightM)} fill="var(--cad-glass)" opacity={0.28} stroke="var(--cad-ink)" strokeWidth={1.4} />
      )}
      {t3Door && (
        <rect x={s(t3Door.x)} y={sy(ELEVATIONS.t3.y + t3Door.heightM)} width={s(t3Door.widthM)} height={s(t3Door.heightM)} fill="var(--cad-glass)" opacity={0.35} stroke="var(--cad-glass-stroke)" strokeWidth={1.1} />
      )}

      {showWindSun && (
        <g>
          {[0, 1, 2].map((i) => (
            <line
              key={`es-sun-${i}`}
              x1={s(-1.1 + i * 0.45)}
              y1={sy(8.1 - i * 0.6)}
              x2={s(0.35)}
              y2={sy(5.8 - i * 0.6)}
              stroke="var(--cad-sun)"
              strokeWidth={2.2}
              markerEnd="url(#arrow-sun)"
            />
          ))}
          <text x={s(-0.85)} y={sy(8.5)} fontSize={10.5} fontWeight={700} fill="var(--cad-sun)">Nắng Tây–Nam</text>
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
        <rect x={0} y={0} width={520} height={310} rx={8} fill="var(--cad-panel)" stroke="var(--cad-border)" strokeWidth={1.3} />
        <text x={20} y={32} fontSize={14} fontWeight={800} fill="var(--cad-accent)">
          MẶT ĐỨNG HIỆN ĐẠI TỐI GIẢN V3 (&lt; 1 TỶ)
        </text>
        <text x={20} y={68} fontSize={12} fill="var(--cad-ink)">
          • Tầng 1: Sân trước lùi 2,00 m + vách kính 2 lùa giữa &amp; 2 cố định
        </text>
        <text x={20} y={98} fontSize={12} fill="var(--cad-ink)">
          • Tầng 2: Khung ban công chữ nhật tối giản (bỏ vòm cong tiết kiệm chi phí)
        </text>
        <text x={20} y={128} fontSize={12} fill="var(--cad-ink)">
          • {lv.count} thanh lam thép hộp sơn tĩnh điện chắn nắng Tây–Nam
        </text>
        <text x={20} y={158} fontSize={12} fill="var(--cad-ink)">
          • Tầng Tum: Sân thượng mở + mép Tum lùi về X=3,40 m (lấy sáng dải Đông)
        </text>
        <text x={20} y={188} fontSize={12} fill="var(--cad-ink)">
          • Mái: Bồn đứng 1.000 L Ø0,96 m đặt đối xứng trên lõi WC (+{formatM(ELEVATIONS.tumRoof.y)} m)
        </text>
      </g>
    </g>
  );
}

function renderElevNorth(showWindSun: boolean): React.ReactElement {
  const nx = (xM: number) => s(4.5 - xM);
  const tankItem = FURNITURE_ITEMS.find((f) => f.id === 't3-water-tank');
  const rearLouver = WINDOW_OPENINGS.find((w) => w.id === 'win-t1-rear-louvers');
  const pn3Slider = DOOR_OPENINGS.find((d) => d.id === 'sd-t2-pn3-loggia');
  const rlc = SHARED_GEOMETRY.rearLoggiaCanopy;
  const cs = SHARED_GEOMETRY.corridorSkylight;

  return (
    <g>
      <text x={s(2.25)} y={sy(12.0)} textAnchor="middle" fontSize={15.5} fontWeight={800} fill="var(--cad-ink)">
        KT-07 · MẶT ĐỨNG SAU HƯỚNG BẮC V3 (NHÌN TỪ PHÍA BẮC)
      </text>
      <text x={s(2.25)} y={sy(11.68)} textAnchor="middle" fontSize={11} fill="var(--cad-ink-muted)">
        Trục B Đông (trái) → Trục A Tây (phải) · Vườn sau full ngang 4,10 m – Lô gia phơi T2 – Khoảng trời mở trên Tum
      </text>

      <rect x={s(-1.6)} y={sy(SHARED_GEOMETRY.neighbors.eastHeightM)} width={s(1.6)} height={s(SHARED_GEOMETRY.neighbors.eastHeightM + 0.2)} fill="none" stroke="var(--cad-grid)" strokeWidth={1.2} strokeDasharray="8 6" />
      <rect x={s(4.5)} y={sy(SHARED_GEOMETRY.neighbors.westHeightM)} width={s(1.6)} height={s(SHARED_GEOMETRY.neighbors.westHeightM + 0.2)} fill="none" stroke="var(--cad-grid)" strokeWidth={1.2} strokeDasharray="8 6" />
      <line x1={s(-1.6)} y1={sy(-0.2)} x2={s(6.1)} y2={sy(-0.2)} stroke="var(--cad-ink)" strokeWidth={2.2} />

      {/* Background Tum Altar (0.2..3.0) + Tum Core (3.0..3.4) silhouette; East strip X=3.40..4.30 open above poly! */}
      <rect x={nx(3.0)} y={sy(ELEVATIONS.tumRoof.y)} width={s(3.0)} height={s(ELEVATIONS.tumRoof.y - ELEVATIONS.t3.y)} fill="#ede6d9" stroke="var(--cad-ink)" strokeWidth={1.2} opacity={0.75} />
      <rect x={nx(3.4)} y={sy(ELEVATIONS.tumRoof.y)} width={s(0.4)} height={s(ELEVATIONS.tumRoof.y - ELEVATIONS.t3.y)} fill="#e2ddd3" stroke="var(--cad-ink)" strokeWidth={1} opacity={0.55} />
      <rect x={nx(cs.xEnd)} y={sy(cs.y + 0.08)} width={s(cs.xEnd - cs.xStart)} height={s(0.08)} fill="var(--cad-sky-glass)" stroke="var(--cad-sky-stroke)" strokeWidth={1.1} />
      <rect x={nx(SKYLIGHT.xEnd)} y={sy(ELEVATIONS.skylightGlass.y)} width={s(SKYLIGHT.widthX)} height={s(SKYLIGHT.curbHeightM)} fill="var(--cad-sky-glass)" stroke="var(--cad-sky-stroke)" strokeWidth={1.2} />

      {/* T1 Rear Wall + Full-Width Storm Louvers */}
      <rect x={s(0.0)} y={sy(ELEVATIONS.t2.y)} width={s(4.5)} height={s(ELEVATIONS.t2.y)} fill="#f1f5f9" stroke="var(--cad-ink)" strokeWidth={1.6} />
      {rearLouver && (
        <g>
          <rect
            x={nx(rearLouver.x + rearLouver.widthM)}
            y={sy(rearLouver.headY)}
            width={s(rearLouver.widthM)}
            height={s(rearLouver.headY - rearLouver.sillY)}
            fill="var(--cad-outdoor)"
            stroke="var(--cad-wind)"
            strokeWidth={1.3}
          />
          {[0, 1, 2, 3].map((idx) => (
            <line
              key={`en-lv-${idx}`}
              x1={nx(rearLouver.x + rearLouver.widthM - 0.05)}
              y1={sy(rearLouver.sillY + 0.18 + idx * 0.22)}
              x2={nx(rearLouver.x + 0.05)}
              y2={sy(rearLouver.sillY + 0.18 + idx * 0.22)}
              stroke="var(--cad-wind)"
              strokeWidth={1.5}
            />
          ))}
        </g>
      )}
      <text x={s(2.25)} y={sy(1.4)} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="var(--cad-plant-stroke)">
        Lam bão Y &gt; 2,10 m (Full ngang 3,60 m) &amp; Vườn sau T1
      </text>

      {/* T2 Rear Drying Loggia + PN3 Slider */}
      <rect x={s(0.0)} y={sy(ELEVATIONS.t3.y)} width={s(4.5)} height={s(ELEVATIONS.t3.y - ELEVATIONS.t2.y)} fill="#f1ece1" stroke="var(--cad-ink)" strokeWidth={1.8} />
      <rect x={s(0.2)} y={sy(ELEVATIONS.t3.y - 0.16)} width={s(4.1)} height={s(2.0)} fill="var(--cad-paper)" stroke="var(--cad-ink)" strokeWidth={1.3} />
      {pn3Slider && (
        <rect
          x={nx(pn3Slider.x + pn3Slider.widthM)}
          y={sy(ELEVATIONS.t2.y + pn3Slider.heightM)}
          width={s(pn3Slider.widthM)}
          height={s(pn3Slider.heightM)}
          fill="var(--cad-glass)"
          opacity={0.45}
          stroke="var(--cad-glass-stroke)"
          strokeWidth={1.2}
        />
      )}
      <rect x={s(0.2)} y={sy(ELEVATIONS.t2.y + 1.05)} width={s(4.1)} height={s(1.05)} fill="var(--cad-glass)" opacity={0.3} stroke="var(--cad-ink)" strokeWidth={1.2} />
      <rect x={nx(rlc.xEnd)} y={sy(rlc.y + 0.06)} width={s(rlc.xEnd - rlc.xStart)} height={s(0.06)} fill="var(--cad-sky-glass)" stroke="var(--cad-glass-stroke)" strokeWidth={1.2} />

      {/* Elevated 1,000L Water Tank on Altar roof (+9.50 m) */}
      {tankItem && (
        <g>
          <rect x={nx(tankItem.x + tankItem.w)} y={sy(tankItem.y + tankItem.h)} width={s(tankItem.w)} height={s(tankItem.h)} rx={10} fill="#cbd5e1" stroke="var(--cad-ink)" strokeWidth={1.4} />
          <text x={nx(tankItem.x + tankItem.w / 2)} y={sy(tankItem.y + tankItem.h + 0.25)} textAnchor="middle" fontSize={10} fontWeight={800} fill="var(--cad-accent)">
            Bồn 1.000L (+{formatM(ELEVATIONS.tumRoof.y)} m)
          </text>
        </g>
      )}

      {showWindSun && (
        <path
          d={`M ${s(2.25)} ${sy(2.4)} C ${s(2.25)} ${sy(5.0)}, ${s(2.25)} ${sy(7.8)}, ${s(2.25)} ${sy(10.0)}`}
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
        MẶT SAU BẮC V3: 4,50 m (TRỤC B ĐÔNG TRÁI — TRỤC A TÂY PHẢI)
      </text>

      <g transform="translate(650, 140)">
        <rect x={0} y={0} width={520} height={310} rx={8} fill="var(--cad-panel)" stroke="var(--cad-border)" strokeWidth={1.3} />
        <text x={20} y={32} fontSize={14} fontWeight={800} fill="var(--cad-accent)">
          GIẢI PHÁP MẶT ĐỨNG SAU V3 (HƯỚNG BẮC)
        </text>
        <text x={20} y={68} fontSize={12} fill="var(--cad-ink)">
          • Tầng 1: Bỏ WC cuối nhà → Vườn sau ưa bóng 8,20 m² + lam bão 3,60 m
        </text>
        <text x={20} y={98} fontSize={12} fill="var(--cad-ink)">
          • Tầng 2: Lô gia giặt phơi (14,80..15,55) + khe thoáng 0,45 m xuống T1
        </text>
        <text x={20} y={128} fontSize={12} fill="var(--cad-ink)">
          • Tầng Tum: Cắt lùi mép Đông về X=3,40 m &amp; chừa trống Phòng thờ X=3,00..4,30
        </text>
        <text x={20} y={158} fontSize={12} fill="var(--cad-ink)">
          • Hành lang Đông T2 lợp poly dốc 5% đón nắng suốt từ Khoang 2 ra Lô gia
        </text>
        <text x={20} y={188} fontSize={12} fill="var(--cad-ink)">
          • Bồn đứng 1.000 L Ø0,96 m trên mái lõi WC (+{formatM(ELEVATIONS.tumRoof.y)} m) cách bàn thờ 3,5 m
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
      aria-label={`Bản vẽ kỹ thuật ${mode}`}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <pattern id="hatch-earth" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="12" stroke="var(--cad-ink-muted)" strokeWidth="1.2" opacity="0.45" />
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
