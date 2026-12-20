import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Pause, Play, RotateCcw } from 'lucide-react';

interface PlanetSpec {
  id: string;
  name: string;
  radius: number;
  distance: number;
  speed: number;
  color: number;
  fact: string;
}

const PLANETS: PlanetSpec[] = [
  { id: 'mercury', name: 'Mercury', radius: 0.16, distance: 2.0, speed: 1.6, color: 0x9ca3af, fact: 'Closest planet to the Sun; fastest orbit (~88 Earth days).' },
  { id: 'venus', name: 'Venus', radius: 0.25, distance: 2.75, speed: 1.2, color: 0xeab308, fact: 'Thick CO₂ atmosphere makes it the hottest planet.' },
  { id: 'earth', name: 'Earth', radius: 0.28, distance: 3.6, speed: 1.0, color: 0x3b82f6, fact: 'Third planet from the Sun; ~71% of its surface is water.' },
  { id: 'mars', name: 'Mars', radius: 0.21, distance: 4.5, speed: 0.8, color: 0xef4444, fact: 'Known as the Red Planet due to iron oxide dust.' },
  { id: 'jupiter', name: 'Jupiter', radius: 0.56, distance: 5.9, speed: 0.45, color: 0xd97706, fact: 'Largest planet in our Solar System; a gas giant.' },
  { id: 'saturn', name: 'Saturn', radius: 0.46, distance: 7.4, speed: 0.32, color: 0xfde68a, fact: 'Famous for its bright icy ring system.' },
  { id: 'uranus', name: 'Uranus', radius: 0.34, distance: 8.8, speed: 0.22, color: 0x38bdf8, fact: 'An ice giant that rotates strongly tilted on its side.' },
  { id: 'neptune', name: 'Neptune', radius: 0.33, distance: 10.0, speed: 0.18, color: 0x4f46e5, fact: 'Outermost major planet with very fast atmospheric winds.' },
];

export default function SolarSystem3D({
  onSelectPlanet,
}: {
  onSelectPlanet?: (planetName: string, fact: string) => void;
}) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [playing, setPlaying] = useState(true);
  const [speedMult, setSpeedMult] = useState(1);
  const [selected, setSelected] = useState<PlanetSpec>(PLANETS[2]);
  const liveRef = useRef({ playing, speedMult });
  liveRef.current = { playing, speedMult };
  const controlsRef = useRef<OrbitControls | null>(null);
  const camRef = useRef<THREE.PerspectiveCamera | null>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const width = host.clientWidth || 640;
    const height = host.clientHeight || 420;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#050918');

    const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 150);
    camera.position.set(0, 9.5, 16.5);
    camRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    host.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.minDistance = 4;
    controls.maxDistance = 32;
    controlsRef.current = controls;

    scene.add(new THREE.AmbientLight(0xc7d2fe, 0.65));
    const sunLight = new THREE.PointLight(0xfffbeb, 2.2, 60);
    scene.add(sunLight);

    const sunGeo = new THREE.SphereGeometry(1.1, 32, 32);
    const sunMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
    const sun = new THREE.Mesh(sunGeo, sunMat);
    scene.add(sun);

    const planetMeshes: Array<{ spec: PlanetSpec; mesh: THREE.Mesh; angle: number }> = [];
    PLANETS.forEach((spec, idx) => {
      const ringGeo = new THREE.RingGeometry(spec.distance - 0.025, spec.distance + 0.025, 64);
      const ringMat = new THREE.MeshBasicMaterial({ color: 0x334155, side: THREE.DoubleSide, transparent: true, opacity: 0.65 });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      (ring as unknown as { rotation: { x: number } }).rotation.x = Math.PI / 2;
      scene.add(ring);

      const pGeo = new THREE.SphereGeometry(spec.radius, 24, 24);
      const pMat = new THREE.MeshStandardMaterial({ color: spec.color, roughness: 0.6, metalness: 0.05 });
      const mesh = new THREE.Mesh(pGeo, pMat);
      mesh.name = spec.id;
      const angle = idx * 0.9;
      mesh.position.set(Math.cos(angle) * spec.distance, 0, Math.sin(angle) * spec.distance);
      scene.add(mesh);
      planetMeshes.push({ spec, mesh, angle });
    });

    const ro = new ResizeObserver(() => {
      const w = host.clientWidth || 640;
      const h = host.clientHeight || 420;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    ro.observe(host);

    let rafId = 0;
    let last = performance.now();
    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (liveRef.current.playing) {
        planetMeshes.forEach((p) => {
          p.angle += dt * p.spec.speed * 0.45 * liveRef.current.speedMult;
          p.mesh.position.set(
            Math.cos(p.angle) * p.spec.distance,
            0,
            Math.sin(p.angle) * p.spec.distance,
          );
        });
      }
      controls.update();
      renderer.render(scene, camera);
    };
    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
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
      if (renderer.domElement.parentNode === host) host.removeChild(renderer.domElement);
    };
  }, []);

  return (
    <div className="space-y-4">
      <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-[#050918]">
        <div ref={hostRef} className="h-[420px] w-full" />
        <div className="absolute left-3 top-3 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-md hover:bg-white/25"
          >
            {playing ? <Pause size={12} /> : <Play size={12} />}
            {playing ? 'Pause' : 'Play'}
          </button>
          <button
            type="button"
            onClick={() => setSpeedMult((s) => (s === 1 ? 2.5 : s === 2.5 ? 0.4 : 1))}
            className="rounded-full bg-white/15 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-md hover:bg-white/25"
          >
            Speed: {speedMult}×
          </button>
          <button
            type="button"
            onClick={() => {
              camRef.current?.position.set(0, 9.5, 16.5);
              controlsRef.current?.target.set(0, 0, 0);
              controlsRef.current?.update();
            }}
            className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-md hover:bg-white/25"
          >
            <RotateCcw size={12} />
            Reset
          </button>
        </div>
        <div className="bg-slate-950/90 px-4 py-2 text-[11px] text-slate-300">
          Illustrative procedural 3D orrery — planet sizes and orbital distances are <strong>not to physical scale</strong>.
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {PLANETS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => {
              setSelected(p);
              onSelectPlanet?.(p.name, p.fact);
            }}
            className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
              selected.id === p.id
                ? 'border-indigo-600 bg-indigo-600 text-white'
                : 'border-slate-200 bg-white text-slate-700 hover:border-indigo-300'
            }`}
          >
            {p.name}
          </button>
        ))}
      </div>

      <div className="rounded-xl border border-indigo-100 bg-indigo-50/50 p-4 text-xs">
        <p className="text-sm font-extrabold text-slate-900">{selected.name}</p>
        <p className="mt-1 text-slate-700">{selected.fact}</p>
      </div>
    </div>
  );
}
