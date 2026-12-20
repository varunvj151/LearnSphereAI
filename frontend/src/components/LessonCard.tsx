import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Box,
  Brain,
  CheckCircle2,
  Clock,
  Code2,
  Coins,
  Globe2,
  Leaf,
} from 'lucide-react';
import type { Lesson } from '../types';
import { pathways } from '../data/lessons';

const subjectVisuals: Record<string, { bg: string; icon: typeof Globe2 }> = {
  Planets: { bg: 'bg-sky-100 text-sky-700', icon: Globe2 },
  Science: { bg: 'bg-emerald-100 text-emerald-700', icon: Leaf },
  Technology: { bg: 'bg-indigo-100 text-indigo-700', icon: Code2 },
  Finance: { bg: 'bg-amber-100 text-amber-700', icon: Coins },
  'Personal interests': { bg: 'bg-rose-100 text-rose-700', icon: Brain },
};

interface Props {
  lesson: Lesson;
  score?: number;
  compact?: boolean;
}

export function LessonCard({ lesson, score, compact = false }: Props) {
  const pathway = pathways[lesson.path];
  const visual = subjectVisuals[lesson.subject] ?? {
    bg: 'bg-slate-100 text-slate-700',
    icon: Globe2,
  };
  const Icon = visual.icon;
  const completed = score !== undefined;

  return (
    <Link
      to={`/lesson/${lesson.id}`}
      className={`ls-card-interactive group flex flex-col justify-between ${compact ? 'p-4' : 'p-5'}`}
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${visual.bg}`}>
            <Icon size={21} />
          </div>
          <div className="flex flex-wrap items-center justify-end gap-1.5">
            {lesson.model && (
              <span className="ls-pill bg-violet-50 text-violet-700 border border-violet-200">
                <Box size={11} />
                3D
              </span>
            )}
            <span className={`ls-pill ${pathway.badgeClass}`}>{pathway.shortLabel}</span>
          </div>
        </div>

        <p className="mt-3.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
          {lesson.subject} · {lesson.level}
        </p>
        <h3 className="mt-1 text-lg font-bold text-slate-900 transition-colors group-hover:text-indigo-700">
          {lesson.title}
        </h3>
        {!compact && (
          <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-slate-600">
            {lesson.intro}
          </p>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
        <div className="flex items-center gap-3 text-slate-500">
          <span className="inline-flex items-center gap-1 font-medium">
            <Clock size={13} />
            {lesson.durationMinutes} min
          </span>
          {completed ? (
            <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
              <CheckCircle2 size={13} />
              Score {score}/{lesson.quiz.length}
            </span>
          ) : (
            <span className="font-medium text-slate-400">Not started</span>
          )}
        </div>
        <span className="inline-flex items-center gap-1 font-semibold text-indigo-600 transition-transform group-hover:translate-x-0.5">
          {completed ? 'Review' : 'Open'}
          <ArrowRight size={13} />
        </span>
      </div>
    </Link>
  );
}
