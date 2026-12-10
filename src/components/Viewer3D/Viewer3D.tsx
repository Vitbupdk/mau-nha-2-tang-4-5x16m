import { useEffect, useRef, useState, type CSSProperties } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { PHU_LY_LATITUDE } from '../../data/houseSpec';
import { buildHouseScene, type HouseSceneParts } from './buildHouseScene';

export type View3DPreset =
  | 'exterior-34'
  | 'front-south'
  | 'back-north'
  | 'floor-1'
  | 'floor-2'
  | 'floor-3'
  | 'section-long'
  | 'section-cross';

export interface Viewer3DProps {
  preset: View3DPreset;
  onChangePreset: (preset: View3DPreset) => void;
  showFurniture: boolean;
  showRoof: boolean;
  showNeighbors: boolean;
  showWind: boolean;
  sunHour: number; // 6..18
  theme: 'light' | 'dark';
}

interface CameraPresetConfig {
  label: string;
  position: [number, number, number];
  target: [number, number, number];
}

const PRESET_ORDER: readonly View3DPreset[] = [
  'exterior-34',
  'front-south',
  'back-north',
  'floor-1',
  'floor-2',
  'floor-3',
  'section-long',
  'section-cross',
];

const CAMERA_PRESETS: Record<View3DPreset, CameraPresetConfig> = {
  'exterior-34': {
    label: 'Ngoại thất 3/4',
    position: [12.2, 9.2, -10.2],
    target: [2.25, 4.2, 7.6],
  },
  'front-south': {
    label: 'Mặt trước (Nam)',
    position: [2.25, 5.2, -13.5],
    target: [2.25, 4.6, 2.5],
  },
  'back-north': {
    label: 'Mặt sau (Bắc)',
    position: [2.25, 5.8, 27.5],
    target: [2.25, 4.8, 12.2],
  },
  'floor-1': {
    label: 'Mặt sàn Tầng 1',
    position: [10.6, 12.6, -4.4],
    target: [2.25, 0.8, 8.0],
  },
  'floor-2': {
    label: 'Mặt sàn Tầng 2',
    position: [10.6, 15.4, -4.2],
    target: [2.25, 3.9, 8.0],
  },
  'floor-3': {
    label: 'Mặt sàn Tầng 3 (Tum)',
    position: [10.6, 18.0, -3.8],
    target: [2.25, 7.3, 8.0],
  },
  'section-long': {
    label: 'Mặt cắt dọc A–A′ (nhìn từ Tây, X ≥ 0,21 m)',
    position: [-15.5, 5.2, 8.0],
    target: [2.25, 4.6, 8.0],
  },
  'section-cross': {
    label: 'Mặt cắt ngang B–B′ (Z = 6,92 m)',
    position: [2.25, 5.2, -7.2],
    target: [2.25, 4.8, 7.5],
  },
};

// Clip at X >= 0.205 from the West side (removes West X=0.00..0.20 wall without slicing x=0.21..0.25 art/furniture) so South (Z=0) is on the LEFT and North (Z=16) is on the RIGHT (100% matching 2D KT-04)
const SECTION_LONG_PLANES = [new THREE.Plane(new THREE.Vector3(1, 0, 0), -0.205)];
// Clip at Z >= 6.92 so the 0.01 m back face of w-t2-core-wc-lavabo (Z=6.80..6.91) is removed cleanly
const SECTION_CROSS_PLANES = [new THREE.Plane(new THREE.Vector3(0, 0, 1), -6.92)];

function formatSunTime(hour: number): string {
  const clamped = Math.max(6, Math.min(18, hour));
  const h = Math.floor(clamped);
  const m = Math.round((clamped - h) * 60);
  const hh = String(m === 60 ? h + 1 : h).padStart(2, '0');
  const mm = String(m === 60 ? 0 : m).padStart(2, '0');
  return `${hh}:${mm}`;
}

/**
 * Computes solar directional light vector, color, and intensity for Phủ Lý (20.5°N).
 * East = +X, West = -X, South = -Z, North = +Z, Up = +Y.
 */
