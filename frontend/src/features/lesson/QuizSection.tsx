import { useState } from 'react';
import { CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import type { Lesson } from '../../types';
import { saveLessonScore } from '../../lib/storage';
import { recordSessionWrongAnswer } from '../../components/TutorConversation';

export function QuizSection({ lesson }: { lesson: Lesson }) {
  const [picks, setPicks] = useState<Record<number, number>>({});

  const answeredCount = Object.keys(picks).length;
  const allDone = answeredCount === lesson.quiz.length;
  const score = lesson.quiz.filter((x, n) => picks[n] === x.answer).length;

  const handlePick = (qIndex: number, optIndex: number) => {
    if (qIndex in picks) return;
    const question = lesson.quiz[qIndex];
    if (optIndex !== question.answer) {
      recordSessionWrongAnswer(lesson.id, question.q);
    }
    const next = { ...picks, [qIndex]: optIndex };
    setPicks(next);
    if (Object.keys(next).length === lesson.quiz.length) {
      const nextScore = lesson.quiz.filter((x, n) => next[n] === x.answer).length;
      saveLessonScore(lesson.id, lesson.title, nextScore, lesson.quiz.length);
    }
  };

  return (
    <section className="ls-card p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-extrabold text-slate-900">Quick check</h2>
          <p className="text-xs text-slate-500">Test your understanding and save your progress locally.</p>
        </div>
        {allDone && (
          <div className="flex items-center gap-2">
            <span className="ls-pill bg-emerald-50 text-emerald-700 border border-emerald-200">
              Score {score}/{lesson.quiz.length}
            </span>
            <button
              type="button"
              onClick={() => setPicks({})}
              className="inline-flex items-center gap-1 rounded-full border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              <RotateCcw size={12} />
              Retry
            </button>
          </div>
        )}
      </div>

      <div className="mt-4 space-y-5">
        {lesson.quiz.map((q, i) => {
          const picked = picks[i];
          const isAnswered = i in picks;
          const isCorrect = picked === q.answer;
          return (
            <div key={q.id} className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
              {q.concept && (
                <span className="mb-1.5 inline-block text-[10px] font-bold uppercase tracking-wider text-indigo-600">
                  Concept: {q.concept}
                </span>
              )}
              <p className="text-sm font-bold text-slate-900">{q.q}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {q.options.map((opt, j) => {
                  const chosen = picked === j;
                  let style =
                    'border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:bg-indigo-50/40';
                  if (isAnswered) {
                    if (j === q.answer) style = 'border-emerald-500 bg-emerald-50 text-emerald-900';
                    else if (chosen) style = 'border-rose-400 bg-rose-50 text-rose-900';
                    else style = 'border-slate-200 bg-slate-100 text-slate-400';
                  }
                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={isAnswered}
                      onClick={() => handlePick(i, j)}
                      className={`rounded-xl border px-4 py-2 text-sm font-semibold transition ${style}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>

              {isAnswered && (
                <div
                  role="status"
                  className={`mt-3 flex items-start gap-2 rounded-lg p-3 text-xs font-medium ${
                    isCorrect
                      ? 'bg-emerald-100/70 text-emerald-900'
                      : 'bg-amber-100/70 text-amber-900'
                  }`}
                >
                  {isCorrect ? (
                    <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-emerald-700" />
                  ) : (
                    <XCircle size={15} className="mt-0.5 shrink-0 text-amber-700" />
                  )}
                  <span>
                    <strong>{isCorrect ? 'Correct. ' : 'Not quite. '}</strong>
                    {q.why}
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
