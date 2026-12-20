import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Download,
  FileJson,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { heartConcepts } from '../../adaptive/heartBank';
import {
  buildLearningReportMarkdown,
  comparePrePost,
  computeAllConceptMastery,
  generateRecommendations,
} from '../../adaptive/engine';
import { getLatestAttempt, loadAdaptiveStore, markRevisionComplete } from '../../adaptive/store';
import { getDashboardSnapshot } from '../../lib/storage';

function downloadFile(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function AnalyticsPage() {
  const [store, setStore] = useState(() => loadAdaptiveStore());
  const snapshot = useMemo(() => getDashboardSnapshot(), []);

  const heartAttempts = useMemo(
    () => store.attempts.filter((a) => a.lessonId === 'human-heart'),
    [store.attempts],
  );
  const preAttempt = useMemo(() => getLatestAttempt(store, 'human-heart', 'pre'), [store]);
  const postAttempt = useMemo(() => getLatestAttempt(store, 'human-heart', 'post'), [store]);
  const comparison = useMemo(
    () => (postAttempt ? comparePrePost(preAttempt, postAttempt, heartConcepts) : null),
    [preAttempt, postAttempt],
  );

  const masteryList = useMemo(
    () => computeAllConceptMastery(heartConcepts, heartAttempts),
    [heartAttempts],
  );
  const recommendations = useMemo(
    () => generateRecommendations(masteryList, heartConcepts, store.completedRecommendationIds),
    [masteryList, store.completedRecommendationIds],
  );

  const assessed = masteryList.filter((m) => m.status !== 'unassessed');
  const weak = masteryList.filter((m) => m.status === 'weak');
  const strong = masteryList.filter((m) => m.status === 'strong');
  const avgMastery =
    assessed.length > 0
      ? Math.round(assessed.reduce((sum, m) => sum + (m.score ?? 0), 0) / assessed.length)
      : null;

  const conceptNameMap = useMemo(
    () => new Map(heartConcepts.map((c) => [c.id, c.name])),
    [],
  );

  const revisionItems = useMemo(
    () => Object.values(store.revisionItems).sort((a, b) => a.dueAt.localeCompare(b.dueAt)),
    [store.revisionItems],
  );

  const handleDownloadMarkdown = () => {
    const md = buildLearningReportMarkdown({
      lessonTitle: 'Human Heart Anatomy',
      attempts: heartAttempts,
      comparison,
      masteryList,
      concepts: heartConcepts,
      recommendations,
    });
    downloadFile('learnsphere-learning-report.md', md, 'text/markdown');
  };

  const handleDownloadJson = () => {
    const payload = {
      generatedAt: new Date().toISOString(),
      estimator: 'heuristic-v1 (NOT Bayesian Knowledge Tracing)',
      dataSource: 'Actual localStorage records (no fabricated data)',
      attempts: heartAttempts,
      comparison,
      conceptMastery: masteryList,
      recommendations,
      revisionQueue: revisionItems,
    };
    downloadFile('learnsphere-learning-report.json', JSON.stringify(payload, null, 2), 'application/json');
  };

  const statusPill = (status: string) => {
    if (status === 'strong') return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    if (status === 'developing') return 'bg-amber-50 text-amber-800 border-amber-200';
    if (status === 'weak') return 'bg-rose-50 text-rose-800 border-rose-200';
    return 'bg-slate-100 text-slate-500 border-slate-200';
  };

  return (
    <div className="ls-animate-in space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="ls-pill bg-indigo-50 text-indigo-700 border border-indigo-200">
            <Sparkles size={11} />
            Actual stored records only
          </span>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">
            Learning Analytics &amp; Mastery
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Concept-level mastery uses the transparent <code className="rounded bg-slate-100 px-1 text-xs">heuristic-v1</code> estimator (difficulty + recency weighted, not BKT).
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleDownloadMarkdown}
            className="ls-btn-primary !py-2 text-xs"
          >
            <Download size={14} />
            Report (.md)
          </button>
          <button
            type="button"
            onClick={handleDownloadJson}
            className="ls-btn-secondary !py-2 text-xs"
          >
            <FileJson size={14} />
            Export (.json)
          </button>
        </div>
      </div>

      {/* Summary KPIs */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="ls-card p-4">
          <p className="text-xs font-semibold text-slate-500">Lessons completed</p>
          <p className="mt-1 text-2xl font-extrabold text-slate-900">
            {snapshot.completedCount}/{snapshot.totalLessons}
          </p>
          <p className="text-[11px] text-slate-500">Active days: {snapshot.activeDaysCount}</p>
        </div>
        <div className="ls-card p-4">
          <p className="text-xs font-semibold text-slate-500">Average concept mastery</p>
          <p className="mt-1 text-2xl font-extrabold text-indigo-700">
            {avgMastery !== null ? `${avgMastery}/100` : '—'}
          </p>
          <p className="text-[11px] text-slate-500">
            {assessed.length} of {heartConcepts.length} concepts assessed
          </p>
        </div>
        <div className="ls-card p-4">
          <p className="text-xs font-semibold text-slate-500">Pre → Post change</p>
          <p className="mt-1 text-2xl font-extrabold text-emerald-700">
            {comparison?.percentagePointChange !== null && comparison?.percentagePointChange !== undefined
              ? `${comparison.percentagePointChange >= 0 ? '+' : ''}${comparison.percentagePointChange} pp`
              : '—'}
          </p>
          <p className="text-[11px] text-slate-500">
            {comparison
              ? comparison.hasValidPreTest
                ? `${comparison.preScorePercent}% → ${comparison.postScorePercent}%`
                : `Post: ${comparison.postScorePercent}% (no baseline)`
              : 'Take Pre & Post in Heart Lab'}
          </p>
        </div>
        <div className="ls-card p-4">
          <p className="text-xs font-semibold text-slate-500">Weak / Strong concepts</p>
          <p className="mt-1 text-2xl font-extrabold text-slate-900">
            <span className="text-rose-600">{weak.length}</span> /{' '}
            <span className="text-emerald-600">{strong.length}</span>
          </p>
          <p className="text-[11px] text-slate-500">{heartAttempts.length} assessment attempt(s)</p>
        </div>
      </div>

      {/* Empty State CTA */}
      {heartAttempts.length === 0 && (
        <div className="ls-card border-dashed p-8 text-center">
          <TrendingUp size={28} className="mx-auto text-indigo-500" />
          <h2 className="mt-3 text-lg font-extrabold text-slate-900">No adaptive assessment data yet</h2>
          <p className="mx-auto mt-1 max-w-md text-xs text-slate-600">
            No sample or fabricated charts are shown. Take the Pre-Test and Post-Test inside the Human Heart Lab to generate real concept mastery scores and recommendations.
          </p>
          <Link to="/lesson/human-heart" className="ls-btn-primary mt-4">
            Open Human Heart Lab
            <ArrowRight size={14} />
          </Link>
        </div>
      )}

      {/* Concept Mastery Distribution */}
      <section className="ls-card p-5 sm:p-6">
        <h2 className="text-lg font-extrabold text-slate-900">Concept Mastery (Human Heart)</h2>
        <p className="mt-0.5 text-xs text-slate-500">
          Evidence count is shown separately from score so unassessed concepts are never confused with mastery.
        </p>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {masteryList.map((m) => (
            <div key={m.conceptId} className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-900">
                  {conceptNameMap.get(m.conceptId) ?? m.conceptId}
                </span>
                <span className={`ls-pill border text-[10px] ${statusPill(m.status)}`}>
                  {m.status}
                </span>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200/80">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    m.status === 'strong'
                      ? 'bg-emerald-500'
                      : m.status === 'developing'
                        ? 'bg-amber-500'
                        : m.status === 'weak'
                          ? 'bg-rose-500'
                          : 'bg-slate-300'
                  }`}
                  style={{ width: `${m.score ?? 0}%` }}
                />
              </div>
              <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-500">
                <span>Score: {m.score === null ? 'Unassessed' : `${m.score}/100`}</span>
                <span>
                  Evidence: {m.correctCount}/{m.evidenceCount} · {m.confidence} confidence
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Evidence-Based Recommendations + Revision Queue */}
      <div className="grid gap-4 lg:grid-cols-2">
        <section className="ls-card p-5">
          <h2 className="text-base font-extrabold text-slate-900">Adaptive Recommendations</h2>
          <p className="mt-0.5 text-xs text-slate-500">Generated strictly from assessment evidence</p>

          {recommendations.length > 0 ? (
            <ul className="mt-3 space-y-2.5">
              {recommendations.map((rec) => (
                <li
                  key={rec.id}
                  className="rounded-xl border border-slate-200/80 bg-white p-3 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-slate-900">{rec.conceptName}</span>
                    <span
                      className={`rounded px-1.5 py-0.5 text-[9px] font-bold uppercase ${
                        rec.priority === 'high'
                          ? 'bg-rose-100 text-rose-800'
                          : rec.priority === 'medium'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {rec.priority}
                    </span>
                  </div>
                  <p className="mt-1 text-slate-600">{rec.reason}</p>
                  <Link
                    to="/lesson/human-heart"
                    className="mt-1.5 inline-flex items-center gap-1 font-semibold text-indigo-700 hover:underline"
                  >
                    {rec.actionLabel}
                    <ArrowRight size={12} />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-xs text-slate-500">
              Complete an assessment to unlock targeted recommendations.
            </p>
          )}
        </section>

        <section className="ls-card p-5">
          <div className="flex items-center gap-2">
            <CalendarClock size={16} className="text-indigo-600" />
            <h2 className="text-base font-extrabold text-slate-900">Smart Revision Queue</h2>
          </div>
          <p className="mt-0.5 text-xs text-slate-500">
            Simple spaced-repetition policy (1d weak, 3d developing, 7–14d strong)
          </p>

          {revisionItems.length > 0 ? (
            <ul className="mt-3 space-y-2">
              {revisionItems.map((item) => (
                <li
                  key={item.conceptId}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 px-3 py-2.5 text-xs"
                >
                  <div>
                    <p className="font-bold text-slate-900">
                      {conceptNameMap.get(item.conceptId) ?? item.conceptId}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Interval: {item.intervalDays}d · Due: {new Date(item.dueAt).toLocaleDateString()}
                    </p>
                  </div>
                  {item.status === 'completed' ? (
                    <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                      <CheckCircle2 size={13} />
                      Done
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setStore(markRevisionComplete(item.conceptId, 'analytics-review'))}
                      className="rounded-lg border border-indigo-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-indigo-700 hover:bg-indigo-50"
                    >
                      Mark reviewed
                    </button>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-xs text-slate-500">
              Revision items appear automatically after your first assessment.
            </p>
          )}
        </section>
      </div>
    </div>
  );
}
