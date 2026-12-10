import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Maximize2,
  Move,
  Printer,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { HOUSE_SPEC } from '../../data/houseSpec';
import { Plan2DCanvas, type PlanFloorMode } from './Plan2DCanvas';
import { Section2DCanvas, type SectionMode } from './Section2DCanvas';

export type View2DMode =
  | 'plan-t1'
  | 'plan-t2'
  | 'plan-t3'
  | 'section-aa'
  | 'section-bb'
  | 'elev-south'
  | 'elev-north';

export interface Viewer2DProps {
  showFurniture: boolean;
  showWindSun: boolean;
  theme: 'light' | 'dark';
  activeView: View2DMode;
  onChangeView: (view: View2DMode) => void;
}

interface ViewTabItem {
  id: View2DMode;
  label: string;
  code: string;
  scaleHint: string;
}

const VIEW_TABS: readonly ViewTabItem[] = [
  { id: 'plan-t1', label: 'Mặt bằng Tầng 1', code: 'KT-01', scaleHint: 'Tỷ lệ minh họa ~1:75 (A3)' },
  { id: 'plan-t2', label: 'Mặt bằng Tầng 2', code: 'KT-02', scaleHint: 'Tỷ lệ minh họa ~1:75 (A3)' },
  { id: 'plan-t3', label: 'Mặt bằng Tầng 3 / Tum', code: 'KT-03', scaleHint: 'Tỷ lệ minh họa ~1:75 (A3)' },
  { id: 'section-aa', label: 'Mặt cắt dọc A–A′', code: 'KT-04', scaleHint: 'Tỷ lệ minh họa ~1:75 (A3)' },
  { id: 'section-bb', label: 'Mặt cắt ngang B–B′', code: 'KT-05', scaleHint: 'Tỷ lệ minh họa ~1:60 (A3)' },
  { id: 'elev-south', label: 'Mặt đứng Nam', code: 'KT-06', scaleHint: 'Tỷ lệ minh họa ~1:60 (A3)' },
  { id: 'elev-north', label: 'Mặt đứng Bắc', code: 'KT-07', scaleHint: 'Tỷ lệ minh họa ~1:60 (A3)' },
];

const MIN_ZOOM = 0.55;
const MAX_ZOOM = 4.0;

function isPlanMode(mode: View2DMode): mode is PlanFloorMode {
  return mode === 'plan-t1' || mode === 'plan-t2' || mode === 'plan-t3';
}

