import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

type SolidId = 'cube' | 'sphere' | 'cylinder' | 'cone' | 'torus' | 'octahedron';

const SOLIDS: Array<{
  id: SolidId;
  name: string;
  volume: string;
  surface: string;
  color: number;
  note: string;
}> = [
  { id: 'cube', name: 'Cube', volume: 'V = a³', surface: 'SA = 6a²', color: 0x4f46e5, note: '6 congruent square faces, 12 edges, 8 vertices.' },
  { id: 'sphere', name: 'Sphere', volume: 'V = (4/3)πr³', surface: 'SA = 4πr²', color: 0x0ea5e9, note: 'Every point on the surface is equidistant from the center.' },
  { id: 'cylinder', name: 'Cylinder', volume: 'V = πr²h', surface: 'SA = 2πr(r + h)', color: 0x10b981, note: 'Two parallel circular bases joined by a curved surface.' },
  { id: 'cone', name: 'Cone', volume: 'V = (1/3)πr²h', surface: 'SA = πr(r + l)', color: 0xf59e0b, note: 'Circular base tapering smoothly to a single apex vertex.' },
  { id: 'torus', name: 'Torus', volume: 'V = 2π²Rr²', surface: 'SA = 4π²Rr', color: 0xec4899, note: 'Surface of revolution formed by rotating a circle around an axis.' },
  { id: 'octahedron', name: 'Octahedron', volume: 'V = (√2/3)a³', surface: 'SA = 2√3a²', color: 0x8b5cf6, note: 'Platonic solid with 8 equilateral triangular faces.' },
];

export default function Geometry3DLab() {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [solidId, setSolidId] = useState<SolidId>('cube');
  const [wireframe, setWireframe] = useState(false);
  const active = SOLIDS.find((s) => s.id === solidId)!;

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const width = host.clientWidth || 640;
    const height = host.clientHeight || 360;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#0f172a');
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 50);
    camera.position.set(2.8, 2.2, 3.6);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    host.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;

    scene.add(new THREE.AmbientLight(0xffffff, 0.85));
    const key = new THREE.DirectionalLight(0xffffff, 1.3);
    key.position.set(4, 5, 3);
    scene.add(key);

    let geo: { dispose(): void };
    switch (solidId) {
      case 'sphere': geo = new THREE.SphereGeometry(1.1, 32, 32); break;
      case 'cylinder': geo = new THREE.CylinderGeometry(0.85, 0.85, 1.8, 32); break;
      case 'cone': geo = new THREE.ConeGeometry(0.95, 1.9, 32); break;
      case 'torus': geo = new THREE.TorusGeometry(0.9, 0.34, 24, 48); break;
      case 'octahedron': geo = new THREE.OctahedronGeometry(1.2, 0); break;
      default: geo = new THREE.BoxGeometry(1.5, 1.5, 1.5);
    }
    const mat = new THREE.MeshStandardMaterial({
      color: active.color,
      roughness: 0.35,
      metalness: 0.15,
      wireframe,
    });
    const mesh = new THREE.Mesh(geo, mat);
    scene.add(mesh);

    let rafId = 0;
    const rot = mesh as unknown as { rotation: { x: number; y: number } };
    const animate = (t: number) => {
      rafId = requestAnimationFrame(animate);
      rot.rotation.y = t * 0.0006;
      rot.rotation.x = t * 0.00025;
      controls.update();
      renderer.render(scene, camera);
    };
    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      controls.dispose();
      geo.dispose();
      mat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) host.removeChild(renderer.domElement);
    };
  }, [solidId, wireframe, active.color]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {SOLIDS.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setSolidId(s.id)}
              className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                solidId === s.id
                  ? 'border-indigo-600 bg-indigo-600 text-white'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-indigo-300'
              }`}
            >
              {s.name}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setWireframe((w) => !w)}
          className="ls-btn-secondary !px-3 !py-1.5 text-xs"
        >
          {wireframe ? 'Solid view' : 'Wireframe'}
        </button>
      </div>

      <div ref={hostRef} className="h-[360px] w-full overflow-hidden rounded-2xl border border-slate-200 bg-[#0f172a]" />

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl bg-slate-50 p-3.5 text-xs">
          <p className="font-bold uppercase tracking-wider text-slate-400 text-[10px]">Volume</p>
          <p className="mt-1 font-mono text-sm font-bold text-slate-900">{active.volume}</p>
        </div>
        <div className="rounded-xl bg-slate-50 p-3.5 text-xs">
          <p className="font-bold uppercase tracking-wider text-slate-400 text-[10px]">Surface area</p>
          <p className="mt-1 font-mono text-sm font-bold text-slate-900">{active.surface}</p>
        </div>
        <div className="rounded-xl bg-indigo-50/60 p-3.5 text-xs">
          <p className="font-bold uppercase tracking-wider text-indigo-600 text-[10px]">Geometry note</p>
          <p className="mt-1 text-slate-700">{active.note}</p>
        </div>
      </div>
    </div>
  );
}
