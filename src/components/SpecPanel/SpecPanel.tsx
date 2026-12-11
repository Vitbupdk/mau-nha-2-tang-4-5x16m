import { useState } from 'react';
import {
  AlertTriangle,
  Compass,
  Layers,
  Palette,
  Ruler,
  ShieldCheck,
  Sun,
} from 'lucide-react';
import {
  AREA_SUMMARY,
  BAYS,
  CONFLICT_RESOLUTIONS,
  ELEVATIONS,
  HOUSE_SPEC,
  MATERIAL_PALETTE,
  PHU_LY_LATITUDE,
  SKYLIGHT,
  STAIRS,
  type FloorId,
} from '../../data/houseSpec';

type FloorFilter = 'EVERY' | 'ALL' | FloorId;

const FLOOR_LABELS: Record<FloorId | 'ALL', string> = {
  ALL: 'Tổng thể',
  T1: 'Tầng 1',
  T2: 'Tầng 2',
  T3: 'Tầng 3 / Tum',
};

function getFloorBadgeClass(floor: FloorId | 'ALL'): string {
  switch (floor) {
    case 'T1':
      return 'floor-badge is-t1';
    case 'T2':
      return 'floor-badge is-t2';
    case 'T3':
      return 'floor-badge is-t3';
    default:
      return 'floor-badge is-all';
  }
}