export function Viewer2D({
  showFurniture,
  showWindSun,
  theme,
  activeView,
  onChangeView,
}: Viewer2DProps): JSX.Element {
  const [zoom, setZoom] = useState<number>(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const dragStartRef = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null);

  const activeMeta = VIEW_TABS.find((t) => t.id === activeView) ?? VIEW_TABS[0];

  const handleFit = useCallback(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, []);

  useEffect(() => {
    handleFit();
  }, [activeView, handleFit]);

  const handleZoomIn = useCallback(() => {
    setZoom((z) => Math.min(MAX_ZOOM, Number((z * 1.25).toFixed(2))));
  }, []);

  const handleZoomOut = useCallback(() => {
    setZoom((z) => Math.max(MIN_ZOOM, Number((z / 1.25).toFixed(2))));
  }, []);

  const handleWheel = useCallback((e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.12 : 1 / 1.12;
    setZoom((z) => Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Number((z * factor).toFixed(3)))));
  }, []);

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (e.button !== 0) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      setIsDragging(true);
      dragStartRef.current = {
        x: e.clientX,
        y: e.clientY,
        panX: pan.x,
        panY: pan.y,
      };
    },
    [pan.x, pan.y]
  );

  const handlePointerMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    const start = dragStartRef.current;
    if (!start) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    setPan({ x: start.panX + dx, y: start.panY + dy });
  }, []);

  const handlePointerUp = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartRef.current) {
      dragStartRef.current = null;
      setIsDragging(false);
    }
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  }, []);

  const handlePrint = useCallback(() => {
    window.print();
  }, []);

  const cadVars: React.CSSProperties =
    theme === 'dark'
      ? ({
          '--cad-paper': '#0f172a',
          '--cad-panel': '#162238',
          '--cad-label-bg': '#1e293b',
          '--cad-ink': '#f1f5f9',
          '--cad-ink-muted': '#94a3b8',
          '--cad-border': '#334155',
          '--cad-grid': '#334155',
          '--cad-dim': '#94a3b8',
          '--cad-accent': '#38bdf8',
          '--cad-wall-ext': '#e2e8f0',
          '--cad-wall-int': '#94a3b8',
          '--cad-slab': '#475569',
          '--cad-stair-fill': '#1e293b',
          '--cad-outdoor': 'rgba(16, 185, 129, 0.14)',
          '--cad-wet': 'rgba(56, 189, 248, 0.13)',
          '--cad-worship': 'rgba(245, 158, 11, 0.12)',
          '--cad-utility': 'rgba(148, 163, 184, 0.12)',
          '--cad-plant-fill': 'rgba(34, 197, 94, 0.25)',
          '--cad-plant-leaf': 'rgba(74, 222, 128, 0.35)',
          '--cad-plant-stroke': '#34d399',
          '--cad-furn-fill': '#1e293b',
          '--cad-furn-stroke': '#cbd5e1',
          '--cad-kitchen-fill': '#134e4a',
          '--cad-altar-fill': '#78350f',
          '--cad-door': '#f8fafc',
          '--cad-door-arc': '#38bdf8',
          '--cad-glass': '#38bdf8',
          '--cad-glass-stroke': '#7dd3fc',
          '--cad-sky-glass': 'rgba(56, 189, 248, 0.18)',
          '--cad-sky-stroke': '#38bdf8',
          '--cad-wind': '#38bdf8',
          '--cad-sun': '#fbbf24',
        } as React.CSSProperties)
      : ({
          '--cad-paper': '#fcfcfa',
          '--cad-panel': '#f4f4ef',
          '--cad-label-bg': '#ffffff',
          '--cad-ink': '#0f172a',
          '--cad-ink-muted': '#475569',
          '--cad-border': '#cbd5e1',
          '--cad-grid': '#cbd5e1',
          '--cad-dim': '#475569',
          '--cad-accent': '#0f766e',
          '--cad-wall-ext': '#1e293b',
          '--cad-wall-int': '#475569',
          '--cad-slab': '#cbd5e1',
          '--cad-stair-fill': '#f8fafc',
          '--cad-outdoor': 'rgba(16, 185, 129, 0.1)',
          '--cad-wet': 'rgba(14, 165, 233, 0.09)',
          '--cad-worship': 'rgba(217, 119, 6, 0.08)',
          '--cad-utility': 'rgba(100, 116, 139, 0.08)',
          '--cad-plant-fill': 'rgba(34, 197, 94, 0.22)',
          '--cad-plant-leaf': 'rgba(22, 163, 74, 0.3)',
          '--cad-plant-stroke': '#15803d',
          '--cad-furn-fill': '#f1f5f9',
          '--cad-furn-stroke': '#334155',
          '--cad-kitchen-fill': '#ccfbf1',
          '--cad-altar-fill': '#fed7aa',
          '--cad-door': '#0f172a',
          '--cad-door-arc': '#0284c7',
          '--cad-glass': '#0ea5e9',
          '--cad-glass-stroke': '#0369a1',
          '--cad-sky-glass': 'rgba(14, 165, 233, 0.14)',
          '--cad-sky-stroke': '#0284c7',
          '--cad-wind': '#0284c7',
          '--cad-sun': '#d97706',
        } as React.CSSProperties);

  const isDark = theme === 'dark';

  return (
    <div
      className={`viewer2d-root viewer2d-${theme}`}
      style={{
        ...cadVars,
        display: 'flex',
        flexDirection: 'column',
        width: '100%',
        height: '100%',
        minHeight: 0,
        backgroundColor: isDark ? '#0b1220' : '#f1f5f9',
        color: isDark ? '#f1f5f9' : '#0f172a',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Top CAD View Switcher & Print Toolbar */}
      <div
        className="viewer2d-toolbar no-print"
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '8px',
          padding: '10px 14px',
          borderBottom: `1px solid ${isDark ? '#1e293b' : '#cbd5e1'}`,
          backgroundColor: isDark ? '#0f172a' : '#ffffff',
          zIndex: 10,
        }}
      >
        <div
          role="tablist"
          aria-label="Chọn bản vẽ 2D"
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '6px',
            alignItems: 'center',
          }}
        >
          {VIEW_TABS.map((tab) => {
            const active = tab.id === activeView;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onChangeView(tab.id)}
                style={{
                  padding: '6px 11px',
                  borderRadius: '8px',
                  fontSize: '12.5px',
                  fontWeight: active ? 700 : 500,
                  cursor: 'pointer',
                  border: active
                    ? `1px solid ${isDark ? '#38bdf8' : '#0f766e'}`
                    : `1px solid ${isDark ? '#334155' : '#cbd5e1'}`,
                  backgroundColor: active
                    ? isDark
                      ? 'rgba(56, 189, 248, 0.16)'
                      : 'rgba(15, 118, 110, 0.1)'
                    : isDark
                      ? '#1e293b'
                      : '#f8fafc',
                  color: active
                    ? isDark
                      ? '#38bdf8'
                      : '#0f766e'
                    : isDark
                      ? '#cbd5e1'
                      : '#334155',
                  transition: 'all 120ms ease',
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <button
            type="button"
            onClick={handleZoomOut}
            title="Thu nhỏ"
            aria-label="Thu nhỏ"
            style={iconBtnStyle(isDark)}
          >
            <ZoomOut size={16} />
          </button>
          <span
            style={{
              minWidth: '46px',
              textAlign: 'center',
              fontSize: '12px',
              fontWeight: 700,
              fontVariantNumeric: 'tabular-nums',
              color: isDark ? '#cbd5e1' : '#334155',
            }}
          >
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={handleZoomIn}
            title="Phóng to"
            aria-label="Phóng to"
            style={iconBtnStyle(isDark)}
          >
            <ZoomIn size={16} />
          </button>
          <button
            type="button"
            onClick={handleFit}
            title="Vừa khung nhìn"
            style={{
              ...iconBtnStyle(isDark),
              width: 'auto',
              padding: '0 10px',
              gap: '5px',
              fontSize: '12px',
              fontWeight: 600,
            }}
          >
            <Maximize2 size={14} />
            <span>Vừa khung</span>
          </button>
          <button
            type="button"
            onClick={handlePrint}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              height: '32px',
              padding: '0 12px',
              borderRadius: '8px',
              border: 'none',
              backgroundColor: isDark ? '#0284c7' : '#0f766e',
              color: '#ffffff',
              fontSize: '12.5px',
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            <Printer size={15} />
            <span>In / Xuất PDF A3</span>
          </button>
        </div>
      </div>

      {/* Interactive Pan/Zoom Drafting Stage & A3 Print Frame */}
      <div
        className="viewer2d-print-frame"
        style={{
          flex: 1,
          minHeight: 0,
          position: 'relative',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <div
          className="viewer2d-stage"
          onWheel={handleWheel}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          style={{
            flex: 1,
            minHeight: 0,
            width: '100%',
            height: '100%',
            overflow: 'hidden',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: isDragging ? 'grabbing' : 'grab',
            userSelect: 'none',
            touchAction: 'none',
            backgroundColor: isDark ? '#0b1220' : '#e2e8f0',
            padding: '12px',
          }}
        >
          <div
            className="viewer2d-svg-wrapper"
            style={{
              transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
              transformOrigin: 'center center',
              transition: isDragging ? 'none' : 'transform 100ms ease-out',
              width: '100%',
              height: '100%',
              minHeight: 0,
              maxWidth: '1200px',
              maxHeight: '100%',
              overflow: 'hidden',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: 'var(--cad-paper)',
              borderRadius: '10px',
              boxShadow: isDark
                ? '0 10px 30px rgba(0,0,0,0.45)'
                : '0 8px 24px rgba(15,23,42,0.1)',
              border: `1px solid ${isDark ? '#1e293b' : '#cbd5e1'}`,
              padding: '10px',
            }}
          >
            {isPlanMode(activeView) ? (
              <Plan2DCanvas
                mode={activeView}
                showFurniture={showFurniture}
                showWindSun={showWindSun}
                theme={theme}
              />
            ) : (
              <Section2DCanvas
                mode={activeView as SectionMode}
                showFurniture={showFurniture}
                showWindSun={showWindSun}
                theme={theme}
              />
            )}
          </div>
        </div>

        {/* Pan/Zoom hint pill (screen only) */}
        <div
          className="no-print"
          style={{
            position: 'absolute',
            left: '16px',
            bottom: '14px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '5px 10px',
            borderRadius: '999px',
            fontSize: '11.5px',
            backgroundColor: isDark ? 'rgba(15,23,42,0.86)' : 'rgba(255,255,255,0.9)',
            border: `1px solid ${isDark ? '#334155' : '#cbd5e1'}`,
            color: isDark ? '#94a3b8' : '#475569',
            pointerEvents: 'none',
          }}
        >
          <Move size={13} />
          <span>Kéo để di chuyển · Cuộn chuột để phóng to/thu nhỏ</span>
        </div>

        {/* Architectural Title Block (hidden on screen, framed cleanly in @media print A3) */}
        <div className="viewer2d-print-titleblock">
          <div className="print-tb-cell print-tb-project">
            <span className="print-tb-kicker">TÊN DỰ ÁN</span>
            <strong>{HOUSE_SPEC.title} — {HOUSE_SPEC.location.city} ({HOUSE_SPEC.location.facingLabel})</strong>
          </div>
          <div className="print-tb-cell print-tb-drawing">
            <span className="print-tb-kicker">BẢN VẼ</span>
            <strong>{activeMeta.code} · {activeMeta.label.toUpperCase()}</strong>
          </div>
          <div className="print-tb-cell print-tb-scale">
            <span className="print-tb-kicker">TỶ LỆ MINH HỌA</span>
            <strong>{activeMeta.scaleHint}</strong>
          </div>
          <div className="print-tb-cell print-tb-note">
            <span className="print-tb-kicker">GHI CHÚ PHÁP LÝ</span>
            <span>Bản vẽ ý tưởng — không thay thế hồ sơ xin phép/thi công có dấu KTS/KS</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function iconBtnStyle(isDark: boolean): React.CSSProperties {
  return {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '32px',
    height: '32px',
    borderRadius: '8px',
    border: `1px solid ${isDark ? '#334155' : '#cbd5e1'}`,
    backgroundColor: isDark ? '#1e293b' : '#f8fafc',
    color: isDark ? '#e2e8f0' : '#334155',
    cursor: 'pointer',
  };
}
