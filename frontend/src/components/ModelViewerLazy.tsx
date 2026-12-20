import { lazy, Suspense } from 'react';
import type { ModelAsset } from '../types';
import { ErrorBoundary } from './ErrorBoundary';

const LazyViewer = lazy(() => import('./ModelViewerInner'));

export function ModelViewerLazy({
  src,
  alt,
  meta,
}: {
  src: string;
  alt: string;
  meta?: ModelAsset;
}) {
  return (
    <ErrorBoundary fallbackTitle="3D Viewer could not initialize">
      <Suspense
        fallback={
          <div className="ls-card flex h-[380px] flex-col items-center justify-center gap-2 bg-slate-950 text-indigo-100">
            <div className="h-7 w-7 animate-spin rounded-full border-2 border-indigo-400/40 border-t-indigo-200" />
            <span className="text-xs font-medium">Preparing 3D engine…</span>
          </div>
        }
      >
        <LazyViewer src={src} alt={alt} meta={meta} />
      </Suspense>
    </ErrorBoundary>
  );
}
