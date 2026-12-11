import { useEffect, useState } from 'react';
import {
  ArrowUpDown,
  Box,
  ChevronDown,
  ChevronUp,
  Columns,
  Compass,
  Eye,
  FileText,
  Home,
  Layers,
  Moon,
  SlidersHorizontal,
  Sofa,
  Sun,
  Wind,
} from 'lucide-react';
import { Viewer3D, type View3DPreset } from './components/Viewer3D/Viewer3D';
import { Viewer2D, type View2DMode } from './components/Viewer2D/Viewer2D';
import { SpecPanel } from './components/SpecPanel/SpecPanel';
import { PHU_LY_LATITUDE } from './data/houseSpec';

type MainTab = '3d' | '2d' | 'spec';

const PRESET_OPTIONS: ReadonlyArray<{
  id: View3DPreset;
  label: string;
  kind: 'view' | 'floor' | 'section';
}> = [
  { id: 'exterior-34', label: 'Ngoại thất 3/4', kind: 'view' },
  { id: 'front-south', label: 'Mặt trước (Nam)', kind: 'view' },
  { id: 'back-north', label: 'Mặt sau (Bắc)', kind: 'view' },
  { id: 'floor-1', label: 'Mặt sàn Tầng 1', kind: 'floor' },
  { id: 'floor-2', label: 'Mặt sàn Tầng 2', kind: 'floor' },
  { id: 'floor-3', label: 'Mặt sàn Tầng 3 (Tum)', kind: 'floor' },
  { id: 'section-long', label: 'Mặt cắt dọc A–A′', kind: 'section' },
  { id: 'section-cross', label: 'Mặt cắt ngang B–B′', kind: 'section' },
];

const SUN_QUICK_PRESETS = [
  { hour: 8, label: '08:00 Sáng' },
  { hour: 12, label: '12:00 Trưa' },
  { hour: 16, label: '16:00 Chiều' },
] as const;

function formatSunClock(hourValue: number): string {
  const wholeHours = Math.floor(hourValue);
  const mins = Math.round((hourValue - wholeHours) * 60);
  const hh = String(wholeHours).padStart(2, '0');
  const mm = String(mins).padStart(2, '0');
  if (hourValue < 10.5) return `${hh}:${mm} · Sáng Đông`;
  if (hourValue <= 13.5) return `${hh}:${mm} · Trưa Nam`;
  return `${hh}:${mm} · Chiều Tây–Nam`;
}

