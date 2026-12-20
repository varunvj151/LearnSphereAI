import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  ArrowRightLeft,
  BookOpen,
  Box,
  CheckCircle2,
  Eye,
  EyeOff,
  Focus,
  Info,
  Layers,
  LayoutGrid,
  Stethoscope,
  Target,
  Trophy,
} from 'lucide-react';
import {
  circulationSequence,
  getHeartComponentById,
  HEART_MODEL_INFO,
  heartComponents,
  heartMisconceptions,
  heartQuizQuestions,
  type HeartCategory,
} from '../../data/heartAnatomy';
import { depthExplanations, guidedHeartLessons } from '../../data/heartLab2';
import { getLessonById, pathways } from '../../data/lessons';
import { getPath, markLessonOpened } from '../../lib/storage';
import { QuizSection } from '../lesson/QuizSection';
import { HeartViewerLazy } from './HeartViewerLazy';
import { HeartTutorPanel } from './HeartTutorPanel';
import { BloodCirculationSim } from './BloodCirculationSim';
import { HeartGuidedTab } from './HeartGuidedTab';
import { HeartCompareTab } from './HeartCompareTab';
import { HeartClinicalTab } from './HeartClinicalTab';
import { HeartChallengesTab } from './HeartChallengesTab';
import {
  loadHeartLabProgress,
  recordChallengeDone,
  recordCirculationCompleted,
  recordHeartLessonDone,
  recordStructureExplored,
} from './heartLabStorage';

type LabTab =
  | 'overview'
  | 'anatomy'
  | 'flow'
  | 'guided'
  | 'compare'
  | 'clinical'
  | 'challenges';

const LAB_TABS: Array<{ id: LabTab; label: string; icon: typeof Box }> = [
  { id: 'overview', label: 'Overview', icon: LayoutGrid },
  { id: 'anatomy', label: '3D Anatomy', icon: Box },
  { id: 'flow', label: 'Blood Flow', icon: Activity },
  { id: 'guided', label: 'Guided Learning', icon: BookOpen },
  { id: 'compare', label: 'Compare', icon: ArrowRightLeft },
  { id: 'clinical', label: 'Clinical Cases', icon: Stethoscope },
  { id: 'challenges', label: 'Challenges', icon: Trophy },
];

const categoryLabels: Record<HeartCategory, string> = {
  chambers: 'Chambers (4)',
  valves: 'Valves (4)',
  septum: 'Septum (1)',
  papillary: 'Papillary Muscles (5)',
  vessels: 'Major Vessels (Conceptual)',
};

const categoryOrder: HeartCategory[] = ['chambers', 'valves', 'septum', 'vessels', 'papillary'];

