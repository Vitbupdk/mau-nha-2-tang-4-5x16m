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
        <section className="kpi-grid" aria-label="Thông số tổng quan V2-B">
          <article className="kpi-card">
            <div className="kpi-label">
              <Ruler size={14} />
              <span>Diện tích lô đất ({HOUSE_SPEC.version})</span>
            </div>
            <div className="kpi-value mono">4,5 × 16 m = 72 m²</div>
            <div className="kpi-sub">
              Xây dựng chính 4,5 × 14,5 m (65,25 m²) · {HOUSE_SPEC.location.facingLabel} ({PHU_LY_LATITUDE}°N)
            </div>
          </article>

          <article className="kpi-card">
            <div className="kpi-label">
              <Layers size={14} />
              <span>Trục 5 khoang {HOUSE_SPEC.version}</span>
            </div>
            <div className="kpi-value mono">{bayChainCompact} = 16,0 m</div>
            <div className="kpi-sub">
              Thang &amp; giếng trời Khoang 2 · Ăn + Bếp 5,70 m · Vườn sau thông trời
            </div>
          </article>

          <article className="kpi-card">
            <div className="kpi-label">
              <Compass size={14} />
              <span>Thang hở cổ xương thép</span>
            </div>
            <div className="kpi-value mono">
              {STAIRS.t1ToT2.risers} + {STAIRS.t2ToT3.risers} bậc (Blondel{' '}
              {STAIRS.t1ToT2.blondelMm}/{STAIRS.t2ToT3.blondelMm} mm)
            </div>
            <div className="kpi-sub">
              0 bậc chéo · Chiếu tới BTCT thực 0,90 m (Z=7,90..8,80) · Kính 10 mm
            </div>
          </article>

          <article className="kpi-card">
            <div className="kpi-label">
              <Sun size={14} />
              <span>Giếng trời &amp; Cột áp nước</span>
            </div>
            <div className="kpi-value mono">
              {SKYLIGHT.widthX.toFixed(1).replace('.', ',')} ×{' '}
              {SKYLIGHT.depthZ.toFixed(1).replace('.', ',')} m (
              {SKYLIGHT.areaM2.toFixed(2).replace('.', ',')} m²)
            </div>
            <div className="kpi-sub">
              Đỉnh +{SKYLIGHT.roofElevationM.toFixed(2).replace('.', ',')} m van kín mùa đông · Bồn 1.000 L tại +{ELEVATIONS.tumRoof.y.toFixed(2).replace('.', ',')} m (áp 4,20 m)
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

        {/* Table 2: Elevations, Stairs & Skylight */}
        <section className="spec-card">
          <div className="spec-card-header">
            <div>
              <h2 className="spec-card-title">
                <Layers size={17} />
                <span>Thông số cao độ, cầu thang hở cổ &amp; giếng trời Khoang 2</span>
              </h2>
              <div className="spec-card-subtitle">
                Mặt cắt ngang Khoang 2 (Z = {cs.cutZ.toFixed(2).replace('.', ',')} m): {cs.westWall.toFixed(2)} +{' '}
                {cs.stairWell.toFixed(2)} + {cs.centerLanding.toFixed(2)} + {cs.partition.toFixed(2)} +{' '}
                {cs.eastWcZone.toFixed(2)} + {cs.eastWall.toFixed(2)} = {cs.totalM.toFixed(2)} m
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
                  <tr>
                    <td>
                      <strong>Giàn Pin NLMT</strong>
                    </td>
                    <td className="mono">
                      +{ELEVATIONS.solarPv.yMin.toFixed(2)}..+{ELEVATIONS.solarPv.yMax.toFixed(2)}
                    </td>
                    <td className="mono">Nghiêng {ELEVATIONS.solarPv.tiltDeg}° Nam</td>
                    <td>{ELEVATIONS.solarPv.location}</td>
                  </tr>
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
                        Khoang {st.totalLengthM.toFixed(2)} m (chiếu nghỉ {st.landingLengthM.toFixed(2)} m lệch 1 bậc + chiếu tới{' '}
                        {(st.topLandingZEnd - st.topLandingZStart).toFixed(2)} m), {st.winders} bậc chéo, Blondel {st.blondelMm} mm
                      </td>
                    </tr>
                  ))}
                  <tr>
                    <td>
                      <strong>Giếng trời thông tầng</strong>
                    </td>
                    <td className="mono">
                      {SKYLIGHT.widthX.toFixed(2)} × {SKYLIGHT.depthZ.toFixed(2)} m ={' '}
                      {SKYLIGHT.areaM2.toFixed(2)} m²
                    </td>
                    <td>{SKYLIGHT.glazing}</td>
                  </tr>
                  <tr>
                    <td>
                      <strong>Khu Đông lõi Khoang 2 (T2)</strong>
                    </td>
                    <td className="mono">Rộng {cs.eastWcZone.toFixed(2)} m</td>
                    <td>
                      WC/tắm kín {cs.eastZoneSubdivisionsZ.wcShower.lengthM.toFixed(2)} m (đấu lưng WC Master) →
                      vách 0,11 m → Lavabo khô {cs.eastZoneSubdivisionsZ.lavaboAlcove.lengthM.toFixed(2)} m → Lối rẽ{' '}
                      {cs.eastZoneSubdivisionsZ.corridorTurn.lengthM.toFixed(2)} m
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
                <span>Nhật ký {CONFLICT_RESOLUTIONS.length} nâng cấp kiến trúc &amp; giải quyết xung đột ({HOUSE_SPEC.version})</span>
              </h2>
              <div className="spec-card-subtitle">
                Chuẩn hóa công năng gia đình 5 người, công thái học bàn học, vi khí hậu Phủ Lý &amp; độ thoáng thông trời
              </div>
            </div>
          </div>

          <div className="table-wrap">
            <table className="spec-table">
              <thead>
                <tr>
                  <th>Mã</th>
                  <th>Chủ đề</th>
                  <th>Vấn đề ở bản nháp / V1</th>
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
                <span>Bảng ngôn ngữ vật liệu tham khảo</span>
              </h2>
              <div className="spec-card-subtitle">
                Bảng màu trung tính sáng mở rộng không gian ngang 4,5 m kết hợp điểm nhấn xanh ngọc bếp &amp; hồng phấn mộc lan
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