function computePhuLySun(sunHour: number): {
  position: THREE.Vector3;
  color: THREE.Color;
  intensity: number;
  ambientIntensity: number;
} {
  const h = Math.max(6, Math.min(18, sunHour));
  const latRad = (PHU_LY_LATITUDE * Math.PI) / 180;
  // Spring/early-summer declination (+8 deg) highlights South facade at noon & West-South louvers at 15-17h
  const declRad = (8 * Math.PI) / 180;
  const hourAngleRad = ((h - 12) * 15 * Math.PI) / 180;

  const sinAlt =
    Math.sin(latRad) * Math.sin(declRad) +
    Math.cos(latRad) * Math.cos(declRad) * Math.cos(hourAngleRad);
  const clampedSinAlt = Math.max(0.1, sinAlt);
  const cosAlt = Math.sqrt(Math.max(0.01, 1 - clampedSinAlt * clampedSinAlt));

  // East (+X) before noon, West (-X) after noon, South (-Z) across the day
  const sinAzFromSouth = (-Math.cos(declRad) * Math.sin(hourAngleRad)) / cosAlt;
  const cosAzFromSouth =
    (sinAlt * Math.sin(latRad) - Math.sin(declRad)) / (cosAlt * Math.cos(latRad));

  const dirX = Math.max(-1, Math.min(1, sinAzFromSouth)) * cosAlt;
  const dirZ = -Math.max(0.18, Math.abs(cosAzFromSouth)) * cosAlt; // Always Southward (-Z)
  const dirY = clampedSinAlt;

  const sunDir = new THREE.Vector3(dirX, dirY, dirZ).normalize();
  const houseCenter = new THREE.Vector3(2.25, 3.8, 8.0);
  const distance = 28;
  const position = houseCenter.clone().addScaledVector(sunDir, distance);

  // Warmth & intensity curve: golden at 6h/18h, crisp daylight around 12h
  const noonFactor = Math.max(0, Math.cos(((h - 12) / 6) * (Math.PI / 2)));
  const color = new THREE.Color().lerpColors(
    new THREE.Color('#ffaf68'),
    new THREE.Color('#fff9ee'),
    Math.pow(noonFactor, 0.55),
  );
  const intensity = 1.35 + noonFactor * 0.95;
  const ambientIntensity = 0.55 + noonFactor * 0.28;

  return { position, color, intensity, ambientIntensity };
}

