import { lazy, Suspense } from 'react';
import { ErrorBoundary } from '../../components/ErrorBoundary';

const LazyHeartViewer = lazy(() => import('./HeartViewer3D'));

export interface HeartViewerLazyProps {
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

export function HeartViewerLazy(props: HeartViewerLazyProps) {
  return (
    <ErrorBoundary fallbackTitle="3D Heart Viewer could not initialize">
      <Suspense
        fallback={
          <div className="flex h-[480px] flex-col items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-[#091124] text-indigo-100 lg:h-[580px]">
            <div className="h-9 w-9 animate-spin rounded-full border-2 border-indigo-400/30 border-t-rose-400" />
            <span className="text-xs font-semibold">Initializing Three.js anatomy engine…</span>
          </div>
        }
      >
        <LazyHeartViewer {...props} />
      </Suspense>
    </ErrorBoundary>
  );
}
