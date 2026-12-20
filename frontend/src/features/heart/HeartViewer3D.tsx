import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Maximize2, Palette, RotateCcw, Tag, X } from 'lucide-react';
import {
  getHeartComponentByMeshName,
  HEART_MODEL_INFO,
  heartComponents,
  type HeartComponent,
} from '../../data/heartAnatomy';

interface Props {
  selectedId: string | null;
  highlightIds: string[];
  hiddenIds: string[];
  pulseId?: string | null;
  showLabels: boolean;
  oxygenColoring: boolean;
  onSelectComponent: (componentId: string | null) => void;
  onToggleLabels: () => void;
  onToggleOxygenColoring: () => void;
  onResetSelection: () => void;
  onMeshesDiscovered?: (meshNames: string[]) => void;
}

interface LabelPos {
  id: string;
  label: string;
  x: number;
  y: number;
  visible: boolean;
  bloodType: HeartComponent['bloodType'];
}

export default function HeartViewer3D({
  selectedId,
  highlightIds,
  hiddenIds,
  pulseId,
  showLabels,
  oxygenColoring,
  onSelectComponent,
  onToggleLabels,
  onToggleOxygenColoring,
  onResetSelection,
  onMeshesDiscovered,
}: Props) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasHostRef = useRef<HTMLDivElement | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [labels, setLabels] = useState<LabelPos[]>([]);
  const [hoveredName, setHoveredName] = useState<string | null>(null);

  // Refs for latest props inside Three.js animation loop without rebuilding the scene
  const propsRef = useRef({
    selectedId,
    highlightIds,
    hiddenIds,
    pulseId,
    showLabels,
    oxygenColoring,
    onSelectComponent,
  });
  propsRef.current = {
    selectedId,
    highlightIds,
    hiddenIds,
    pulseId,
    showLabels,
    oxygenColoring,
    onSelectComponent,
  };

  const meshMapRef = useRef<Map<string, THREE.Mesh>>(new Map());
  const meshCentersRef = useRef<Map<string, THREE.Vector3>>(new Map());
  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const defaultCamPosRef = useRef<THREE.Vector3>(new THREE.Vector3(0, 0.2, 3.2));
  const defaultTargetRef = useRef<THREE.Vector3>(new THREE.Vector3(0, 0, 0));

  useEffect(() => {
    const host = canvasHostRef.current;
    if (!host) return;

    const width = host.clientWidth || 640;
    const height = host.clientHeight || 480;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#091124');

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.05, 100);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    host.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.enablePan = true;
    controls.minDistance = 0.9;
    controls.maxDistance = 6.5;
    controlsRef.current = controls;

    // Medical studio lighting rig
    const ambient = new THREE.AmbientLight(0xffffff, 0.85);
    const hemi = new THREE.HemisphereLight(0xeef2ff, 0x3b1d2e, 0.9);
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.35);
    keyLight.position.set(3, 4, 4);
    const fillLight = new THREE.DirectionalLight(0xc7d2fe, 0.7);
    fillLight.position.set(-4, 1, 2);
    const rimLight = new THREE.DirectionalLight(0xfecaca, 0.6);
    rimLight.position.set(0, -3, -4);
    scene.add(ambient, hemi, keyLight, fillLight, rimLight);

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let pointerDownPos = { x: 0, y: 0 };
    const meshMap = new Map<string, THREE.Mesh>();
    const meshCenters = new Map<string, THREE.Vector3>();
    meshMapRef.current = meshMap;
    meshCentersRef.current = meshCenters;

    let disposed = false;
    let rafId = 0;

    const loader = new GLTFLoader();
    loader.load(
      HEART_MODEL_INFO.src,
      (gltf) => {
        if (disposed) return;
        const root = gltf.scene;

        // Normalize scale and center at origin
        const box = new THREE.Box3().setFromObject(root);
        const size = new THREE.Vector3();
        const center = new THREE.Vector3();
        box.getSize(size);
        box.getCenter(center);
        const maxDim = Math.max(size.x, size.y, size.z) || 1;
        const scale = 2.0 / maxDim;
        root.position.set(-center.x, -center.y, -center.z);

        const pivot = new THREE.Object3D();
        pivot.add(root);
        pivot.scale.setScalar(scale);
        const sBox = new THREE.Box3().setFromObject(pivot);
        const sCenter = new THREE.Vector3();
        const sSize = new THREE.Vector3();
        sBox.getCenter(sCenter);
        sBox.getSize(sSize);
        const camDist = Math.max(sSize.x, sSize.y, sSize.z) * 1.95;
        defaultTargetRef.current.copy(sCenter);
        defaultCamPosRef.current.set(sCenter.x, sCenter.y + sSize.y * 0.08, sCenter.z + camDist);
        camera.position.copy(defaultCamPosRef.current);
        controls.target.copy(defaultTargetRef.current);
        controls.minDistance = camDist * 0.35;
        controls.maxDistance = camDist * 3.0;
        controls.update();

        scene.add(pivot);

        const discovered: string[] = [];
        root.traverse((obj) => {
          const maybeMesh = obj as THREE.Mesh;
          if (!maybeMesh.isMesh) return;
          const comp = getHeartComponentByMeshName(obj.name);
          discovered.push(obj.name);

          // Clone material per mesh so highlighting, dimming, and colors are independent
          if (maybeMesh.material && !Array.isArray(maybeMesh.material)) {
            const cloned = maybeMesh.material.clone() as THREE.MeshStandardMaterial;
            cloned.roughness = 0.55;
            cloned.metalness = 0.05;
            maybeMesh.material = cloned;
          }

          if (comp) {
            meshMap.set(comp.id, maybeMesh);
            const mBox = new THREE.Box3().setFromObject(maybeMesh);
            const mCenter = new THREE.Vector3();
            mBox.getCenter(mCenter);
            meshCenters.set(comp.id, mCenter);
          }
        });

        onMeshesDiscovered?.(discovered);
        setLoading(false);
      },
      undefined,
      () => {
        if (disposed) return;
        setError('Could not load the 3D human heart model (/models/human-heart.glb).');
        setLoading(false);
      },
    );

    const pickAt = (clientX: number, clientY: number): HeartComponent | null => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.set(
        ((clientX - rect.left) / rect.width) * 2 - 1,
        -((clientY - rect.top) / rect.height) * 2 + 1,
      );
      raycaster.setFromCamera(pointer, camera);
      const visibleMeshes = Array.from(meshMap.values()).filter((m) => m.visible);
      const hits = raycaster.intersectObjects(visibleMeshes, false);
      if (!hits.length) return null;
      return getHeartComponentByMeshName(hits[0].object.name) ?? null;
    };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const onPointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (dist > 6) return; // Ignore orbit drags
      const hit = pickAt(e.clientX, e.clientY);
      if (hit) propsRef.current.onSelectComponent(hit.id);
    };

    const onPointerMove = (e: PointerEvent) => {
      const hit = pickAt(e.clientX, e.clientY);
      renderer.domElement.style.cursor = hit ? 'pointer' : 'grab';
      setHoveredName(hit ? hit.name : null);
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('pointermove', onPointerMove);

    const resizeObserver = new ResizeObserver(() => {
      if (!host) return;
      const w = host.clientWidth || 640;
      const h = host.clientHeight || 480;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(host);

    const tempProj = new THREE.Vector3();
    let frameCount = 0;
    const baseTissueColor = new THREE.Color(0x962d2a);
    const activeGlow = new THREE.Color(0xfef08a);
    const oxyGlow = new THREE.Color(0xf87171);
    const deoxyGlow = new THREE.Color(0x60a5fa);

    const animate = (time: number) => {
      if (disposed) return;
      rafId = requestAnimationFrame(animate);
      controls.update();

      const {
        selectedId: selId,
        highlightIds: hIds,
        hiddenIds: hidIds,
        pulseId: pId,
        showLabels: showLbl,
        oxygenColoring: useOxy,
      } = propsRef.current;

      const hiddenSet = new Set(hidIds);
      const focusSet = new Set(hIds);
      const hasFocus = Boolean(selId) || focusSet.size > 0 || Boolean(pId);
      const pulse = 0.5 + 0.5 * Math.sin(time * 0.006);

      meshMap.forEach((mesh, compId) => {
        const comp = heartComponents.find((c) => c.id === compId);
        if (!comp) return;
        mesh.visible = !hiddenSet.has(compId);
        if (!mesh.visible) return;

        const mat = mesh.material as THREE.MeshStandardMaterial;
        if (!mat || !mat.color) return;

        if (useOxy) {
          mat.color.setHex(comp.colorHex);
        } else {
          mat.color.copy(baseTissueColor);
        }

        const isSelected = compId === selId;
        const isPulsing = compId === pId;
        const isFocused = focusSet.has(compId);

        if (isPulsing) {
          mat.emissive.copy(comp.bloodType === 'oxygen-poor' ? deoxyGlow : oxyGlow);
          mat.emissiveIntensity = 0.25 + pulse * 0.55;
          mat.transparent = false;
          mat.opacity = 1;
          mat.depthWrite = true;
        } else if (isSelected) {
          mat.emissive.copy(activeGlow);
          mat.emissiveIntensity = 0.35 + pulse * 0.2;
          mat.transparent = false;
          mat.opacity = 1;
          mat.depthWrite = true;
        } else if (isFocused) {
          mat.emissive.setHex(comp.colorHex);
          mat.emissiveIntensity = 0.16;
          mat.transparent = false;
          mat.opacity = 1;
          mat.depthWrite = true;
        } else if (hasFocus) {
          mat.emissive.setHex(0x000000);
          mat.emissiveIntensity = 0;
          mat.transparent = true;
          mat.opacity = 0.28;
          mat.depthWrite = false;
        } else {
          mat.emissive.setHex(0x000000);
          mat.emissiveIntensity = 0;
          mat.transparent = false;
          mat.opacity = 1;
          mat.depthWrite = true;
        }
      });

      renderer.render(scene, camera);

      // Update projected 2D annotation positions every 3 frames
      frameCount += 1;
      if (showLbl && frameCount % 3 === 0) {
        const w = host.clientWidth || 640;
        const h = host.clientHeight || 480;
        const nextLabels: LabelPos[] = [];
        heartComponents.forEach((comp) => {
          if (!comp.hasMesh || hiddenSet.has(comp.id)) return;
          if (comp.category === 'papillary' && comp.id !== selId) return;
          const center = meshCenters.get(comp.id);
          if (!center) return;
          tempProj.copy(center).project(camera);
          const inFront = tempProj.z > -1 && tempProj.z < 1;
          nextLabels.push({
            id: comp.id,
            label: comp.shortLabel,
            x: (tempProj.x * 0.5 + 0.5) * w,
            y: (-tempProj.y * 0.5 + 0.5) * h,
            visible: inFront,
            bloodType: comp.bloodType,
          });
        });
        setLabels(nextLabels);
      }
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      controls.dispose();
      scene.traverse((obj) => {
        const m = obj as THREE.Mesh;
        if (m.isMesh) {
          m.geometry?.dispose();
          if (Array.isArray(m.material)) m.material.forEach((mat) => mat.dispose());
          else m.material?.dispose();
        }
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, [onMeshesDiscovered]);

  // Smoothly focus camera when a user clicks a mesh or component button
  useEffect(() => {
    if (!selectedId || !cameraRef.current || !controlsRef.current) return;
    const center = meshCentersRef.current.get(selectedId);
    if (!center) return;
    controlsRef.current.target.copy(center);
    controlsRef.current.update();
  }, [selectedId]);

  const handleResetView = () => {
    if (!cameraRef.current || !controlsRef.current) return;
    cameraRef.current.position.copy(defaultCamPosRef.current);
    controlsRef.current.target.copy(defaultTargetRef.current);
    controlsRef.current.update();
  };

  const handleFullscreen = () => {
    containerRef.current?.requestFullscreen?.();
  };

  return (
    <div
      ref={containerRef}
      className="relative flex h-[480px] w-full flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-[#091124] shadow-md lg:h-[580px]"
    >
      {/* WebGL Canvas Host */}
      <div ref={canvasHostRef} className="relative h-full w-full flex-1" />

      {/* Projected 3D Labels */}
      {showLabels && !loading && !error && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {labels
            .filter((l) => l.visible)
            .map((l) => {
              const isSelected = l.id === selectedId;
              const badgeColor =
                l.bloodType === 'oxygen-poor'
                  ? 'bg-blue-600/90 text-white'
                  : l.bloodType === 'oxygen-rich'
                    ? 'bg-rose-600/90 text-white'
                    : 'bg-amber-200/95 text-slate-900';
              return (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => onSelectComponent(l.id)}
                  style={{ left: l.x, top: l.y, transform: 'translate(-50%, -50%)' }}
                  className={`pointer-events-auto absolute rounded-md px-1.5 py-0.5 text-[10px] font-bold shadow transition ${badgeColor} ${
                    isSelected ? 'scale-110 ring-2 ring-yellow-300' : 'opacity-85 hover:opacity-100'
                  }`}
                  title={heartComponents.find((c) => c.id === l.id)?.name}
                >
                  {l.label}
                </button>
              );
            })}
        </div>
      )}

      {/* Loading Overlay */}
      {loading && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 bg-[#091124] text-indigo-100">
          <div className="h-9 w-9 animate-spin rounded-full border-2 border-indigo-400/30 border-t-rose-400" />
          <div className="text-center">
            <p className="text-sm font-bold">Loading NIH Human Reference Atlas Heart…</p>
            <p className="mt-0.5 text-xs text-slate-400">3.88 MB · 14 selectable meshes · 164K triangles</p>
          </div>
        </div>
      )}

      {/* Error Overlay */}
      {error && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-2 bg-[#091124] px-6 text-center text-slate-100">
          <p className="text-sm font-bold text-rose-300">{error}</p>
          <p className="text-xs text-slate-400">
            Guided learning, blood-flow explanations, AI tutor, and quiz remain available.
          </p>
        </div>
      )}

      {/* Top Overlay Toolbar */}
      <div className="absolute left-3 right-3 top-3 z-10 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-900/75 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-md">
            <span className="h-2 w-2 rounded-full bg-rose-500" />
            Oxygen-rich
            <span className="ml-2 h-2 w-2 rounded-full bg-blue-500" />
            Oxygen-poor
          </span>
          {hoveredName && (
            <span className="hidden rounded-full bg-indigo-600/90 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-md sm:inline-block">
              Click: {hoveredName}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onToggleOxygenColoring}
            aria-pressed={oxygenColoring}
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[11px] font-semibold backdrop-blur-md transition ${
              oxygenColoring
                ? 'bg-indigo-600/90 text-white'
                : 'bg-white/15 text-white hover:bg-white/25'
            }`}
            title="Toggle oxygen-coded coloring"
          >
            <Palette size={12} />
            <span className="hidden sm:inline">{oxygenColoring ? 'O₂ colors' : 'Tissue color'}</span>
          </button>
          <button
            type="button"
            onClick={onToggleLabels}
            aria-pressed={showLabels}
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[11px] font-semibold backdrop-blur-md transition ${
              showLabels ? 'bg-indigo-600/90 text-white' : 'bg-white/15 text-white hover:bg-white/25'
            }`}
            title="Toggle anatomical labels"
          >
            <Tag size={12} />
            <span className="hidden sm:inline">Labels</span>
          </button>
          {(selectedId || hiddenIds.length > 0) && (
            <button
              type="button"
              onClick={onResetSelection}
              className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-1.5 text-[11px] font-semibold text-white backdrop-blur-md transition hover:bg-white/25"
              title="Clear selection and show all meshes"
            >
              <X size={12} />
              <span className="hidden sm:inline">Clear</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleResetView}
            className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-1.5 text-[11px] font-semibold text-white backdrop-blur-md transition hover:bg-white/25"
            title="Reset camera view"
          >
            <RotateCcw size={12} />
            <span className="hidden sm:inline">Reset</span>
          </button>
          <button
            type="button"
            onClick={handleFullscreen}
            className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-1.5 text-[11px] font-semibold text-white backdrop-blur-md transition hover:bg-white/25"
            title="Fullscreen"
          >
            <Maximize2 size={12} />
          </button>
        </div>
      </div>

      {/* Bottom Controls Hint */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 bg-slate-950/90 px-4 py-2 text-[11px] text-slate-300">
        <span>Drag to rotate · Scroll to zoom · Right-drag to pan · Click any structure to inspect</span>
        <span className="font-medium text-slate-400">
          NIH HRA `VH_M_Heart` · CC BY 4.0
        </span>
      </div>
    </div>
  );
}