export function Viewer3D(props: Viewer3DProps): JSX.Element {
  const {
    preset,
    onChangePreset,
    showFurniture,
    showRoof,
    showNeighbors,
    showWind,
    sunHour,
    theme,
  } = props;

  const containerRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const housePartsRef = useRef<HouseSceneParts | null>(null);
  const sunLightRef = useRef<THREE.DirectionalLight | null>(null);
  const hemiLightRef = useRef<THREE.HemisphereLight | null>(null);
  const showWindRef = useRef<boolean>(showWind);
  const [resetTick, setResetTick] = useState(0);

  const animRef = useRef<{
    active: boolean;
    startPos: THREE.Vector3;
    endPos: THREE.Vector3;
    startTarget: THREE.Vector3;
    endTarget: THREE.Vector3;
    startTime: number;
    durationMs: number;
  }>({
    active: false,
    startPos: new THREE.Vector3(),
    endPos: new THREE.Vector3(),
    startTarget: new THREE.Vector3(),
    endTarget: new THREE.Vector3(),
    startTime: 0,
    durationMs: 650,
  });

  showWindRef.current = showWind;

  // 1. Mount Three.js WebGLRenderer, Scene, Camera, Lights, Controls, ResizeObserver
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(theme === 'dark' ? '#0f172a' : '#e8eef5');
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 160);
    const initialCfg = CAMERA_PRESETS[preset];
    camera.position.set(...initialCfg.position);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.localClippingEnabled = true;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.maxPolarAngle = Math.PI * 0.495;
    controls.minDistance = 2.5;
    controls.maxDistance = 52;
    controls.target.set(...initialCfg.target);
    controls.update();
    controlsRef.current = controls;

    // Cancel camera preset transition immediately if user orbits/pans/zooms
    const onControlStart = () => {
      animRef.current.active = false;
    };
    controls.addEventListener('start', onControlStart);

    // Lighting: Hemisphere + Directional Phủ Lý Sun + subtle fill light
    const hemiLight = new THREE.HemisphereLight('#f8fafc', '#94a3b8', 0.72);
    scene.add(hemiLight);
    hemiLightRef.current = hemiLight;

    const sunLight = new THREE.DirectionalLight('#fff7e6', 2.0);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 2048;
    sunLight.shadow.mapSize.height = 2048;
    sunLight.shadow.camera.left = -14;
    sunLight.shadow.camera.right = 14;
    sunLight.shadow.camera.top = 14;
    sunLight.shadow.camera.bottom = -14;
    sunLight.shadow.camera.near = 1;
    sunLight.shadow.camera.far = 65;
    sunLight.shadow.bias = -0.0004;
    sunLight.shadow.normalBias = 0.025;
    sunLight.target.position.set(2.25, 3.8, 8.0);
    scene.add(sunLight);
    scene.add(sunLight.target);
    sunLightRef.current = sunLight;

    const fillLight = new THREE.DirectionalLight('#dbeafe', 0.35);
    fillLight.position.set(-10, 12, 20);
    scene.add(fillLight);

    // Build architectural scene
    const houseParts = buildHouseScene();
    scene.add(houseParts.rootGroup);
    housePartsRef.current = houseParts;

    // ResizeObserver for crisp responsive viewport
    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const w = Math.max(1, Math.floor(entry.contentRect.width));
      const h = Math.max(1, Math.floor(entry.contentRect.height));
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    // Render loop
    let rafId = 0;
    const startClock = performance.now();

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);

      const anim = animRef.current;
      if (anim.active) {
        const rawT = Math.min(1, Math.max(0, (now - anim.startTime) / anim.durationMs));
        const eased = 1 - Math.pow(1 - rawT, 3);
        camera.position.lerpVectors(anim.startPos, anim.endPos, eased);
        controls.target.lerpVectors(anim.startTarget, anim.endTarget, eased);
        if (rawT >= 1) {
          anim.active = false;
        }
      }

      if (showWindRef.current) {
        houseParts.updateWind(Math.max(0, (now - startClock) / 1000));
      }

      controls.update();
      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', onControlStart);
      controls.dispose();
      houseParts.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      housePartsRef.current = null;
      rendererRef.current = null;
      cameraRef.current = null;
      controlsRef.current = null;
      sceneRef.current = null;
    };
    // Only run once on mount/unmount; dynamic props update via dedicated effects below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 2. Sync visibility, clipping planes, and camera animation on preset or layer toggle changes
  useEffect(() => {
    const parts = housePartsRef.current;
    const renderer = rendererRef.current;
    if (!parts || !renderer) return;

    const {
      floor1Group,
      floor2Group,
      floor3Group,
      roofGroup,
      neighborsGroup,
      furnitureGroup,
      furnitureByFloor,
      windGroup,
    } = parts;

    furnitureGroup.visible = showFurniture;
    windGroup.visible = showWind;

    switch (preset) {
      case 'floor-1':
        floor1Group.visible = true;
        floor2Group.visible = false;
        floor3Group.visible = false;
        roofGroup.visible = false;
        neighborsGroup.visible = false;
        furnitureByFloor.T1.visible = true;
        furnitureByFloor.T2.visible = false;
        furnitureByFloor.T3.visible = false;
        renderer.clippingPlanes = [];
        break;

      case 'floor-2':
        floor1Group.visible = true;
        floor2Group.visible = true;
        floor3Group.visible = false;
        roofGroup.visible = false;
        neighborsGroup.visible = false;
        furnitureByFloor.T1.visible = true;
        furnitureByFloor.T2.visible = true;
        furnitureByFloor.T3.visible = false;
        renderer.clippingPlanes = [];
        break;

      case 'floor-3':
        floor1Group.visible = true;
        floor2Group.visible = true;
        floor3Group.visible = true;
        roofGroup.visible = false;
        neighborsGroup.visible = false;
        furnitureByFloor.T1.visible = true;
        furnitureByFloor.T2.visible = true;
        furnitureByFloor.T3.visible = true;
        renderer.clippingPlanes = [];
        break;

      case 'section-long':
        floor1Group.visible = true;
        floor2Group.visible = true;
        floor3Group.visible = true;
        roofGroup.visible = showRoof;
        neighborsGroup.visible = false; // MUST force false in section view
        furnitureByFloor.T1.visible = true;
        furnitureByFloor.T2.visible = true;
        furnitureByFloor.T3.visible = true;
        renderer.clippingPlanes = SECTION_LONG_PLANES;
        break;

      case 'section-cross':
        floor1Group.visible = true;
        floor2Group.visible = true;
        floor3Group.visible = true;
        roofGroup.visible = showRoof;
        neighborsGroup.visible = false; // MUST force false in section view
        furnitureByFloor.T1.visible = true;
        furnitureByFloor.T2.visible = true;
        furnitureByFloor.T3.visible = true;
        renderer.clippingPlanes = SECTION_CROSS_PLANES;
        break;

      case 'exterior-34':
      case 'front-south':
      case 'back-north':
      default:
        floor1Group.visible = true;
        floor2Group.visible = true;
        floor3Group.visible = true;
        roofGroup.visible = showRoof;
        neighborsGroup.visible = showNeighbors;
        furnitureByFloor.T1.visible = true;
        furnitureByFloor.T2.visible = true;
        furnitureByFloor.T3.visible = true;
        renderer.clippingPlanes = [];
        break;
    }
  }, [preset, showFurniture, showRoof, showNeighbors, showWind]);

  // 3. Animate camera smoothly whenever preset or resetTick changes
  useEffect(() => {
    const camera = cameraRef.current;
    const controls = controlsRef.current;
    if (!camera || !controls) return;

    const cfg = CAMERA_PRESETS[preset];
    animRef.current = {
      active: true,
      startPos: camera.position.clone(),
      endPos: new THREE.Vector3(...cfg.position),
      startTarget: controls.target.clone(),
      endTarget: new THREE.Vector3(...cfg.target),
      startTime: performance.now(),
      durationMs: 650,
    };
  }, [preset, resetTick]);

  // 4. Sun simulation (Phủ Lý 20.5°N) & Theme background
  useEffect(() => {
    const sunLight = sunLightRef.current;
    const hemiLight = hemiLightRef.current;
    const scene = sceneRef.current;
    const parts = housePartsRef.current;
    if (!sunLight || !hemiLight || !scene || !parts) return;

    const sun = computePhuLySun(sunHour);
    sunLight.position.copy(sun.position);
    sunLight.color.copy(sun.color);
    sunLight.intensity = sun.intensity;
    hemiLight.intensity = theme === 'dark' ? sun.ambientIntensity * 0.72 : sun.ambientIntensity;

    const skyColor =
      theme === 'dark'
        ? '#0f172a'
        : sunHour <= 7.5 || sunHour >= 17
          ? '#f1e7dc'
          : '#e8eef5';
    scene.background = new THREE.Color(skyColor);
    parts.updateTheme(theme);
  }, [sunHour, theme]);

  const currentCfg = CAMERA_PRESETS[preset];
  const currentIdx = PRESET_ORDER.indexOf(preset);
  const isDark = theme === 'dark';

  const hudSurface: CSSProperties = {
    background: isDark ? 'rgba(15, 23, 42, 0.78)' : 'rgba(255, 255, 255, 0.84)',
    color: isDark ? '#f1f5f9' : '#0f172a',
    border: isDark ? '1px solid rgba(148, 163, 184, 0.24)' : '1px solid rgba(15, 23, 42, 0.12)',
    backdropFilter: 'blur(10px)',
    WebkitBackdropFilter: 'blur(10px)',
  };

  const btnStyle: CSSProperties = {
    background: 'transparent',
    color: 'inherit',
    border: isDark ? '1px solid rgba(148, 163, 184, 0.28)' : '1px solid rgba(15, 23, 42, 0.15)',
    borderRadius: 6,
    padding: '2px 7px',
    fontSize: 12,
    lineHeight: '18px',
    cursor: 'pointer',
  };

  const stepPreset = (delta: number) => {
    const nextIdx = (currentIdx + delta + PRESET_ORDER.length) % PRESET_ORDER.length;
    onChangePreset(PRESET_ORDER[nextIdx]);
  };

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        minHeight: 420,
        overflow: 'hidden',
        userSelect: 'none',
      }}
    >
      <div
        ref={containerRef}
        style={{ width: '100%', height: '100%' }}
        aria-label="Khung mô hình kiến trúc 3D tương tác"
      />

      {/* Muse-style HUD badge: Preset label, Sun time, quick cycle & reset */}
      <div
        style={{
          position: 'absolute',
          top: 14,
          right: 14,
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: 8,
          padding: '7px 11px',
          borderRadius: 10,
          fontSize: 12,
          fontWeight: 500,
          boxShadow: '0 6px 20px rgba(15, 23, 42, 0.12)',
          pointerEvents: 'auto',
          zIndex: 5,
          ...hudSurface,
        }}
      >
        <span
          style={{
            display: 'inline-block',
            width: 8,
            height: 8,
            borderRadius: '50%',
            background: '#14b8a6',
          }}
        />
        <span style={{ fontWeight: 600 }}>{currentCfg.label}</span>
        <span style={{ opacity: 0.45 }}>|</span>
        <span title={`Mô phỏng hướng nắng Phủ Lý (${PHU_LY_LATITUDE}°N)`}>
          ☀ {formatSunTime(sunHour)}
        </span>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4, marginLeft: 4 }}>
          <button
            type="button"
            onClick={() => stepPreset(-1)}
            title="Góc nhìn trước"
            aria-label="Góc nhìn trước"
            style={btnStyle}
          >
            ‹
          </button>
          <button
            type="button"
            onClick={() => stepPreset(1)}
            title="Góc nhìn tiếp"
            aria-label="Góc nhìn tiếp"
            style={btnStyle}
          >
            ›
          </button>
          <button
            type="button"
            onClick={() => setResetTick((t) => t + 1)}
            title="Đặt lại góc máy mặc định"
            style={btnStyle}
          >
            Đặt lại
          </button>
        </div>
      </div>

      {/* Controls hint pill */}
      <div
        className="viewer3d-controls-hint"
        style={{
          position: 'absolute',
          bottom: 14,
          right: 14,
          padding: '5px 10px',
          borderRadius: 999,
          fontSize: 11,
          letterSpacing: '0.01em',
          pointerEvents: 'none',
          zIndex: 5,
          ...hudSurface,
        }}
      >
        Kéo xoay · Cuộn thu phóng · Chuột phải trượt
      </div>
    </div>
  );
}
