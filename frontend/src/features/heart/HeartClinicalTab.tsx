import { useState } from 'react';
import { AlertTriangle, CheckCircle2, Eye, Stethoscope, XCircle } from 'lucide-react';
import { clinicalScenarios } from '../../data/heartLab2';

export function HeartClinicalTab({
  onShowStructure,
}: {
  onShowStructure: (componentId: string) => void;
}) {
  const [answers, setAnswers] = useState<Record<string, number>>({});

  return (
    <div className="space-y-4">
      <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50/75 p-4 text-xs text-amber-950">
        <AlertTriangle size={16} className="mt-0.5 shrink-0 text-amber-700" />
        <div>
          <strong>Educational scenarios only — not medical advice or a diagnostic tool.</strong> These simplified physiology cases help learners connect heart anatomy to real-world consequences.
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {clinicalScenarios.map((cs) => {
          const picked = answers[cs.id];
          const answered = picked !== undefined;
          const ok = picked === cs.answerIndex;
          return (
            <article key={cs.id} className="ls-card flex flex-col justify-between gap-4 p-5">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-rose-700">
                    <Stethoscope size={13} />
                    {cs.affectedStructure}
                  </span>
                  {cs.affectedComponentId && (
                    <button
                      type="button"
                      onClick={() => onShowStructure(cs.affectedComponentId!)}
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-indigo-700 hover:underline"
                    >
                      <Eye size={12} />
                      View in 3D
                    </button>
                  )}
                </div>

                <h3 className="text-base font-extrabold text-slate-900">{cs.title}</h3>
                <p className="text-xs leading-relaxed text-slate-700">
                  <strong>Situation:</strong> {cs.situation}
                </p>
                <p className="text-xs leading-relaxed text-slate-700">
                  <strong>Consequence:</strong> {cs.consequence}
                </p>
                <p className="rounded-xl bg-slate-50 p-2.5 text-[11px] text-slate-600">
                  <strong>Anatomy link:</strong> {cs.anatomyLink}
                </p>
              </div>

              <div className="border-t border-slate-100 pt-3">
                <p className="text-xs font-bold text-slate-900">{cs.question}</p>
                <div className="mt-2 space-y-1.5">
                  {cs.options.map((opt, idx) => {
                    let cls = 'border-slate-200 bg-white text-slate-700 hover:border-indigo-300';
                    if (answered) {
                      if (idx === cs.answerIndex) cls = 'border-emerald-500 bg-emerald-50 text-emerald-900';
                      else if (picked === idx) cls = 'border-rose-400 bg-rose-50 text-rose-900';
                      else cls = 'border-slate-200 bg-slate-50 text-slate-400';
                    }
                    return (
                      <button
                        key={opt}
                        type="button"
                        disabled={answered}
                        onClick={() => setAnswers((p) => ({ ...p, [cs.id]: idx }))}
                        className={`w-full rounded-xl border px-3 py-2 text-left text-xs font-semibold transition ${cls}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
                {answered && (
                  <p
                    role="status"
                    className={`mt-2.5 flex items-start gap-1.5 rounded-lg p-2.5 text-[11px] font-medium ${
                      ok ? 'bg-emerald-50 text-emerald-900' : 'bg-amber-50 text-amber-900'
                    }`}
                  >
                    {ok ? (
                      <CheckCircle2 size={14} className="mt-0.5 shrink-0 text-emerald-600" />
                    ) : (
                      <XCircle size={14} className="mt-0.5 shrink-0 text-amber-600" />
                    )}
                    <span>{cs.explanation}</span>
                  </p>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
