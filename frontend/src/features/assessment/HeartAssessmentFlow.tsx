import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  ClipboardCheck,
  Lightbulb,
  Sparkles,
  TrendingUp,
  XCircle,
} from 'lucide-react';
import {
  getConceptById,
  heartConcepts,
  heartPostQuestions,
  heartPreQuestions,
} from '../../adaptive/heartBank';
import { comparePrePost, computeAllConceptMastery, generateRecommendations } from '../../adaptive/engine';
import {
  getLatestAttempt,
  loadAdaptiveStore,
  markPreTestSkipped,
  recordAssessmentAttempt,
} from '../../adaptive/store';
import type { AdaptiveQuestion, AnswerRecord, AssessmentAttempt, AssessmentKind } from '../../adaptive/types';
import { recordSessionWrongAnswer } from '../../components/TutorConversation';

interface Props {
  onJumpToComponent?: (componentId: string) => void;
  onJumpToCirculation?: () => void;
}

type ViewMode = 'overview' | 'pre' | 'post' | 'comparison';

export function HeartAssessmentFlow({ onJumpToComponent, onJumpToCirculation }: Props) {
  const [store, setStore] = useState(() => loadAdaptiveStore());
  const [view, setView] = useState<ViewMode>('overview');
  const [qIdx, setQIdx] = useState(0);
  const [picks, setPicks] = useState<Record<string, number>>({});
  const [showHint, setShowHint] = useState(false);
  const [startedAt, setStartedAt] = useState<string>('');
  const [validationError, setValidationError] = useState('');

  const preAttempt = useMemo(() => getLatestAttempt(store, 'human-heart', 'pre'), [store]);
  const postAttempt = useMemo(() => getLatestAttempt(store, 'human-heart', 'post'), [store]);
  const preSkipped = store.skippedPreTestLessons.includes('human-heart') && !preAttempt;

  const comparison = useMemo(
    () => (postAttempt ? comparePrePost(preAttempt, postAttempt, heartConcepts) : null),
    [preAttempt, postAttempt],
  );

  const mastery = useMemo(
    () => computeAllConceptMastery(heartConcepts, store.attempts),
    [store.attempts],
  );

  const recommendations = useMemo(
    () => generateRecommendations(mastery, heartConcepts, store.completedRecommendationIds),
    [mastery, store.completedRecommendationIds],
  );

  const activeQuestions: AdaptiveQuestion[] = view === 'pre' ? heartPreQuestions : heartPostQuestions;
  const activeKind: AssessmentKind = view === 'pre' ? 'pre' : 'post';

  const startAssessment = (kind: 'pre' | 'post') => {
    setView(kind);
    setQIdx(0);
    setPicks({});
    setShowHint(false);
    setValidationError('');
    setStartedAt(new Date().toISOString());
  };

  const handleSubmit = () => {
    const unanswered = activeQuestions.filter((q) => !(q.id in picks));
    if (unanswered.length > 0) {
      setValidationError(`Please answer all ${activeQuestions.length} questions (${unanswered.length} remaining).`);
      return;
    }

    const completedAt = new Date().toISOString();
    const answers: AnswerRecord[] = activeQuestions.map((q) => {
      const selectedIndex = picks[q.id];
      const correct = selectedIndex === q.answerIndex;
      if (!correct) {
        recordSessionWrongAnswer('human-heart', q.prompt);
      }
      return {
        questionId: q.id,
        conceptIds: q.conceptIds,
        difficulty: q.difficulty,
        selectedIndex,
        correct,
        timestamp: completedAt,
      };
    });

    const correctCount = answers.filter((a) => a.correct).length;
    const attempt: AssessmentAttempt = {
      attemptId: `att-${activeKind}-${Date.now()}`,
      lessonId: 'human-heart',
      kind: activeKind,
      answers,
      correctCount,
      totalQuestions: answers.length,
      scorePercent: Math.round((correctCount / answers.length) * 100),
      startedAt: startedAt || completedAt,
      completedAt,
    };

    const nextStore = recordAssessmentAttempt(attempt, 'Human Heart Anatomy', heartConcepts);
    setStore(nextStore);
    setValidationError('');
    setView(activeKind === 'post' ? 'comparison' : 'overview');
  };

  const handleSkipPre = () => {
    setStore(markPreTestSkipped('human-heart'));
  };

  if (view === 'pre' || view === 'post') {
    const q = activeQuestions[qIdx];
    const picked = picks[q.id];
    const answeredCount = activeQuestions.filter((x) => x.id in picks).length;
    const progressPct = Math.round(((qIdx + 1) / activeQuestions.length) * 100);

    return (
      <section className="ls-card p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="ls-pill bg-indigo-50 text-indigo-700 border border-indigo-200">
              {view === 'pre' ? 'Pre-Assessment (Diagnostic)' : 'Post-Assessment (Comparable)'}
            </span>
            <h2 className="mt-2 text-lg font-extrabold text-slate-900">
              Question {qIdx + 1} of {activeQuestions.length}
            </h2>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span className="rounded-md bg-slate-100 px-2 py-0.5 font-semibold uppercase">
              {q.difficulty}
            </span>
            <span>{answeredCount}/{activeQuestions.length} answered</span>
            <button
              type="button"
              onClick={() => setView('overview')}
              className="ml-2 font-semibold text-slate-500 hover:text-slate-800"
            >
              Exit
            </button>
          </div>
        </div>

        <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-indigo-600 transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <div className="mt-5 rounded-2xl border border-slate-100 bg-slate-50/70 p-5">
          <div className="flex flex-wrap gap-1.5">
            {q.conceptIds.map((cid) => (
              <span
                key={cid}
                className="rounded-md bg-indigo-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-indigo-700"
              >
                {getConceptById(cid)?.name ?? cid}
              </span>
            ))}
          </div>

          <p className="mt-2.5 text-base font-bold text-slate-900">{q.prompt}</p>

          <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
            {q.options.map((opt, idx) => {
              const selected = picked === idx;
              return (
                <button
                  key={opt}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => {
                    setPicks((p) => ({ ...p, [q.id]: idx }));
                    setValidationError('');
                  }}
                  className={`rounded-xl border px-4 py-3 text-left text-sm font-semibold transition ${
                    selected
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-950 ring-1 ring-indigo-600/30'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-indigo-300'
                  }`}
                >
                  {opt}
                </button>
              );
            })}
          </div>

          {q.hint && (
            <div className="mt-4">
              <button
                type="button"
                onClick={() => setShowHint((h) => !h)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 hover:text-amber-900"
              >
                <Lightbulb size={13} />
                {showHint ? 'Hide hint' : 'Need a hint?'}
              </button>
              {showHint && (
                <p className="mt-1.5 rounded-lg bg-amber-50 p-2.5 text-xs text-amber-900 border border-amber-200/70">
                  {q.hint}
                </p>
              )}
            </div>
          )}
        </div>

        {validationError && (
          <p role="alert" className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-800">
            {validationError}
          </p>
        )}

        <div className="mt-5 flex items-center justify-between gap-3">
          <button
            type="button"
            disabled={qIdx === 0}
            onClick={() => {
              setQIdx((i) => Math.max(0, i - 1));
              setShowHint(false);
            }}
            className="ls-btn-secondary"
          >
            <ArrowLeft size={14} />
            Previous
          </button>

          {qIdx < activeQuestions.length - 1 ? (
            <button
              type="button"
              onClick={() => {
                setQIdx((i) => Math.min(activeQuestions.length - 1, i + 1));
                setShowHint(false);
              }}
              className="ls-btn-primary"
            >
              Next
              <ArrowRight size={14} />
            </button>
          ) : (
            <button type="button" onClick={handleSubmit} className="ls-btn-primary">
              <ClipboardCheck size={15} />
              Submit {view === 'pre' ? 'Pre-Assessment' : 'Post-Assessment'}
            </button>
          )}
        </div>
      </section>
    );
  }

  if (view === 'comparison' && comparison && postAttempt) {
    const delta = comparison.percentagePointChange;
    const sign = delta !== null && delta >= 0 ? '+' : '';
    return (
      <section className="ls-card space-y-5 p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <span className="ls-pill bg-emerald-50 text-emerald-700 border border-emerald-200">
              Assessment comparison
            </span>
            <h2 className="mt-2 text-2xl font-extrabold text-slate-900">
              Your Human Heart Results
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Measured strictly from actual saved attempts. Percentage-point change = Post % − Pre %.
            </p>
          </div>
          <div className="flex gap-2">
            <Link to="/analytics" className="ls-btn-secondary !py-2 text-xs">
              <BarChart3 size={14} />
              Full Analytics
            </Link>
            <button
              type="button"
              onClick={() => setView('overview')}
              className="ls-btn-primary !py-2 text-xs"
            >
              Done
            </button>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs font-semibold text-slate-500">Pre-Test Baseline</p>
            <p className="mt-1 text-2xl font-extrabold text-slate-900">
              {comparison.hasValidPreTest ? `${comparison.preScorePercent}%` : 'No baseline'}
            </p>
            <p className="text-[11px] text-slate-500">
              {comparison.hasValidPreTest
                ? `${comparison.preCorrect}/${comparison.preTotal} correct`
                : 'Pre-assessment was skipped'}
            </p>
          </div>

          <div className="rounded-2xl border border-indigo-200 bg-indigo-50/70 p-4">
            <p className="text-xs font-semibold text-indigo-700">Post-Test Score</p>
            <p className="mt-1 text-2xl font-extrabold text-indigo-950">
              {comparison.postScorePercent}%
            </p>
            <p className="text-[11px] text-indigo-700">
              {comparison.postCorrect}/{comparison.postTotal} correct
            </p>
          </div>

          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4">
            <p className="flex items-center gap-1 text-xs font-semibold text-emerald-700">
              <TrendingUp size={13} />
              Learning Change
            </p>
            <p className="mt-1 text-2xl font-extrabold text-emerald-950">
              {delta !== null ? `${sign}${delta} pp` : '—'}
            </p>
            <p className="text-[11px] text-emerald-700">
              {delta !== null ? 'Percentage points' : 'Not computed without pre-test'}
            </p>
          </div>
        </div>

        {/* Post-test explanations */}
        <div>
          <h3 className="text-sm font-extrabold text-slate-900">Post-test answer review</h3>
          <div className="mt-2.5 space-y-2">
            {heartPostQuestions.map((q) => {
              const rec = postAttempt.answers.find((a) => a.questionId === q.id);
              const ok = rec?.correct;
              return (
                <div
                  key={q.id}
                  className={`rounded-xl border p-3 text-xs ${
                    ok ? 'border-emerald-200 bg-emerald-50/40' : 'border-amber-200 bg-amber-50/40'
                  }`}
                >
                  <div className="flex items-start gap-2 font-bold text-slate-900">
                    {ok ? (
                      <CheckCircle2 size={14} className="mt-0.5 shrink-0 text-emerald-600" />
                    ) : (
                      <XCircle size={14} className="mt-0.5 shrink-0 text-amber-600" />
                    )}
                    <span>{q.prompt}</span>
                  </div>
                  <p className="mt-1 pl-5 text-slate-600">{q.explanation}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Evidence-based recommendations */}
        {recommendations.length > 0 && (
          <div>
            <h3 className="text-sm font-extrabold text-slate-900">Recommended next steps</h3>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              {recommendations.slice(0, 4).map((rec) => (
                <div
                  key={rec.id}
                  className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-3 text-xs"
                >
                  <div>
                    <span
                      className={`inline-block rounded px-1.5 py-0.5 text-[9px] font-bold uppercase ${
                        rec.priority === 'high'
                          ? 'bg-rose-100 text-rose-800'
                          : rec.priority === 'medium'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {rec.priority} priority
                    </span>
                    <p className="mt-1 font-bold text-slate-900">{rec.conceptName}</p>
                    <p className="mt-0.5 text-slate-600">{rec.reason}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (rec.targetSection === 'circulation' && onJumpToCirculation) {
                        onJumpToCirculation();
                      } else if (rec.targetComponentId && onJumpToComponent) {
                        onJumpToComponent(rec.targetComponentId);
                      }
                      setView('overview');
                    }}
                    className="mt-2 inline-flex items-center gap-1 font-bold text-indigo-700 hover:underline"
                  >
                    {rec.actionLabel}
                    <ArrowRight size={12} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    );
  }

  return (
    <section className="ls-card p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="ls-pill bg-indigo-50 text-indigo-700 border border-indigo-200">
            <Sparkles size={11} />
            Adaptive Evaluation Flow
          </span>
          <h2 className="mt-2 text-lg font-extrabold text-slate-900">
            Pre-Test → Interactive Lesson → Post-Test → Comparison
          </h2>
          <p className="mt-1 text-xs text-slate-600">
            Uses two separate 6-question sets matched to the same learning objectives to measure real percentage-point change.
          </p>
        </div>

        <Link to="/analytics" className="ls-btn-secondary !py-2 text-xs">
          <BarChart3 size={14} />
          View Mastery Analytics
        </Link>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        {/* Step 1: Pre-Test */}
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            1. Diagnostic Pre-Test
          </p>
          <p className="mt-1 text-sm font-bold text-slate-900">
            {preAttempt
              ? `Completed: ${preAttempt.scorePercent}% (${preAttempt.correctCount}/${preAttempt.totalQuestions})`
              : preSkipped
                ? 'Skipped (no baseline)'
                : 'Not started'}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => startAssessment('pre')}
              className="ls-btn-secondary !px-3 !py-1.5 text-xs"
            >
              {preAttempt ? 'Retake Pre-Test' : 'Start Pre-Test'}
            </button>
            {!preAttempt && !preSkipped && (
              <button
                type="button"
                onClick={handleSkipPre}
                className="px-2 py-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800"
              >
                Skip
              </button>
            )}
          </div>
        </div>

        {/* Step 2: Post-Test */}
        <div className="rounded-xl border border-indigo-200 bg-indigo-50/50 p-4">
          <p className="text-[10px] font-bold uppercase tracking-wider text-indigo-600">
            2. Comparable Post-Test
          </p>
          <p className="mt-1 text-sm font-bold text-slate-900">
            {postAttempt
              ? `Completed: ${postAttempt.scorePercent}% (${postAttempt.correctCount}/${postAttempt.totalQuestions})`
              : 'Ready after exploring 3D'}
          </p>
          <button
            type="button"
            onClick={() => startAssessment('post')}
            className="ls-btn-primary mt-3 !px-3 !py-1.5 text-xs"
          >
            {postAttempt ? 'Retake Post-Test' : 'Start Post-Test'}
          </button>
        </div>

        {/* Step 3: Comparison */}
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4">
          <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
            3. Gain Comparison
          </p>
          <p className="mt-1 text-sm font-bold text-slate-900">
            {comparison
              ? comparison.hasValidPreTest
                ? `${(comparison.percentagePointChange ?? 0) >= 0 ? '+' : ''}${comparison.percentagePointChange} percentage points`
                : `Post: ${comparison.postScorePercent}% (no baseline)`
              : 'Complete Post-Test first'}
          </p>
          <button
            type="button"
            disabled={!comparison}
            onClick={() => setView('comparison')}
            className="ls-btn-secondary mt-3 !px-3 !py-1.5 text-xs"
          >
            View Comparison
          </button>
        </div>
      </div>
    </section>
  );
}
