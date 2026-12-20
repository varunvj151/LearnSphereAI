import { useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Eye, Target, XCircle } from 'lucide-react';
import { guidedHeartLessons } from '../../data/heartLab2';

interface Props {
  completedLessonIds: string[];
  onMarkComplete: (lessonId: string) => void;
  onShowIn3D: (focusIds: string[], hideIds?: string[]) => void;
}

export function HeartGuidedTab({ completedLessonIds, onMarkComplete, onShowIn3D }: Props) {
  const [index, setIndex] = useState(0);
  const [depth, setDepth] = useState<'simple' | 'advanced'>('simple');
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);

  const lesson = guidedHeartLessons[index];
  const isDone = completedLessonIds.includes(lesson.id);
  const isCorrect = selectedOpt === lesson.checkQuestion.answerIndex;

  const goTo = (nextIdx: number) => {
    setIndex(Math.max(0, Math.min(guidedHeartLessons.length - 1, nextIdx)));
    setSelectedOpt(null);
  };

  return (
    <div className="grid gap-4 lg:grid-cols-12">
      {/* Lesson Rail */}
      <aside className="ls-card max-h-[520px] overflow-y-auto p-3 lg:col-span-4">
        <p className="px-2 pb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
          10 Progressive Lessons ({completedLessonIds.length}/10 done)
        </p>
        <ul className="space-y-1">
          {guidedHeartLessons.map((item, idx) => {
            const active = idx === index;
            const done = completedLessonIds.includes(item.id);
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => goTo(idx)}
                  className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs font-semibold transition ${
                    active ? 'bg-indigo-600 text-white' : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                        active ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {item.order}
                    </span>
                    <span className="truncate">{item.title}</span>
                  </span>
                  {done && (
                    <CheckCircle2
                      size={14}
                      className={`shrink-0 ${active ? 'text-emerald-200' : 'text-emerald-600'}`}
                    />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </aside>

      {/* Active Lesson Content */}
      <section className="ls-card flex flex-col justify-between gap-5 p-5 sm:p-6 lg:col-span-8">
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="ls-pill bg-indigo-50 text-indigo-700 border border-indigo-200">
              Lesson {lesson.order} of {guidedHeartLessons.length}
            </span>

            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-[11px] font-bold">
              <button
                type="button"
                onClick={() => setDepth('simple')}
                className={`rounded-md px-2.5 py-1 transition ${
                  depth === 'simple' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-500'
                }`}
              >
                Beginner
              </button>
              <button
                type="button"
                onClick={() => setDepth('advanced')}
                className={`rounded-md px-2.5 py-1 transition ${
                  depth === 'advanced' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-500'
                }`}
              >
                Advanced
              </button>
            </div>
          </div>

          <h2 className="text-2xl font-extrabold text-slate-900">{lesson.title}</h2>

          <div className="flex items-start gap-2 rounded-xl bg-slate-50 p-3 text-xs text-slate-700">
            <Target size={15} className="mt-0.5 shrink-0 text-indigo-600" />
            <span>
              <strong>Objective:</strong> {lesson.objective}
            </span>
          </div>

          <p className="text-sm leading-relaxed text-slate-800">
            {depth === 'simple' ? lesson.simpleText : lesson.advancedText}
          </p>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-indigo-100 bg-indigo-50/50 p-3.5 text-xs">
            <span className="text-indigo-950">
              <strong>3D Activity:</strong> {lesson.interactionPrompt}
            </span>
            <button
              type="button"
              onClick={() => onShowIn3D(lesson.focusComponentIds, lesson.hideMeshIds)}
              className="ls-btn-primary !px-3 !py-1.5 text-xs shrink-0"
            >
              <Eye size={13} />
              Show in 3D
            </button>
          </div>

          {/* Inline Knowledge Check */}
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Knowledge check
            </p>
            <p className="mt-1 text-sm font-bold text-slate-900">{lesson.checkQuestion.prompt}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {lesson.checkQuestion.options.map((opt, j) => {
                const picked = selectedOpt === j;
                const answered = selectedOpt !== null;
                let cls = 'border-slate-200 bg-white text-slate-700 hover:border-indigo-300';
                if (answered) {
                  if (j === lesson.checkQuestion.answerIndex) cls = 'border-emerald-500 bg-emerald-50 text-emerald-900';
                  else if (picked) cls = 'border-rose-400 bg-rose-50 text-rose-900';
                  else cls = 'border-slate-200 bg-slate-50 text-slate-400';
                }
                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={answered}
                    onClick={() => {
                      setSelectedOpt(j);
                      if (j === lesson.checkQuestion.answerIndex) onMarkComplete(lesson.id);
                    }}
                    className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${cls}`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
            {selectedOpt !== null && (
              <p
                role="status"
                className={`mt-3 flex items-start gap-1.5 rounded-lg p-2.5 text-xs font-medium ${
                  isCorrect ? 'bg-emerald-50 text-emerald-900' : 'bg-amber-50 text-amber-900'
                }`}
              >
                {isCorrect ? (
                  <CheckCircle2 size={14} className="mt-0.5 shrink-0 text-emerald-600" />
                ) : (
                  <XCircle size={14} className="mt-0.5 shrink-0 text-amber-600" />
                )}
                <span>
                  <strong>{isCorrect ? 'Correct! ' : 'Try reviewing: '}</strong>
                  {lesson.checkQuestion.explanation}
                </span>
              </p>
            )}
          </div>
        </div>

        {/* Navigation Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4">
          <button
            type="button"
            disabled={index === 0}
            onClick={() => goTo(index - 1)}
            className="ls-btn-secondary !py-2 text-xs"
          >
            <ArrowLeft size={14} />
            Previous
          </button>

          <button
            type="button"
            onClick={() => onMarkComplete(lesson.id)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition ${
              isDone
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <CheckCircle2 size={14} />
            {isDone ? 'Completed' : 'Mark complete'}
          </button>

          <button
            type="button"
            disabled={index === guidedHeartLessons.length - 1}
            onClick={() => goTo(index + 1)}
            className="ls-btn-primary !py-2 text-xs"
          >
            Next
            <ArrowRight size={14} />
          </button>
        </div>
      </section>
    </div>
  );
}
