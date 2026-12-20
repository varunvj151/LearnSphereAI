import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Bot,
  Briefcase,
  CheckCircle2,
  Clock,
  Compass,
  Flame,
  GraduationCap,
  History,
  Pencil,
  ScanLine,
  Search,
  Sparkles,
  Target,
  TrendingUp,
} from 'lucide-react';
import { getLessonById, getUniqueSubjects, lessons, pathways, workflowSteps } from '../../data/lessons';
import { getDashboardSnapshot, getLearnerProfile, setGoal as saveGoal, setPath as savePath } from '../../lib/storage';
import { useI18n } from '../../i18n/I18nContext';
import type { PathwayId } from '../../types';
import { LessonCard } from '../../components/LessonCard';

const pathwayIcons = {
  sparkles: Sparkles,
  book: BookOpen,
  graduation: GraduationCap,
  briefcase: Briefcase,
  compass: Compass,
};

function formatRelativeTime(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const min = Math.floor(diffMs / 60000);
  if (min < 1) return 'Just now';
  if (min < 60) return `${min}m ago`;
  const hrs = Math.floor(min / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export function DashboardPage() {
  const { t } = useI18n();
  const [snapshot, setSnapshot] = useState(() => getDashboardSnapshot());
  const profile = useMemo(() => getLearnerProfile(), []);
  const [term, setTerm] = useState('');
  const [editingGoal, setEditingGoal] = useState(false);
  const [goalDraft, setGoalDraft] = useState(snapshot.goal);

  const handleSelectPath = (id: PathwayId) => {
    savePath(id);
    setSnapshot(getDashboardSnapshot());
  };

  const handleSaveGoal = () => {
    saveGoal(goalDraft);
    setEditingGoal(false);
    setSnapshot(getDashboardSnapshot());
  };

  const continueLesson = useMemo(() => {
    if (snapshot.lastLessonId) {
      const last = getLessonById(snapshot.lastLessonId);
      if (last) return last;
    }
    if (snapshot.path) {
      const match = lessons.find((l) => l.path === snapshot.path && !(l.id in snapshot.progress));
      if (match) return match;
    }
    return lessons.find((l) => l.model) ?? lessons[0];
  }, [snapshot.lastLessonId, snapshot.path, snapshot.progress]);

  const recommendedLessons = useMemo(() => {
    const q = term.trim().toLowerCase();
    if (q) {
      return lessons.filter((l) =>
        `${l.title} ${l.subject} ${l.intro} ${l.concepts.join(' ')}`.toLowerCase().includes(q),
      );
    }
    const prioritized = [...lessons].sort((a, b) => {
      const aPath = a.path === snapshot.path ? 0 : 1;
      const bPath = b.path === snapshot.path ? 0 : 1;
      if (aPath !== bPath) return aPath - bPath;
      const aDone = a.id in snapshot.progress ? 1 : 0;
      const bDone = b.id in snapshot.progress ? 1 : 0;
      return aDone - bDone;
    });
    return prioritized.slice(0, 4);
  }, [snapshot.path, snapshot.progress, term]);

  const upcomingRevision = useMemo(() => {
    return lessons.filter((l) => {
      if (!(l.id in snapshot.progress)) return false;
      return snapshot.progress[l.id] < l.quiz.length;
    });
  }, [snapshot.progress]);

  const subjects = useMemo(() => getUniqueSubjects(), []);
  const activePathMeta = snapshot.path ? pathways[snapshot.path] : null;
  const completionPct = Math.round((snapshot.completedCount / snapshot.totalLessons) * 100);

  return (
    <div className="ls-animate-in space-y-6">
      {/* Onboarding Prompt (non-blocking for new learners) */}
      {!profile.onboardingCompleted && (
        <div className="ls-card flex flex-wrap items-center justify-between gap-3 border-indigo-200 bg-indigo-50/70 px-5 py-3.5">
          <div>
            <p className="text-sm font-extrabold text-indigo-950">{t('onboardingBannerTitle')}</p>
            <p className="text-xs text-indigo-800/80">{t('onboardingBannerBody')}</p>
          </div>
          <Link to="/onboarding" className="ls-btn-primary !py-2 text-xs">
            {t('onboardingBannerCta')}
            <ArrowRight size={13} />
          </Link>
        </div>
      )}

      {/* Hero / Welcome Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-violet-950 p-6 text-white shadow-lg sm:p-8">
        <div
          className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-indigo-500/20 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-20 left-1/3 h-56 w-56 rounded-full bg-violet-500/20 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative grid gap-6 lg:grid-cols-3 lg:items-center">
          <div className="lg:col-span-2">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold text-indigo-100 backdrop-blur-sm">
              <Sparkles size={13} />
              {activePathMeta ? activePathMeta.label : t('heroChoosePath')}
            </div>
            <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
              {profile.displayName
                ? `${t('heroTitleNamed')}, ${profile.displayName}`
                : activePathMeta
                  ? t('heroTitleBack')
                  : t('heroTitleNew')}
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-indigo-100/85 sm:text-base">
              {t('heroSubtitle')}
            </p>

            {/* Editable Goal */}
            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              {editingGoal ? (
                <div className="flex w-full max-w-md items-center gap-2">
                  <input
                    aria-label="Current learning goal"
                    value={goalDraft}
                    onChange={(e) => setGoalDraft(e.target.value)}
                    placeholder="e.g., Master Human Heart anatomy"
                    className="flex-1 rounded-xl border border-white/25 bg-white/10 px-3.5 py-2 text-sm text-white placeholder-indigo-200/70 outline-none focus:border-white"
                  />
                  <button
                    type="button"
                    onClick={handleSaveGoal}
                    className="rounded-xl bg-white px-3.5 py-2 text-xs font-bold text-indigo-900 hover:bg-indigo-50"
                  >
                    Save
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingGoal(false)}
                    className="rounded-xl px-2.5 py-2 text-xs font-semibold text-indigo-200 hover:text-white"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setGoalDraft(snapshot.goal);
                    setEditingGoal(true);
                  }}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-white/20"
                >
                  <Target size={14} className="text-amber-300" />
                  <span>
                    {snapshot.goal ? `${t('goalPrefix')}: ${snapshot.goal}` : t('goalSet')}
                  </span>
                  <Pencil size={12} className="opacity-75" />
                </button>
              )}
            </div>
          </div>

          {/* Live Stats Strip */}
          <div className="grid grid-cols-3 gap-2.5 lg:grid-cols-1 lg:gap-3">
            <div className="rounded-2xl border border-white/10 bg-white/10 p-3.5 backdrop-blur-sm">
              <div className="flex items-center gap-2 text-xs font-medium text-indigo-200">
                <Flame size={14} className="text-amber-300" />
                {t('statStreak')}
              </div>
              <p className="mt-1 text-xl font-extrabold">
                {snapshot.streakDays} {snapshot.streakDays === 1 ? 'day' : 'days'}
              </p>
              <p className="text-[11px] text-indigo-200/80">
                {snapshot.activeDaysCount === 0
                  ? t('statStartToday')
                  : `${snapshot.activeDaysCount} active day${snapshot.activeDaysCount === 1 ? '' : 's'}`}
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/10 p-3.5 backdrop-blur-sm">
              <div className="flex items-center gap-2 text-xs font-medium text-indigo-200">
                <CheckCircle2 size={14} className="text-emerald-300" />
                {t('statCompleted')}
              </div>
              <p className="mt-1 text-xl font-extrabold">
                {snapshot.completedCount}/{snapshot.totalLessons}
              </p>
              <p className="text-[11px] text-indigo-200/80">{completionPct}%</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/10 p-3.5 backdrop-blur-sm">
              <div className="flex items-center gap-2 text-xs font-medium text-indigo-200">
                <TrendingUp size={14} className="text-sky-300" />
                {t('statAccuracy')}
              </div>
              <p className="mt-1 text-xl font-extrabold">
                {snapshot.accuracyPercent !== null ? `${snapshot.accuracyPercent}%` : '—'}
              </p>
              <p className="text-[11px] text-indigo-200/80">
                {snapshot.quizQuestionTotal > 0
                  ? `${snapshot.quizCorrectTotal}/${snapshot.quizQuestionTotal}`
                  : t('statNoQuizzes')}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Core Learning Workflow */}
      <section className="ls-card overflow-x-auto px-4 py-3.5" aria-label="Learning workflow">
        <div className="flex min-w-max items-center justify-between gap-2">
          {workflowSteps.map((step, i) => (
            <div key={step.key} className="flex items-center gap-2">
              <div className="flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-1.5">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-indigo-100 text-[10px] font-bold text-indigo-700">
                  {i + 1}
                </span>
                <div className="leading-tight">
                  <div className="text-xs font-bold text-slate-800">{step.label}</div>
                  <div className="text-[10px] text-slate-500">{step.detail}</div>
                </div>
              </div>
              {i < workflowSteps.length - 1 && (
                <ArrowRight size={13} className="shrink-0 text-slate-300" />
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Pathway Selector */}
      <section>
        <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">{t('pathwaysHeading')}</h2>
            <p className="text-xs text-slate-500">{t('pathwaysSub')}</p>
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {(Object.keys(pathways) as PathwayId[]).map((id) => {
            const meta = pathways[id];
            const Icon = pathwayIcons[meta.iconName];
            const active = snapshot.path === id;
            return (
              <button
                key={id}
                type="button"
                aria-pressed={active}
                onClick={() => handleSelectPath(id)}
                className={`rounded-2xl border p-4 text-left transition-all ${
                  active
                    ? 'border-indigo-500 bg-indigo-50/70 shadow-sm ring-1 ring-indigo-500/30'
                    : 'border-slate-200/80 bg-white hover:border-indigo-200 hover:bg-slate-50/60'
                }`}
              >
                <div
                  className={`flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br text-white ${meta.accent}`}
                >
                  <Icon size={17} />
                </div>
                <p className="mt-3 text-sm font-bold text-slate-900">{meta.label}</p>
                <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-slate-500">
                  {meta.description}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Continue Learning + Quick Shortcuts */}
      <section className="grid gap-4 lg:grid-cols-3">
        <div className="ls-card flex flex-col justify-between p-5 lg:col-span-2">
          <div className="flex items-start justify-between gap-4">
            <div>
              <span className="ls-pill bg-indigo-50 text-indigo-700 border border-indigo-200">
                Continue learning
              </span>
              <h2 className="mt-3 text-2xl font-extrabold text-slate-900">
                {continueLesson.title}
              </h2>
              <p className="mt-1 text-sm text-slate-600">{continueLesson.intro}</p>
              <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                <span className="font-semibold text-slate-700">{continueLesson.subject}</span>
                <span className="inline-flex items-center gap-1">
                  <Clock size={13} />
                  {continueLesson.durationMinutes} min
                </span>
                {continueLesson.model && (
                  <span className="font-semibold text-violet-700">Includes 3D model</span>
                )}
              </div>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Link to={`/lesson/${continueLesson.id}`} className="ls-btn-primary">
              {continueLesson.id in snapshot.progress ? 'Review lesson' : 'Start lesson'}
              <ArrowRight size={15} />
            </Link>
            <Link to="/explore" className="ls-btn-secondary">
              View all {lessons.length} lessons
            </Link>
          </div>
        </div>

        {/* AI Tutor & Scan-to-Learn Shortcuts */}
        <div className="flex flex-col gap-3">
          <Link
            to={`/lesson/${continueLesson.id}#tutor`}
            className="ls-card-interactive flex flex-1 items-center gap-4 p-4"
          >
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-100 text-indigo-700">
              <Bot size={21} />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="text-sm font-bold text-slate-900">AI Tutor Shortcut</h3>
              <p className="mt-0.5 text-xs text-slate-500">
                Ask contextual questions inside {continueLesson.title}.
              </p>
            </div>
            <ArrowRight size={16} className="shrink-0 text-slate-400" />
          </Link>

          <Link to="/scan" className="ls-card-interactive flex flex-1 items-center gap-4 p-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
              <ScanLine size={21} />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <h3 className="text-sm font-bold text-slate-900">Scan-to-Learn AR</h3>
                <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-500">
                  Stage 5
                </span>
              </div>
              <p className="mt-0.5 text-xs text-slate-500">
                Marker-based AR camera flow with fallback view.
              </p>
            </div>
            <ArrowRight size={16} className="shrink-0 text-slate-400" />
          </Link>
        </div>
      </section>

      {/* Search + Recommended Lessons */}
      <section>
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">
              {term.trim() ? t('searchResultsHeading') : t('recommendedHeading')}
            </h2>
            <p className="text-xs text-slate-500">
              {term.trim()
                ? `Filtering across titles, subjects, and concepts`
                : activePathMeta
                  ? `Prioritizing ${activePathMeta.label} lessons you haven’t completed yet`
                  : 'Showing interactive lessons across all pathways'}
            </p>
          </div>
          <label className="flex w-full items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 shadow-sm focus-within:border-indigo-400 sm:w-72">
            <Search size={16} className="shrink-0 text-slate-400" />
            <input
              aria-label="Search lessons"
              className="w-full bg-transparent text-sm text-slate-800 placeholder-slate-400 outline-none"
              placeholder={t('searchPlaceholder')}
              value={term}
              onChange={(e) => setTerm(e.target.value)}
            />
          </label>
        </div>

        {recommendedLessons.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2">
            {recommendedLessons.map((lesson) => (
              <LessonCard
                key={lesson.id}
                lesson={lesson}
                score={snapshot.progress[lesson.id]}
              />
            ))}
          </div>
        ) : (
          <div className="ls-card p-8 text-center">
            <p className="text-sm font-semibold text-slate-800">No lessons match “{term}”.</p>
            <p className="mt-1 text-xs text-slate-500">Try a different keyword or browse all lessons.</p>
            <button
              type="button"
              onClick={() => setTerm('')}
              className="ls-btn-secondary mt-4"
            >
              Clear search
            </button>
          </div>
        )}
      </section>

      {/* Mastery Overview, Upcoming Revision, Recent Activity */}
      <section className="grid gap-4 lg:grid-cols-3">
        {/* Mastery Overview (Real local data) */}
        <div className="ls-card p-5">
          <h3 className="text-sm font-extrabold text-slate-900">Mastery overview</h3>
          <p className="mt-0.5 text-xs text-slate-500">Calculated from your stored quiz attempts</p>

          <div className="mt-4 space-y-3">
            <div>
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-slate-600">Lessons completed</span>
                <span className="text-slate-900">{completionPct}%</span>
              </div>
              <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-indigo-600 transition-all duration-300"
                  style={{ width: `${completionPct}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-slate-600">Quiz accuracy</span>
                <span className="text-slate-900">
                  {snapshot.accuracyPercent !== null ? `${snapshot.accuracyPercent}%` : 'No data yet'}
                </span>
              </div>
              <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                  style={{ width: `${snapshot.accuracyPercent ?? 0}%` }}
                />
              </div>
            </div>
          </div>

          <div className="mt-4 rounded-xl bg-slate-50 p-3 text-[11px] leading-relaxed text-slate-600">
            <strong>Honest metric note:</strong> This shows actual local progress only. Concept-level adaptive mastery arrives in Stage 4.
          </div>
        </div>

        {/* Upcoming Revision & Subjects */}
        <div className="ls-card p-5">
          <h3 className="text-sm font-extrabold text-slate-900">Upcoming revision</h3>
          <p className="mt-0.5 text-xs text-slate-500">Lessons where you can improve your quiz score</p>

          {upcomingRevision.length > 0 ? (
            <ul className="mt-4 space-y-2">
              {upcomingRevision.map((l) => (
                <li key={l.id}>
                  <Link
                    to={`/lesson/${l.id}`}
                    className="flex items-center justify-between rounded-xl border border-amber-200/80 bg-amber-50/50 px-3 py-2 text-xs font-semibold text-amber-900 hover:bg-amber-50"
                  >
                    <span>{l.title}</span>
                    <span>
                      {snapshot.progress[l.id]}/{l.quiz.length}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-4 rounded-xl border border-dashed border-slate-200 p-4 text-center text-xs text-slate-500">
              {snapshot.completedCount === 0
                ? 'Complete a quiz to see targeted revision items here.'
                : 'Great job — no missed quiz questions right now!'}
            </div>
          )}

          <div className="mt-4 border-t border-slate-100 pt-3">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Subjects in catalogue
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {subjects.map((s) => (
                <Link
                  key={s}
                  to={`/explore?subject=${encodeURIComponent(s)}`}
                  className="rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-indigo-50 hover:text-indigo-700"
                >
                  {s}
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="ls-card p-5">
          <div className="flex items-center gap-2">
            <History size={15} className="text-slate-400" />
            <h3 className="text-sm font-extrabold text-slate-900">Recent activity</h3>
          </div>
          <p className="mt-0.5 text-xs text-slate-500">Your latest stored interactions</p>

          {snapshot.recentActivity.length > 0 ? (
            <ul className="mt-4 space-y-2.5">
              {snapshot.recentActivity.slice(0, 5).map((ev) => (
                <li key={ev.id} className="flex items-start justify-between gap-2 text-xs">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-slate-800">{ev.label}</p>
                    {ev.detail && <p className="truncate text-[11px] text-slate-500">{ev.detail}</p>}
                  </div>
                  <span className="shrink-0 text-[10px] font-medium text-slate-400">
                    {formatRelativeTime(ev.timestamp)}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-4 rounded-xl border border-dashed border-slate-200 p-4 text-center text-xs text-slate-500">
              No activity recorded yet. Open a lesson or select a pathway to begin.
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