export function HeartWorkspacePage() {
  const lesson = getLessonById('human-heart')!;
  const activePath = getPath();
  const pathwayLabel = activePath ? pathways[activePath].label : 'College students';

  const [tab, setTab] = useState<LabTab>('anatomy');
  const [selectedId, setSelectedId] = useState<string | null>('left-ventricle');
  const [hiddenIds, setHiddenIds] = useState<string[]>([]);
  const [isolatedId, setIsolatedId] = useState<string | null>(null);
  const [explanationDepth, setExplanationDepth] = useState<'simple' | 'advanced'>('simple');
  const [showLabels, setShowLabels] = useState<boolean>(true);
  const [oxygenColoring, setOxygenColoring] = useState<boolean>(true);
  const [circIndex, setCircIndex] = useState<number | null>(null);
  const [circPlaying, setCircPlaying] = useState<boolean>(false);
  const [discoveredCount, setDiscoveredCount] = useState<number>(HEART_MODEL_INFO.meshCount);
  const [labProgress, setLabProgress] = useState(() => loadHeartLabProgress());

  useEffect(() => {
    markLessonOpened(lesson.id, lesson.title);
  }, [lesson.id, lesson.title]);

  const selectStructure = useCallback((id: string | null) => {
    setSelectedId(id);
    setIsolatedId(null);
    if (id) setLabProgress(recordStructureExplored(id));
  }, []);

  const selectedComponent = useMemo(() => getHeartComponentById(selectedId), [selectedId]);
  const selectedDepth = selectedId ? depthExplanations[selectedId] : undefined;

  const pulseId = useMemo(() => {
    if (circIndex === null) return null;
    return circulationSequence[circIndex]?.componentId ?? null;
  }, [circIndex]);

  const effectiveHiddenIds = useMemo(() => {
    if (isolatedId) {
      return heartComponents
        .filter((c) => c.hasMesh && c.id !== isolatedId)
        .map((c) => c.id);
    }
    return hiddenIds;
  }, [isolatedId, hiddenIds]);

  const highlightIds = useMemo(() => {
    if (tab === 'flow' && circIndex !== null) return pulseId ? [pulseId] : [];
    return selectedId && getHeartComponentById(selectedId)?.hasMesh ? [selectedId] : [];
  }, [tab, circIndex, pulseId, selectedId]);

  const toggleHideMesh = (id: string) => {
    setIsolatedId(null);
    setHiddenIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const toggleIsolate = (id: string) => {
    if (!getHeartComponentById(id)?.hasMesh) return;
    setIsolatedId((prev) => (prev === id ? null : id));
  };

  const handleMeshesDiscovered = useCallback((names: string[]) => {
    setDiscoveredCount(names.length);
  }, []);

  const handleCircChange = useCallback((idx: number | null) => {
    setCircIndex(idx);
    if (idx !== null) {
      const compId = circulationSequence[idx]?.componentId;
      if (compId) setSelectedId(compId);
    }
  }, []);

  const jumpTo3D = useCallback(
    (componentId: string) => {
      setTab('anatomy');
      setHiddenIds([]);
      setIsolatedId(null);
      selectStructure(componentId);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [selectStructure],
  );

  const showSetIn3D = useCallback((focusIds: string[], hideIds?: string[]) => {
    setTab('anatomy');
    setIsolatedId(null);
    setHiddenIds(hideIds ?? []);
    if (focusIds.length > 0) setSelectedId(focusIds[0]);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const bloodBadge = (type: string) => {
    if (type === 'oxygen-rich') return 'bg-rose-50 text-rose-800 border-rose-200';
    if (type === 'oxygen-poor') return 'bg-blue-50 text-blue-800 border-blue-200';
    return 'bg-amber-50 text-amber-800 border-amber-200';
  };

  return (
    <div className="ls-animate-in space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Link
            to="/explore"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-indigo-700"
          >
            <ArrowLeft size={14} />
            Back to catalogue
          </Link>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <span className="ls-pill bg-rose-50 text-rose-800 border border-rose-200">
              Flagship Human Heart Lab 2.0
            </span>
            <span className="ls-pill bg-indigo-50 text-indigo-700 border border-indigo-200">
              {discoveredCount} selectable GLB meshes
            </span>
            <span className="ls-pill bg-slate-100 text-slate-700">{HEART_MODEL_INFO.licence}</span>
          </div>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">
            Human Anatomy — The Human Heart
          </h1>
        </div>

        {/* Real Progress Strip */}
        <div className="flex flex-wrap gap-2 text-[11px]">
          <span className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 font-semibold text-slate-700">
            Explored: <strong>{labProgress.structuresExplored.length}/19</strong>
          </span>
          <span className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 font-semibold text-slate-700">
            Lessons: <strong>{labProgress.completedLessonIds.length}/10</strong>
          </span>
          <span className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 font-semibold text-slate-700">
            Flow: <strong>{labProgress.circulationCompleted ? 'Done' : 'Pending'}</strong>
          </span>
          <span className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 font-semibold text-slate-700">
            Challenges: <strong>{labProgress.completedChallenges.length}/2</strong>
          </span>
        </div>
      </div>

      {/* Mode Navigation Bar */}
      <nav
        aria-label="Heart Lab modes"
        className="ls-card flex items-center gap-1.5 overflow-x-auto p-1.5"
      >
        {LAB_TABS.map(({ id, label, icon: Icon }) => {
          const active = tab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              aria-current={active ? 'page' : undefined}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                active
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Icon size={14} />
              {label}
            </button>
          );
        })}
      </nav>

      {/* TAB: OVERVIEW */}
      {tab === 'overview' && (
        <div className="space-y-5">
          <section className="grid gap-4 lg:grid-cols-3">
            <div className="ls-card p-6 lg:col-span-2">
              <h2 className="text-xl font-extrabold text-slate-900">
                Complete Interactive Anatomy Lab
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Explore the real NIH Human Reference Atlas 3D heart (<code>VH_M_Heart</code> v1.2, CC BY 4.0) with 14 individually selectable meshes, 10 progressive guided lessons, a 15-stop blood-flow simulator, side-by-side comparisons, 5 educational clinical cases, interactive ordering/matching challenges, and an 8-mode component-aware AI tutor.
              </p>
              <div className="mt-5 flex flex-wrap gap-2.5">
                <button type="button" onClick={() => setTab('anatomy')} className="ls-btn-primary text-xs">
                  Launch 3D Anatomy
                  <ArrowRight size={14} />
                </button>
                <button type="button" onClick={() => setTab('guided')} className="ls-btn-secondary text-xs">
                  Start Guided Learning (10 lessons)
                </button>
                <button type="button" onClick={() => setTab('flow')} className="ls-btn-secondary text-xs">
                  Play Blood Flow Simulator
                </button>
              </div>
            </div>

            <div className="ls-card p-5">
              <div className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
                <Target size={16} className="text-indigo-600" />
                Learning objectives
              </div>
              <ul className="mt-3 space-y-2 text-xs text-slate-700">
                {lesson.objectives.map((o) => (
                  <li key={o} className="flex items-start gap-2">
                    <CheckCircle2 size={14} className="mt-0.5 shrink-0 text-emerald-600" />
                    <span>{o}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section className="ls-card p-5">
            <div className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
              <AlertCircle size={16} className="text-amber-600" />
              Common misconceptions to watch for
            </div>
            <div className="mt-3 grid gap-3 md:grid-cols-3">
              {heartMisconceptions.map((m) => (
                <div key={m.myth} className="rounded-xl bg-slate-50 p-3.5 text-xs">
                  <p className="font-bold text-slate-900">{m.myth}</p>
                  <p className="mt-1.5 text-slate-600">{m.fact}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* TAB: 3D ANATOMY (PRIMARY WORKSPACE) */}
      {(tab === 'anatomy' || tab === 'flow') && (
        <div className="grid gap-4 xl:grid-cols-12">
          {/* LEFT PANEL: Structure Explorer */}
          <aside className="ls-card flex flex-col overflow-hidden xl:col-span-3">
            <div className="border-b border-slate-100 px-4 py-3">
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-slate-700">
                <Layers size={14} className="text-indigo-600" />
                Anatomy Structures
              </div>
              <p className="mt-0.5 text-[11px] text-slate-500">
                Click to inspect · Eye hides outer meshes
              </p>
            </div>

            <div className="max-h-[420px] flex-1 space-y-4 overflow-y-auto p-3 xl:max-h-[540px]">
              {categoryOrder.map((cat) => {
                const items = heartComponents.filter((c) => c.category === cat);
                return (
                  <div key={cat}>
                    <p className="px-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      {categoryLabels[cat]}
                    </p>
                    <ul className="mt-1 space-y-1">
                      {items.map((comp) => {
                        const active = selectedId === comp.id;
                        const hidden = effectiveHiddenIds.includes(comp.id);
                        return (
                          <li key={comp.id} className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => {
                                selectStructure(comp.id);
                                setCircPlaying(false);
                              }}
                              className={`flex min-w-0 flex-1 items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs font-semibold transition ${
                                active
                                  ? 'bg-indigo-600 text-white shadow-sm'
                                  : 'text-slate-700 hover:bg-slate-100'
                              }`}
                            >
                              <span className="flex min-w-0 items-center gap-2">
                                <span
                                  className={`h-2 w-2 shrink-0 rounded-full ${
                                    comp.bloodType === 'oxygen-rich'
                                      ? 'bg-rose-500'
                                      : comp.bloodType === 'oxygen-poor'
                                        ? 'bg-blue-500'
                                        : 'bg-amber-400'
                                  }`}
                                />
                                <span className="truncate">{comp.name}</span>
                              </span>
                              {!comp.hasMesh && (
                                <span
                                  className={`shrink-0 rounded px-1 py-0.5 text-[9px] font-bold ${
                                    active ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'
                                  }`}
                                  title="Conceptual reference — not a separate mesh in this GLB"
                                >
                                  Ref
                                </span>
                              )}
                            </button>
                            {comp.hasMesh && (
                              <button
                                type="button"
                                onClick={() => toggleHideMesh(comp.id)}
                                className={`rounded-md p-1.5 transition ${
                                  hidden
                                    ? 'bg-amber-100 text-amber-800'
                                    : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700'
                                }`}
                                aria-label={hidden ? `Show ${comp.name}` : `Hide ${comp.name}`}
                              >
                                {hidden ? <EyeOff size={13} /> : <Eye size={13} />}
                              </button>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                );
              })}
            </div>
          </aside>

          {/* CENTRE: Interactive 3D Heart */}
          <div className="flex flex-col gap-4 xl:col-span-6">
            <HeartViewerLazy
              selectedId={selectedId}
              highlightIds={highlightIds}
              hiddenIds={effectiveHiddenIds}
              pulseId={pulseId}
              showLabels={showLabels}
              oxygenColoring={oxygenColoring}
              onSelectComponent={(id) => {
                selectStructure(id);
                setCircPlaying(false);
              }}
              onToggleLabels={() => setShowLabels((v) => !v)}
              onToggleOxygenColoring={() => setOxygenColoring((v) => !v)}
              onResetSelection={() => {
                setSelectedId(null);
                setHiddenIds([]);
                setIsolatedId(null);
                setCircIndex(null);
                setCircPlaying(false);
              }}
              onMeshesDiscovered={handleMeshesDiscovered}
            />

            {tab === 'flow' && (
              <BloodCirculationSim
                activeIndex={circIndex}
                playing={circPlaying}
                onChangeIndex={handleCircChange}
                onTogglePlay={() => {
                  if (circIndex === null) setCircIndex(0);
                  setCircPlaying((p) => !p);
                }}
                onRestart={() => {
                  setCircPlaying(false);
                  setCircIndex(0);
                  const first = circulationSequence[0].componentId;
                  if (first) selectStructure(first);
                }}
                onCompleteCycle={() => setLabProgress(recordCirculationCompleted())}
              />
            )}
          </div>

          {/* RIGHT PANEL: Enhanced Inspector + AI Tutor */}
          <aside className="ls-card flex flex-col gap-4 p-4 xl:col-span-3">
            {selectedComponent ? (
              <>
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className={`ls-pill border ${bloodBadge(selectedComponent.bloodType)}`}>
                        {selectedComponent.bloodType}
                      </span>
                      {selectedComponent.hasMesh ? (
                        <span className="ls-pill bg-emerald-50 text-emerald-700 border border-emerald-200">
                          3D mesh
                        </span>
                      ) : (
                        <span className="ls-pill bg-slate-100 text-slate-600">
                          Conceptual (no mesh)
                        </span>
                      )}
                    </div>

                    {selectedComponent.hasMesh && (
                      <button
                        type="button"
                        onClick={() => toggleIsolate(selectedComponent.id)}
                        className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[10px] font-bold transition ${
                          isolatedId === selectedComponent.id
                            ? 'border-indigo-600 bg-indigo-600 text-white'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                        }`}
                        title="Isolate this structure in 3D"
                      >
                        <Focus size={11} />
                        {isolatedId === selectedComponent.id ? 'Show all' : 'Isolate'}
                      </button>
                    )}
                  </div>

                  <h2 className="mt-2 text-xl font-extrabold text-slate-900">
                    {selectedComponent.name}
                  </h2>
                  {selectedComponent.meshName && (
                    <p className="mt-0.5 font-mono text-[10px] text-slate-400">
                      {selectedComponent.meshName}
                    </p>
                  )}
                </div>

                {/* Simple / Advanced Explanation Toggle */}
                {selectedDepth && (
                  <div className="rounded-xl border border-indigo-100 bg-indigo-50/40 p-3 text-xs">
                    <div className="mb-1.5 flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-700">
                        Explanation depth
                      </span>
                      <div className="inline-flex rounded-md bg-white p-0.5 text-[10px] font-bold border border-indigo-100">
                        <button
                          type="button"
                          onClick={() => setExplanationDepth('simple')}
                          className={`rounded px-1.5 py-0.5 ${
                            explanationDepth === 'simple'
                              ? 'bg-indigo-600 text-white'
                              : 'text-slate-500'
                          }`}
                        >
                          Simple
                        </button>
                        <button
                          type="button"
                          onClick={() => setExplanationDepth('advanced')}
                          className={`rounded px-1.5 py-0.5 ${
                            explanationDepth === 'advanced'
                              ? 'bg-indigo-600 text-white'
                              : 'text-slate-500'
                          }`}
                        >
                          Advanced
                        </button>
                      </div>
                    </div>
                    <p className="leading-relaxed text-slate-800">
                      {explanationDepth === 'simple'
                        ? selectedDepth.simple
                        : selectedDepth.advanced}
                    </p>
                  </div>
                )}

                <div className="space-y-2.5 text-xs leading-relaxed text-slate-700">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Location
                    </p>
                    <p className="mt-0.5">{selectedComponent.location}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Blood-flow relationship
                    </p>
                    <p className="mt-0.5">{selectedComponent.relationship}</p>
                  </div>
                  <div className="rounded-xl border border-amber-200/70 bg-amber-50/70 p-2.5 text-amber-950">
                    <p className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-amber-800">
                      <Info size={12} />
                      Key fact
                    </p>
                    <p className="mt-0.5">{selectedComponent.fact}</p>
                  </div>
                </div>
              </>
            ) : (
              <div className="rounded-xl border border-dashed border-slate-200 p-4 text-center text-xs text-slate-500">
                Click any part of the 3D heart or pick a structure from the list to inspect its anatomy.
              </div>
            )}

            <HeartTutorPanel component={selectedComponent} pathwayLabel={pathwayLabel} />
          </aside>
        </div>
      )}

      {/* TAB: GUIDED LEARNING (10 Progressive Lessons) */}
      {tab === 'guided' && (
        <HeartGuidedTab
          completedLessonIds={labProgress.completedLessonIds}
          onMarkComplete={(id) => setLabProgress(recordHeartLessonDone(id))}
          onShowIn3D={showSetIn3D}
        />
      )}

      {/* TAB: COMPARE */}
      {tab === 'compare' && <HeartCompareTab onHighlightIn3D={jumpTo3D} />}

      {/* TAB: CLINICAL CASES */}
      {tab === 'clinical' && <HeartClinicalTab onShowStructure={jumpTo3D} />}

      {/* TAB: CHALLENGES & ADAPTIVE ASSESSMENT */}
      {tab === 'challenges' && (
        <div className="space-y-6">
          <HeartChallengesTab
            onChallengeCompleted={(id) => setLabProgress(recordChallengeDone(id))}
            onJumpToComponent={jumpTo3D}
            onJumpToCirculation={() => {
              setTab('flow');
              setCircIndex(0);
              setCircPlaying(true);
            }}
          />
          <QuizSection
            lesson={{
              ...lesson,
              quiz: heartQuizQuestions.map((q) => ({
                id: q.id,
                q: q.q,
                options: q.options,
                answer: q.answer,
                why: q.why,
                concept: q.concept,
              })),
            }}
          />
        </div>
      )}

      {/* Attribution Footer */}
      <footer className="rounded-2xl border border-slate-200/80 bg-white px-5 py-3.5 text-[11px] leading-relaxed text-slate-500">
        <strong>3D Asset Attribution ({HEART_MODEL_INFO.licence}):</strong> {HEART_MODEL_INFO.title} —{' '}
        {HEART_MODEL_INFO.attribution}{' '}
        <a
          href={HEART_MODEL_INFO.sourceUrl}
          target="_blank"
          rel="noreferrer"
          className="font-semibold text-indigo-600 hover:underline"
        >
          NIH 3D Entry
        </a>
        . Note: Contains {discoveredCount} segmented internal meshes ({guidedHeartLessons.length} guided lessons); the 5 great vessels are conceptual reference entries.
      </footer>
    </div>
  );
}
