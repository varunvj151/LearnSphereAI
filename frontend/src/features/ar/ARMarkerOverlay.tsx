import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import type { ARExperience } from '../../ar/registry';
import type { MarkerPose } from '../../ar/pose';

/**
 * Transparent Three.js WebGL overlay anchored to the live marker pose
 * (centroid projection, apparent distance scale, in-plane roll, and light foreshortening).
 * Hides automatically when tracking is lost unless the learner enables Lock View.
 */
export function ARMarkerOverlay({
  experience,
  showAnnotations,
  pose,
  isTracking,
  lockToCenter,
}: {
  experience: ARExperience;
  showAnnotations: boolean;
  pose: MarkerPose | null;
  isTracking: boolean;
  lockToCenter: boolean;
}) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const liveRef = useRef({ pose, isTracking, lockToCenter, experience });
  liveRef.current = { pose, isTracking, lockToCenter, experience };

  useEffect(() => {
    const host = hostRef.current;
    if (!host || !experience.modelAsset) return;

    const width = host.clientWidth || 640;
    const height = host.clientHeight || 480;

    const scene = new THREE.Scene();
    const cameraDist = 3.2;
    const fovDeg = 45;
    const camera = new THREE.PerspectiveCamera(fovDeg, width / height, 0.05, 100);
    camera.position.set(0, 0, cameraDist);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    host.appendChild(renderer.domElement);

    const ambient = new THREE.AmbientLight(0xffffff, 1.15);
    const key = new THREE.DirectionalLight(0xffffff, 1.5);
    key.position.set(2.5, 3.5, 4);
    const fill = new THREE.DirectionalLight(0xc7d2fe, 0.85);
    fill.position.set(-3, -1, 2);
    scene.add(ambient, key, fill);

    const pivot = new THREE.Object3D();
    pivot.visible = false;
    scene.add(pivot);

    let normalizedScaleFactor = 1;
    let disposed = false;
    let rafId = 0;

    const loader = new GLTFLoader();
    setLoading(true);
    setError('');
    loader.load(
      experience.modelAsset,
      (gltf) => {
        if (disposed) return;
        const root = gltf.scene;
        const box = new THREE.Box3().setFromObject(root);
        const size = new THREE.Vector3();
        const center = new THREE.Vector3();
        box.getSize(size);
        box.getCenter(center);
        const maxDim = Math.max(size.x, size.y, size.z) || 1;
        normalizedScaleFactor = 1 / maxDim;
        root.position.set(-center.x, -center.y, -center.z);
        pivot.add(root);
        pivot.scale.setScalar((experience.modelScale || 1.4) * normalizedScaleFactor);
        setLoading(false);
      },
      undefined,
      () => {
        if (disposed) return;
        setError('Could not load 3D AR model.');
        setLoading(false);
      },
    );

    const ro = new ResizeObserver(() => {
      const w = host.clientWidth || 640;
      const h = host.clientHeight || 480;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    ro.observe(host);

    const rotObj = pivot as unknown as { rotation: { x: number; y: number; z: number } };
    const animate = (t: number) => {
      if (disposed) return;
      rafId = requestAnimationFrame(animate);

      const { pose: p, isTracking: tracking, lockToCenter: locked, experience: exp } = liveRef.current;

      // Compute visible frustum half-height / half-width at z = 0
      const halfH = Math.tan((fovDeg * Math.PI) / 360) * cameraDist;
      const halfW = halfH * camera.aspect;

      if (locked) {
        pivot.visible = true;
        pivot.position.set(0, 0, 0);
        pivot.scale.setScalar((exp.modelScale || 1.45) * normalizedScaleFactor);
        rotObj.rotation.x = 0;
        rotObj.rotation.z = 0;
        rotObj.rotation.y = t * 0.0007;
      } else if (tracking && p) {
        pivot.visible = true;
        // Anchor directly to marker centroid in camera frustum plane (z = 0)
        pivot.position.set(p.ndcX * halfW, p.ndcY * halfH, 0);

        // Scale proportionally to apparent marker size
        const minFrustumDim = Math.min(halfW * 2, halfH * 2);
        const worldTargetSize = Math.max(0.45, Math.min(2.6, p.relativeSize * minFrustumDim * 1.45));
        pivot.scale.setScalar(worldTargetSize * normalizedScaleFactor);

        // Align orientation with marker roll + subtle foreshortening approximation
        rotObj.rotation.z = p.rollRad;
        rotObj.rotation.x = p.pitchApproxRad;
        rotObj.rotation.y = p.yawApproxRad + Math.sin(t * 0.0008) * 0.18;
      } else {
        // Hide model when tracking is lost
        pivot.visible = false;
      }

      renderer.render(scene, camera);
    };
    rafId = requestAnimationFrame(animate);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      ro.disconnect();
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
  }, [experience]);

  const showLabel = showAnnotations && !loading && !error && (isTracking || lockToCenter);
  const labelStyle =
    !lockToCenter && pose
      ? {
          left: Math.max(90, Math.min((hostRef.current?.clientWidth || 600) - 90, pose.centerPx.x)),
          top: Math.max(70, pose.centerPx.y - 84),
          transform: 'translate(-50%, -50%)',
        }
      : { left: '50%', top: 76, transform: 'translateX(-50%)' };

  return (
    <div className="pointer-events-none absolute inset-0 z-10">
      <div ref={hostRef} className="h-full w-full" />
      {loading && (
        <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 text-center">
          <span className="inline-flex items-center gap-2 rounded-full bg-slate-900/80 px-4 py-2 text-xs font-semibold text-white backdrop-blur-md">
            <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/30 border-t-rose-400" />
            Loading {experience.title}…
          </span>
        </div>
      )}
      {error && (
        <div className="absolute inset-x-4 top-20 rounded-xl bg-rose-900/90 px-3 py-2 text-center text-xs font-semibold text-white">
          {error}
        </div>
      )}
      {showLabel && (
        <div style={labelStyle} className="pointer-events-none absolute">
          <span className="whitespace-nowrap rounded-full border border-emerald-300/40 bg-slate-900/80 px-3 py-1 text-[10px] font-semibold text-emerald-100 backdrop-blur-md">
            {experience.title} · {lockToCenter ? 'Locked view' : '2.5D marker-anchored'}
          </span>
        </div>
      )}
    </div>
  );
}