export function App(): JSX.Element {
  const [activeTab, setActiveTab] = useState<MainTab>('3d');
  const [showFurniture, setShowFurniture] = useState<boolean>(true);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  // 3D state
  const [preset, setPreset] = useState<View3DPreset>('exterior-34');
  const [showRoof, setShowRoof] = useState<boolean>(true);
  const [showNeighbors, setShowNeighbors] = useState<boolean>(true);
  const [showWind, setShowWind] = useState<boolean>(true);
  const [sunHour, setSunHour] = useState<number>(15);
  const [dockOpen, setDockOpen] = useState<boolean>(true);

  // 2D state
  const [activeView2D, setActiveView2D] = useState<View2DMode>('plan-t1');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  return (
    <div className="app-shell" data-theme={theme}>
      <header className="app-header no-print">
        <div className="brand-group">
          <div className="brand-mark" aria-hidden="true">
            <Home size={18} />
          </div>
          <div className="brand-meta">
            <div className="project-badge">NHÀ PHỐ XANH TỐI GIẢN 4,5 × 16 M · V3.1</div>
            <div className="project-subtitle">
              Ngân sách &lt; 1 tỷ · 3 PN T2 + Hành lang Lô gia · WC 2 sen xếp chồng · Thang BTCT · Tum lùi Đông
            </div>
          </div>
        </div>

        <nav className="mode-tabs" aria-label="Chế độ hiển thị chính">
          <button
            type="button"
            className={`mode-tab ${activeTab === '3d' ? 'is-active' : ''}`}
            onClick={() => setActiveTab('3d')}
          >
            <Box size={15} />
            <span>Mô hình 3D</span>
          </button>
          <button
            type="button"
            className={`mode-tab ${activeTab === '2d' ? 'is-active' : ''}`}
            onClick={() => setActiveTab('2d')}
          >
            <Columns size={15} />
            <span>Bản vẽ 2D (CAD)</span>
          </button>
          <button
            type="button"
            className={`mode-tab ${activeTab === 'spec' ? 'is-active' : ''}`}
            onClick={() => setActiveTab('spec')}
          >
            <FileText size={15} />
            <span>Thông số &amp; Diện tích</span>
          </button>
        </nav>

        <div className="header-actions">
          <button
            type="button"
            className={`toggle-pill ${showFurniture ? 'is-on' : ''}`}
            onClick={() => setShowFurniture((v) => !v)}
            aria-pressed={showFurniture}
            title="Đồng bộ hiển thị nội thất trên cả mô hình 3D và bản vẽ 2D"
          >
            <span className="toggle-pill-dot" aria-hidden="true" />
            <Sofa size={14} />
            <span>Nội thất: {showFurniture ? 'Có' : 'Chưa bố trí'}</span>
          </button>

          <button
            type="button"
            className="toggle-pill"
            onClick={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
            aria-label="Đổi giao diện Sáng / Tối"
          >
            {theme === 'light' ? <Sun size={14} /> : <Moon size={14} />}
            <span>Giao diện: {theme === 'light' ? 'Sáng' : 'Tối'}</span>
          </button>
        </div>
      </header>

      <main className="app-main">
        {activeTab === '3d' && (
          <div className="viewer-stage">
            <Viewer3D
              preset={preset}
              onChangePreset={setPreset}
              showFurniture={showFurniture}
              showRoof={showRoof}
              showNeighbors={showNeighbors}
              showWind={showWind}
              sunHour={sunHour}
              theme={theme}
            />

            {!dockOpen ? (
              <button
                type="button"
                className="dock-toggle-fab no-print"
                onClick={() => setDockOpen(true)}
              >
                <SlidersHorizontal size={15} />
                <span>Bảng điều khiển 3D</span>
                <ChevronDown size={14} />
              </button>
            ) : (
              <aside className="control-dock no-print" aria-label="Điều khiển mô hình 3D">
                <div className="dock-header">
                  <div className="dock-title">
                    <SlidersHorizontal size={14} />
                    <span>Điều khiển không gian 3D</span>
                  </div>
                  <button
                    type="button"
                    className="dock-collapse-btn"
                    onClick={() => setDockOpen(false)}
                    aria-label="Thu gọn bảng điều khiển"
                    title="Thu gọn"
                  >
                    <ChevronUp size={16} />
                  </button>
                </div>

                <div className="dock-body">
                  <div className="dock-section">
                    <div className="dock-section-label">
                      <span>Góc nhìn &amp; Mặt cắt</span>
                      <Compass size={13} />
                    </div>
                    <div className="preset-grid">
                      {PRESET_OPTIONS.map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          className={`preset-btn ${preset === opt.id ? 'is-active' : ''}`}
                          onClick={() => setPreset(opt.id)}
                        >
                          {opt.kind === 'section' ? (
                            <ArrowUpDown size={13} style={{ flexShrink: 0 }} />
                          ) : opt.kind === 'floor' ? (
                            <Layers size={13} style={{ flexShrink: 0 }} />
                          ) : (
                            <Eye size={13} style={{ flexShrink: 0 }} />
                          )}
                          <span>{opt.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="dock-section">
                    <div className="dock-section-label">
                      <span>Lớp kiến trúc &amp; khí hậu</span>
                      <Layers size={13} />
                    </div>
                    <div className="layer-list">
                      <button
                        type="button"
                        className="layer-toggle"
                        onClick={() => setShowRoof((v) => !v)}
                        aria-pressed={showRoof}
                      >
                        <span className="layer-toggle-left">
                          <Home size={14} />
                          <span>Mái &amp; Pin NLMT</span>
                        </span>
                        <span className={`switch-track ${showRoof ? 'is-on' : ''}`}>
                          <span className="switch-thumb" />
                        </span>
                      </button>

                      <button
                        type="button"
                        className="layer-toggle"
                        onClick={() => setShowNeighbors((v) => !v)}
                        aria-pressed={showNeighbors}
                      >
                        <span className="layer-toggle-left">
                          <Columns size={14} />
                          <span>2 Nhà kề</span>
                        </span>
                        <span className={`switch-track ${showNeighbors ? 'is-on' : ''}`}>
                          <span className="switch-thumb" />
                        </span>
                      </button>

                      <button
                        type="button"
                        className="layer-toggle"
                        onClick={() => setShowWind((v) => !v)}
                        aria-pressed={showWind}
                      >
                        <span className="layer-toggle-left">
                          <Wind size={14} />
                          <span>Luồng gió tự nhiên</span>
                        </span>
                        <span className={`switch-track ${showWind ? 'is-on' : ''}`}>
                          <span className="switch-thumb" />
                        </span>
                      </button>
                    </div>
                  </div>

                  <div className="dock-section">
                    <div className="dock-section-label">
                      <span>Góc nắng Phủ Lý ({PHU_LY_LATITUDE}°N)</span>
                      <Sun size={13} />
                    </div>
                    <div className="sun-card">
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                          Khung giờ (6h – 18h)
                        </span>
                        <span className="sun-clock-badge mono">{formatSunClock(sunHour)}</span>
                      </div>

                      <input
                        type="range"
                        className="sun-slider"
                        min={6}
                        max={18}
                        step={0.5}
                        value={sunHour}
                        onChange={(e) => setSunHour(Number(e.target.value))}
                        aria-label="Thanh trượt góc nắng Phủ Lý từ 6h đến 18h"
                      />

                      <div className="sun-ticks mono">
                        <span>06h</span>
                        <span>09h</span>
                        <span>12h</span>
                        <span>15h</span>
                        <span>18h</span>
                      </div>

                      <div className="sun-presets">
                        {SUN_QUICK_PRESETS.map((sp) => (
                          <button
                            key={sp.hour}
                            type="button"
                            className={`sun-preset-btn ${Math.abs(sunHour - sp.hour) < 0.1 ? 'is-active' : ''}`}
                            onClick={() => setSunHour(sp.hour)}
                          >
                            {sp.label}
                          </button>
                        ))}
                      </div>
                    </div>
                    <p className="dock-note">
                      Mẹo: Chọn <strong>16:00 Chiều</strong> ở góc Ngoại thất 3/4 để xem hệ lam dọc Tây–Nam cắt nắng xiên ban công Tầng 2.
                    </p>
                  </div>
                </div>
              </aside>
            )}
          </div>
        )}

        {activeTab === '2d' && (
          <div className="viewer-stage">
            <Viewer2D
              showFurniture={showFurniture}
              showWindSun={showWind}
              theme={theme}
              activeView={activeView2D}
              onChangeView={setActiveView2D}
            />
          </div>
        )}

        {activeTab === 'spec' && <SpecPanel />}
      </main>

      <footer className="app-footer no-print">
        <div className="footer-disclaimer">
          Bản vẽ ý tưởng kiến trúc (Concept Design) — dự phòng kết cấu 3 tầng + 1 tum — chưa thay thế hồ sơ xin phép xây dựng / thi công có dấu KTS/KS.
        </div>
        <div className="footer-meta mono">Phủ Lý · Hướng Nam · 4,5 × 16 m (72 m²)</div>
      </footer>
    </div>
  );
}

export default App;
