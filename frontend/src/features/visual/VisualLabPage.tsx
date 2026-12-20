import { lazy, Suspense, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Info } from 'lucide-react';
import { getVisualByRouteId } from '../../data/visualRegistry';
import { ErrorBoundary } from '../../components/ErrorBoundary';
import { TutorConversation } from '../../components/TutorConversation';
import { getPath } from '../../lib/storage';
import { pathways } from '../../data/lessons';

const SolarSystem3D = lazy(() => import('./SolarSystem3D'));
const Geometry3DLab = lazy(() => import('./Geometry3DLab'));
const CSAlgorithmsLab = lazy(() => import('./CSAlgorithmsLab'));
const FinanceGrowthLab = lazy(() => import('./FinanceGrowthLab'));
const PhotosynthesisLab = lazy(() => import('./PhotosynthesisLab'));
const SpacedRepetitionLab = lazy(() => import('./SpacedRepetitionLab'));

export function VisualLabPage() {
  const { labId } = useParams();
  const visual = getVisualByRouteId(labId);
  const [selectedFocus, setSelectedFocus] = useState<{ name: string; context: string } | null>(null);
  const activePath = getPath();
  const pathwayLabel = activePath ? pathways[activePath].label : 'General learner';

  if (!visual) {
    return (
      <div className="ls-card mx-auto my-10 max-w-lg p-8 text-center">
        <h1 className="text-xl font-extrabold text-slate-900">Visual lab not found</h1>
        <p className="mt-2 text-sm text-slate-600">Choose an interactive lab from the Explore gallery.</p>
        <Link to="/explore" className="ls-btn-primary mt-5">
          Back to Explore
        </Link>
      </div>
    );
  }

  const renderLab = () => {
    switch (labId) {
      case 'solar-system':
        return (
          <SolarSystem3D
            onSelectPlanet={(name, fact) => setSelectedFocus({ name, context: fact })}
          />
        );
      case 'geometry':
        return <Geometry3DLab />;
      case 'algorithms':
        return <CSAlgorithmsLab />;
      case 'finance':
        return <FinanceGrowthLab />;
      case 'photosynthesis':
        return <PhotosynthesisLab />;
      case 'memory':
        return <SpacedRepetitionLab />;
      default:
        return null;
    }
  };

  return (
    <div className="ls-animate-in space-y-6">
      <div>
        <Link
          to="/explore"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-indigo-700"
        >
          <ArrowLeft size={14} />
          Back to Visual Discovery
        </Link>
        <div className="mt-2.5 flex flex-wrap items-center gap-2">
          <span className="ls-pill bg-indigo-50 text-indigo-700 border border-indigo-200">
            {visual.kind === 'procedural-3d' ? 'Procedural 3D Lab' : 'Interactive Simulation'}
          </span>
          <span className="ls-pill bg-slate-100 text-slate-700">{visual.subject}</span>
          {visual.illustrative && (
            <span className="ls-pill bg-amber-50 text-amber-800 border border-amber-200">
              Illustrative model
            </span>
          )}
        </div>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">
          {visual.title}
        </h1>
        <p className="mt-1 max-w-3xl text-sm text-slate-600">{visual.shortDescription}</p>
      </div>

      <section className="ls-card p-5">
        <ErrorBoundary fallbackTitle="Visual lab failed to load">
          <Suspense
            fallback={
              <div className="flex h-72 items-center justify-center text-xs font-semibold text-slate-500">
                Loading interactive lab…
              </div>
            }
          >
            {renderLab()}
          </Suspense>
        </ErrorBoundary>
      </section>

      <div className="flex items-start gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-[11px] text-slate-600">
        <Info size={14} className="mt-0.5 shrink-0 text-slate-500" />
        <span>
          <strong>Attribution:</strong> {visual.attribution} ({visual.licence}).{' '}
          {visual.arSupported
            ? 'AR marker tracking supported.'
            : 'Interactive web lab (no physical AR marker assigned).'}
        </span>
      </div>

      <TutorConversation
        lessonId={visual.lessonId}
        lessonTitle={visual.title}
        subject={visual.subject}
        pathwayLabel={pathwayLabel}
        context={selectedFocus ? `${selectedFocus.name}: ${selectedFocus.context}` : visual.shortDescription}
        componentId={selectedFocus?.name.toLowerCase().replace(/\s+/g, '-')}
        componentName={selectedFocus?.name}
        componentExplanation={selectedFocus?.context}
      />
    </div>
  );
}