export function SpecPanel(): JSX.Element {
  const [floorFilter, setFloorFilter] = useState<FloorFilter>('EVERY');

  const filteredAreas =
    floorFilter === 'EVERY'
      ? AREA_SUMMARY
      : AREA_SUMMARY.filter((row) => row.floor === floorFilter);

  const elevationRows = [
    ELEVATIONS.sidewalk,
    ELEVATIONS.t1,
    ELEVATIONS.t2,
    ELEVATIONS.t3,
    ELEVATIONS.tumRoof,
    ELEVATIONS.skylightGlass,
  ];

  const stairRows = [STAIRS.t1ToT2, STAIRS.t2ToT3];
  const cs = HOUSE_SPEC.t2CoreCrossSectionX;
  const bayChainCompact = BAYS.map((b) => b.depth.toFixed(1).replace('.', ',')).join(' + ');

  return (
    <div className="spec-scroll-area">
      <div className="spec-container">
        {/* KPI Strip */}
        <section className="kpi-grid" aria-label={`Thông số tổng quan ${HOUSE_SPEC.version}`}>
          <article className="kpi-card">
            <div className="kpi-label">
              <Ruler size={14} />
              <span>Diện tích &amp; Quy đổi ({HOUSE_SPEC.version})</span>
            </div>
            <div className="kpi-value mono">4,5 × 16 m = 72 m²</div>
            <div className="kpi-sub">
              Quy đổi ~{(AREA_SUMMARY.find((r) => r.floor === 'ALL' && r.zone.includes('quy đổi'))?.areaM2 ?? 163.6).toFixed(1).replace('.', ',')} m² (tối ưu &lt; 1 tỷ) · {HOUSE_SPEC.location.facingLabel} ({PHU_LY_LATITUDE}°N)
            </div>
          </article>

          <article className="kpi-card">
            <div className="kpi-label">
              <Layers size={14} />
              <span>Trục 5 khoang {HOUSE_SPEC.version}</span>
            </div>
            <div className="kpi-value mono">{bayChainCompact} = 16,0 m</div>
            <div className="kpi-sub">
              Khách mở + Bếp–Ăn 5,00 m · Vườn sau 8,20 m² · 3 PN T2 + Lô gia tách biệt
            </div>
          </article>

          <article className="kpi-card">
            <div className="kpi-label">
              <Compass size={14} />
              <span>Thang U BTCT kín cổ lát SPC</span>
            </div>
            <div className="kpi-value mono">
              {STAIRS.t1ToT2.risers} + {STAIRS.t2ToT3.risers} bậc (Blondel{' '}
              {STAIRS.t1ToT2.blondelMm}/{STAIRS.t2ToT3.blondelMm} mm)
            </div>
            <div className="kpi-sub">
              0 bậc chéo · Chiếu tới Nam Z={STAIRS.t1ToT2.topLandingZStart.toFixed(2).replace('.', ',')}..{STAIRS.t1ToT2.topLandingZEnd.toFixed(2).replace('.', ',')} m
            </div>
          </article>

          <article className="kpi-card">
            <div className="kpi-label">
              <Sun size={14} />
              <span>Mái sáng &amp; Bồn nước</span>
            </div>
            <div className="kpi-value mono">
              {SKYLIGHT.widthX.toFixed(2).replace('.', ',')} ×{' '}
              {SKYLIGHT.depthZ.toFixed(2).replace('.', ',')} m (
              {SKYLIGHT.areaM2.toFixed(2).replace('.', ',')} m²)
            </div>
            <div className="kpi-sub">
              Đỉnh +{SKYLIGHT.roofElevationM.toFixed(2).replace('.', ',')} m · Hành lang sáng T2 · Bồn 1.000 L tại +{ELEVATIONS.tumRoof.y.toFixed(2).replace('.', ',')} m
            </div>
          </article>
        </section>

        {/* Table 1: Area Summary */}
        <section className="spec-card">
          <div className="spec-card-header">
            <div>
              <h2 className="spec-card-title">
                <Ruler size={17} />
                <span>Bảng diện tích thông thủy &amp; phân khu theo tầng ({HOUSE_SPEC.version})</span>
              </h2>
              <div className="spec-card-subtitle">
                Tổng hợp từ trục 5 khoang ({BAYS.map((b) => b.depth.toFixed(2).replace('.', ',')).join(' + ')} = 16,00 m)
              </div>
            </div>

            <div className="floor-filter-pills" role="group" aria-label="Lọc theo tầng">
              {(
                [
                  ['EVERY', 'Tất cả'],
                  ['ALL', 'Tổng quan'],
                  ['T1', 'Tầng 1'],
                  ['T2', 'Tầng 2'],
                  ['T3', 'Tầng 3 / Tum'],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  className={`filter-pill ${floorFilter === key ? 'is-active' : ''}`}
                  onClick={() => setFloorFilter(key)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="table-wrap">
            <table className="spec-table">
              <thead>
                <tr>
                  <th>Khu vực / Phòng</th>
                  <th>Tầng</th>
                  <th>Kích thước</th>
                  <th>Diện tích (m²)</th>
                  <th>Ghi chú kỹ thuật</th>
                </tr>
              </thead>
              <tbody>
                {filteredAreas.map((row) => (
                  <tr key={`${row.floor}-${row.zone}`}>
                    <td>
                      <strong>{row.zone}</strong>
                    </td>
                    <td>
                      <span className={getFloorBadgeClass(row.floor)}>
                        {FLOOR_LABELS[row.floor]}
                      </span>
                    </td>
                    <td className="mono">{row.dimensions}</td>
                    <td className="mono">
                      <strong>{row.areaM2.toFixed(2).replace('.', ',')} m²</strong>
                    </td>
                    <td>{row.notes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Table 2: Elevations, Stairs & Core */}
        <section className="spec-card">
          <div className="spec-card-header">
            <div>
              <h2 className="spec-card-title">
                <Layers size={17} />
                <span>Thông số cao độ, cầu thang &amp; trục WC xếp chồng Khoang 2</span>
              </h2>
              <div className="spec-card-subtitle">
                Mặt cắt ngang Khoang 2 (Z = {cs.cutZ.toFixed(2).replace('.', ',')} m): {cs.westWall.toFixed(2)} +{' '}
                {cs.stairWell.toFixed(2)} + {cs.partitionWest.toFixed(2)} + {cs.wcZone.toFixed(2)} +{' '}
                {cs.partitionEast.toFixed(2)} + {cs.eastCorridor.toFixed(2)} + {cs.eastWall.toFixed(2)} = {cs.totalM.toFixed(2)} m
              </div>
            </div>
          </div>

          <div className="spec-two-col">
            <div className="table-wrap">
              <table className="spec-table">
                <thead>
                  <tr>
                    <th>Cốt cao độ</th>
                    <th>Cao độ (m)</th>
                    <th>Chiều cao tầng</th>
                    <th>Ghi chú</th>
                  </tr>
                </thead>
                <tbody>
                  {elevationRows.map((el) => (
                    <tr key={el.id}>
                      <td>
                        <strong>{el.label}</strong>
                      </td>
                      <td className="mono">
                        {el.y > 0 ? `+${el.y.toFixed(2)}` : el.y.toFixed(2)}
                      </td>
                      <td className="mono">
                        {el.floorToFloorHeight
                          ? `${el.floorToFloorHeight.toFixed(2)} m (thông ~${el.clearHeightApprox?.toFixed(2)} m)`
                          : '—'}
                      </td>
                      <td>{el.notes}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="table-wrap">
              <table className="spec-table">
                <thead>
                  <tr>
                    <th>Hạng mục lõi</th>
                    <th>Thông số</th>
                    <th>Chi tiết chuẩn hóa {HOUSE_SPEC.version}</th>
                  </tr>
                </thead>
                <tbody>
                  {stairRows.map((st) => (
                    <tr key={st.id}>
                      <td>
                        <strong>{st.label}</strong>
                      </td>
                      <td className="mono">
                        {st.risers} bậc · h={st.riserHeightM.toFixed(4)} m · b={st.treadDepthM.toFixed(2)} m
                      </td>
                      <td>
                        Khoang {st.totalLengthM.toFixed(2)} m (chiếu tới Nam {(st.topLandingZEnd - st.topLandingZStart).toFixed(2)} m + chiếu nghỉ Bắc {st.landingLengthM.toFixed(2)} m), {st.winders} bậc chéo, Blondel {st.blondelMm} mm
                      </td>
                    </tr>
                  ))}
                  <tr>
                    <td>
                      <strong>Mái kính lồng thang</strong>
                    </td>
                    <td className="mono">
                      {SKYLIGHT.widthX.toFixed(2)} × {SKYLIGHT.depthZ.toFixed(2)} m ={' '}
                      {SKYLIGHT.areaM2.toFixed(2)} m²
                    </td>
                    <td>{SKYLIGHT.glazing}</td>
                  </tr>
                  <tr>
                    <td>
                      <strong>WC chung tách Khô–Ướt (T2)</strong>
                    </td>
                    <td className="mono">Rộng {cs.wcZone.toFixed(2)} m</td>
                    <td>
                      Xếp chồng thẳng trên WC trệt: Sảnh {cs.wcSubdivisionsZ.southLanding.lengthM.toFixed(2)} m → Khô (Lavabo) {cs.wcSubdivisionsZ.dryZone.lengthM.toFixed(2)} m → Ướt (Cầu + Sen) {cs.wcSubdivisionsZ.wetZone.lengthM.toFixed(2)} m
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Table 3: Conflict Resolutions */}
        <section className="spec-card">
          <div className="spec-card-header">
            <div>
              <h2 className="spec-card-title">
                <ShieldCheck size={17} />
                <span>Nhật ký {CONFLICT_RESOLUTIONS.length} giải pháp kiến trúc &amp; tối ưu chi phí ({HOUSE_SPEC.version})</span>
              </h2>
              <div className="spec-card-subtitle">
                Ngân sách &lt; 1 tỷ, 5 thành viên (2 VC + 3 con 16, 11, 4 tuổi), thoáng sáng tự nhiên &amp; đồng bộ 100% 2D ↔ 3D
              </div>
            </div>
          </div>

          <div className="table-wrap">
            <table className="spec-table">
              <thead>
                <tr>
                  <th>Mã</th>
                  <th>Chủ đề</th>
                  <th>Vấn đề ở bản cũ</th>
                  <th>Giải pháp đã chốt ({HOUSE_SPEC.version} SSOT)</th>
                  <th>Phạm vi</th>
                </tr>
              </thead>
              <tbody>
                {CONFLICT_RESOLUTIONS.map((cr) => (
                  <tr key={cr.id}>
                    <td className="mono">
                      <strong>{cr.id}</strong>
                    </td>
                    <td>
                      <strong>{cr.topic}</strong>
                    </td>
                    <td>{cr.draftIssue}</td>
                    <td>{cr.lockedResolution}</td>
                    <td>{cr.impactedBaysOrFloors}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Table 4: Material Palette */}
        <section className="spec-card">
          <div className="spec-card-header">
            <div>
              <h2 className="spec-card-title">
                <Palette size={17} />
                <span>Bảng vật liệu tối giản tối ưu chi phí</span>
              </h2>
              <div className="spec-card-subtitle">
                Vật liệu phổ thông bền đẹp, thi công nhanh, giảm tối đa chi phí hoàn thiện mặt tiền &amp; nội thất
              </div>
            </div>
          </div>

          <div className="table-wrap">
            <table className="spec-table">
              <thead>
                <tr>
                  <th>Màu / Vật liệu</th>
                  <th>Mã màu</th>
                  <th>Vai trò thiết kế</th>
                  <th>Hoàn thiện</th>
                  <th>Khu vực áp dụng</th>
                </tr>
              </thead>
              <tbody>
                {MATERIAL_PALETTE.map((mat) => (
                  <tr key={mat.id}>
                    <td>
                      <div className="swatch-cell">
                        <span
                          className="color-swatch"
                          style={{ backgroundColor: mat.hex }}
                          aria-hidden="true"
                        />
                        <strong>{mat.name}</strong>
                      </div>
                    </td>
                    <td className="mono">{mat.hex}</td>
                    <td>{mat.role}</td>
                    <td>{mat.finish}</td>
                    <td>{mat.zones.join(', ')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Structural Reserve & Legal Disclaimer */}
        <section className="disclaimer-card" aria-label="Dự phòng kết cấu và lưu ý pháp lý">
          <AlertTriangle size={20} className="disclaimer-card-icon" />
          <div className="disclaimer-card-body">
            <div>
              <strong>Phạm vi &amp; Dự phòng kết cấu:</strong> {HOUSE_SPEC.structuralReserve.currentScope}.{' '}
              {HOUSE_SPEC.structuralReserve.reserveCapacity}.
            </div>
            <div>
              <strong>Lưu ý pháp lý:</strong> {HOUSE_SPEC.disclaimer}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
