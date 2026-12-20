import { createElement, useEffect, useRef, useState } from 'react';
import { Maximize2, RotateCcw } from 'lucide-react';
import '@google/model-viewer';
import type { ModelAsset } from '../types';

interface ModelViewerElement extends HTMLElement {
  cameraOrbit?: string;
  fieldOfView?: string;
  resetTurntableRotation?: () => void;
  jumpCameraToGoal?: () => void;
}

export default function ModelViewerInner({
  src,
  alt,
  meta,
}: {
  src: string;
  alt: string;
  meta?: ModelAsset;
}) {
  const viewerRef = useRef<ModelViewerElement | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    setLoaded(false);
    setError(false);
    const el = viewerRef.current;
    if (!el) return;
    const onLoad = () => setLoaded(true);
    const onError = () => setError(true);
    el.addEventListener('load', onLoad);
    el.addEventListener('error', onError);
    return () => {
      el.removeEventListener('load', onLoad);
      el.removeEventListener('error', onError);
    };
  }, [src]);

  const handleReset = () => {
    const el = viewerRef.current;
    if (!el) return;
    el.cameraOrbit = 'auto auto auto';
    el.fieldOfView = 'auto';
    el.jumpCameraToGoal?.();
  };

  const handleFullscreen = () => {
    viewerRef.current?.requestFullscreen?.();
  };

  return (
    <div className="ls-card overflow-hidden">
      <div className="relative bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900">
        {!loaded && !error && (
          <div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 text-indigo-100">
            <div className="h-7 w-7 animate-spin rounded-full border-2 border-indigo-400/40 border-t-indigo-200" />
            <span className="text-xs font-medium">Loading interactive 3D model…</span>
          </div>
        )}
        {error ? (
          <div className="flex h-[360px] flex-col items-center justify-center px-6 text-center text-slate-200">
            <p className="text-sm font-semibold">Unable to load the 3D model.</p>
            <p className="mt-1 text-xs text-slate-400">
              You can still complete the lesson, AI tutor, and quiz below.
            </p>
          </div>
        ) : (
          createElement('model-viewer', {
            ref: viewerRef,
            src,
            alt,
            ar: true,
            'camera-controls': true,
            'auto-rotate': true,
            'shadow-intensity': '0.8',
            style: { width: '100%', height: 380, background: 'transparent' },
          })
        )}

        <div className="absolute right-3 top-3 z-10 flex items-center gap-2">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-md transition hover:bg-white/25"
            title="Reset camera view"
          >
            <RotateCcw size={13} />
            Reset
          </button>
          <button
            type="button"
            onClick={handleFullscreen}
            className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-md transition hover:bg-white/25"
            title="View fullscreen"
          >
            <Maximize2 size={13} />
            Fullscreen
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 bg-slate-50/70 px-4 py-3 text-xs text-slate-600">
        <span>Drag to rotate · Scroll or pinch to zoom · AR button shows on supported devices.</span>
        {meta && (
          <span className="font-medium text-slate-500" title={`${meta.attribution} (${meta.licence})`}>
            {meta.caption}
          </span>
        )}
      </div>
    </div>
  );
}
