import { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, CheckCircle2, RotateCcw, Trophy } from 'lucide-react';
import { bloodFlowOrderItems, functionMatchItems } from '../../data/heartLab2';
import { HeartAssessmentFlow } from '../assessment/HeartAssessmentFlow';

interface Props {
  onChallengeCompleted: (challengeId: string) => void;
  onJumpToComponent: (componentId: string) => void;
  onJumpToCirculation: () => void;
}

const INITIAL_ORDER = [
  bloodFlowOrderItems[2],
  bloodFlowOrderItems[0],
  bloodFlowOrderItems[4],
  bloodFlowOrderItems[1],
  bloodFlowOrderItems[5],
  bloodFlowOrderItems[3],
];

export function HeartChallengesTab({
  onChallengeCompleted,
  onJumpToComponent,
  onJumpToCirculation,
}: Props) {
  // Challenge A: Blood-flow ordering
  const [orderList, setOrderList] = useState(INITIAL_ORDER);
  const [orderChecked, setOrderChecked] = useState(false);

  const move = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= orderList.length) return;
    const copy = [...orderList];
    const tmp = copy[idx];
    copy[idx] = copy[target];
    copy[target] = tmp;
    setOrderList(copy);
    setOrderChecked(false);
  };

  const orderScore = orderList.filter((item, idx) => item.correctOrder === idx + 1).length;

  // Challenge B: Function matching
  const functionOptions = useMemo(
    () => functionMatchItems.map((i) => i.correctFunction).sort(),
    [],
  );
  const [matches, setMatches] = useState<Record<string, string>>({});
  const [matchChecked, setMatchChecked] = useState(false);
  const matchScore = functionMatchItems.filter(
    (item) => matches[item.id] === item.correctFunction,
  ).length;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 lg:grid-cols-2">
        {/* Blood-Flow Ordering */}
        <section className="ls-card flex flex-col justify-between p-5">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="ls-pill bg-indigo-50 text-indigo-700 border border-indigo-200">
                Activity 1 · Ordering
              </span>
              {orderChecked && (
                <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                  <Trophy size={13} />
                  {orderScore}/{orderList.length}
                </span>
              )}
            </div>
            <h3 className="mt-2 text-base font-extrabold text-slate-900">
              Order the Blood-Flow Pathway
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              Use arrows to arrange blood flow from systemic return (1) to systemic output (6).
            </p>

            <ul className="mt-3 space-y-2">
              {orderList.map((item, idx) => {
                const ok = orderChecked && item.correctOrder === idx + 1;
                const bad = orderChecked && item.correctOrder !== idx + 1;
                return (
                  <li
                    key={item.id}
                    className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs font-semibold ${
                      ok
                        ? 'border-emerald-400 bg-emerald-50 text-emerald-900'
                        : bad
                          ? 'border-rose-300 bg-rose-50 text-rose-900'
                          : 'border-slate-200 bg-slate-50 text-slate-800'
                    }`}
                  >
                    <span>
                      <strong className="mr-2 text-indigo-700">{idx + 1}.</strong>
                      {item.label}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => move(idx, -1)}
                        className="rounded border border-slate-200 bg-white p-1 hover:bg-slate-100 disabled:opacity-40"
                        aria-label={`Move ${item.label} up`}
                      >
                        <ArrowUp size={12} />
                      </button>
                      <button
                        type="button"
                        disabled={idx === orderList.length - 1}
                        onClick={() => move(idx, 1)}
                        className="rounded border border-slate-200 bg-white p-1 hover:bg-slate-100 disabled:opacity-40"
                        aria-label={`Move ${item.label} down`}
                      >
                        <ArrowDown size={12} />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="mt-4 flex gap-2">
            <button
              type="button"
              onClick={() => {
                setOrderChecked(true);
                if (orderScore === orderList.length) onChallengeCompleted('blood-flow-order');
              }}
              className="ls-btn-primary !py-2 text-xs"
            >
              <CheckCircle2 size={14} />
              Check order
            </button>
            <button
              type="button"
              onClick={() => {
                setOrderList(INITIAL_ORDER);
                setOrderChecked(false);
              }}
              className="ls-btn-secondary !py-2 text-xs"
            >
              <RotateCcw size={13} />
              Reset
            </button>
          </div>
        </section>

        {/* Function Matching */}
        <section className="ls-card flex flex-col justify-between p-5">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="ls-pill bg-rose-50 text-rose-700 border border-rose-200">
                Activity 2 · Matching
              </span>
              {matchChecked && (
                <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                  <Trophy size={13} />
                  {matchScore}/{functionMatchItems.length}
                </span>
              )}
            </div>
            <h3 className="mt-2 text-base font-extrabold text-slate-900">
              Match Structures to Functions
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              Select the primary function for each anatomical structure.
            </p>

            <div className="mt-3 space-y-2.5">
              {functionMatchItems.map((item) => {
                const ok = matchChecked && matches[item.id] === item.correctFunction;
                const bad = matchChecked && matches[item.id] !== item.correctFunction;
                return (
                  <div
                    key={item.id}
                    className={`rounded-xl border p-2.5 ${
                      ok
                        ? 'border-emerald-400 bg-emerald-50'
                        : bad
                          ? 'border-rose-300 bg-rose-50'
                          : 'border-slate-200 bg-slate-50'
                    }`}
                  >
                    <p className="text-xs font-bold text-slate-900">{item.structure}</p>
                    <select
                      aria-label={`Function for ${item.structure}`}
                      value={matches[item.id] ?? ''}
                      onChange={(e) => {
                        setMatches((p) => ({ ...p, [item.id]: e.target.value }));
                        setMatchChecked(false);
                      }}
                      className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs outline-none focus:border-indigo-400"
                    >
                      <option value="">Choose function…</option>
                      {functionOptions.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-4 flex gap-2">
            <button
              type="button"
              onClick={() => {
                setMatchChecked(true);
                if (matchScore === functionMatchItems.length) {
                  onChallengeCompleted('function-match');
                }
              }}
              className="ls-btn-primary !py-2 text-xs"
            >
              <CheckCircle2 size={14} />
              Check matches
            </button>
            <button
              type="button"
              onClick={() => {
                setMatches({});
                setMatchChecked(false);
              }}
              className="ls-btn-secondary !py-2 text-xs"
            >
              <RotateCcw size={13} />
              Reset
            </button>
          </div>
        </section>
      </div>

      {/* Connected Adaptive Pre/Post Assessment */}
      <HeartAssessmentFlow
        onJumpToComponent={onJumpToComponent}
        onJumpToCirculation={onJumpToCirculation}
      />
    </div>
  );
}
