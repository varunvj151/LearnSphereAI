import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Box, Clock, ScanLine, Search, SlidersHorizontal, Sparkles } from 'lucide-react';
import { getUniqueSubjects, lessons, pathways } from '../../data/lessons';
import { visualExperiences } from '../../data/visualRegistry';
import { getProgress } from '../../lib/storage';
import type { PathwayId } from '../../types';
import { LessonCard } from '../../components/LessonCard';

export function ExplorePage() {
  const [params] = useSearchParams();
  const [term, setTerm] = useState('');
  const [selectedPath, setSelectedPath] = useState<PathwayId | 'all'>('all');
  const [selectedSubject, setSelectedSubject] = useState<string>(params.get('subject') ?? 'all');
  const progress = getProgress();
  const subjects = useMemo(() => getUniqueSubjects(), []);

  const filteredVisuals = useMemo(() => {
    const q = term.trim().toLowerCase();
    return visualExperiences.filter((v) => {
      if (selectedPath !== 'all' && v.pathway !== selectedPath) return false;
      if (q && !`${v.title} ${v.subject} ${v.shortDescription}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [selectedPath, term]);

  const filteredLessons = useMemo(() => {
    const q = term.trim().toLowerCase();
    return lessons.filter((l) => {
      if (selectedPath !== 'all' && l.path !== selectedPath) return false;
      if (selectedSubject !== 'all' && l.subject !== selectedSubject) return false;
      if (q) {
        return `${l.title} ${l.subject} ${l.intro} ${l.concepts.join(' ')}`.toLowerCase().includes(q);
      }
      return true;
    });
  }, [selectedPath, selectedSubject, term]);

  const kindBadge = (kind: string) => {
    if (kind === 'glb-3d') return 'bg-rose-50 text-rose-800 border-rose-200';
    if (kind === 'procedural-3d') return 'bg-violet-50 text-violet-800 border-violet-200';
    return 'bg-sky-50 text-sky-800 border-sky-200';
  };

  const kindLabel = (kind: string) => {
    if (kind === 'glb-3d') return 'Real GLB 3D';
    if (kind === 'procedural-3d') return 'Procedural 3D';
    return 'Interactive Sim';
  };

  return (
    <div className="ls-animate-in space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
          Visual Learning Discovery
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Explore real 3D GLB models, interactive procedural labs, algorithm visualizers, and verified AR experiences across all five pathways.
        </p>
      </div>

      {/* Filters */}
      <div className="ls-card flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
        <label className="flex flex-1 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 focus-within:border-indigo-400 focus-within:bg-white">
          <Search size={16} className="shrink-0 text-slate-400" />
          <input
            aria-label="Search visual labs and lessons"
            className="w-full bg-transparent text-sm outline-none"
            placeholder="Search models, labs, subjects, or concepts…"
            value={term}
            onChange={(e) => setTerm(e.target.value)}
          />
        </label>

        <div className="flex flex-wrap items-center gap-2">
          <SlidersHorizontal size={15} className="hidden text-slate-400 sm:block" />
          <select
            aria-label="Filter by pathway"
            value={selectedPath}
            onChange={(e) => setSelectedPath(e.target.value as PathwayId | 'all')}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 outline-none focus:border-indigo-400"
          >
            <option value="all">All pathways</option>
            {(Object.keys(pathways) as PathwayId[]).map((id) => (
              <option key={id} value={id}>
                {pathways[id].label}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by subject"
            value={selectedSubject}
            onChange={(e) => setSelectedSubject(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 outline-none focus:border-indigo-400"
          >
            <option value="all">All lesson subjects</option>
            {subjects.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* 3D & Interactive Visual Labs Gallery */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
            <Sparkles size={18} className="text-indigo-600" />
            3D Models &amp; Interactive Labs ({filteredVisuals.length})
          </h2>
          <Link to="/scan" className="text-xs font-bold text-indigo-700 hover:underline">
            Open AR Marker Gallery →
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredVisuals.map((v) => (
            <Link
              key={v.id}
              to={v.route}
              className="ls-card-interactive group flex flex-col justify-between p-5"
            >
              <div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className={`ls-pill border ${kindBadge(v.kind)}`}>
                    <Box size={11} />
                    {kindLabel(v.kind)}
                  </span>
                  {v.arSupported && (
                    <span className="ls-pill bg-emerald-50 text-emerald-800 border border-emerald-200">
                      <ScanLine size={11} />
                      AR Ready
                    </span>
                  )}
                </div>
                <p className="mt-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  {v.subject} · {v.level}
                </p>
                <h3 className="mt-1 text-base font-extrabold text-slate-900 group-hover:text-indigo-700">
                  {v.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  {v.shortDescription}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
                <span className="inline-flex items-center gap-1 text-slate-500">
                  <Clock size={12} />
                  {v.durationMinutes} min
                </span>
                <span className="inline-flex items-center gap-1 font-bold text-indigo-600">
                  Open Lab
                  <ArrowRight size={13} />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Core Pathway Lessons */}
      <section className="space-y-3">
        <h2 className="text-lg font-extrabold text-slate-900">
          Structured Pathway Lessons ({filteredLessons.length})
        </h2>
        {filteredLessons.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredLessons.map((lesson) => (
              <LessonCard key={lesson.id} lesson={lesson} score={progress[lesson.id]} />
            ))}
          </div>
        ) : (
          <div className="ls-card p-8 text-center">
            <p className="text-sm font-semibold text-slate-800">No lessons match these filters.</p>
          </div>
        )}
      </section>
    </div>
  );
}
