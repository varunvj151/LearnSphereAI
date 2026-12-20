import { useEffect, useState } from 'react';
import { Pause, Play, RotateCcw, SkipForward } from 'lucide-react';

type AlgoMode = 'binary' | 'linear' | 'bubble';

interface StepFrame {
  array: number[];
  active: number[];
  low?: number;
  high?: number;
  found?: number;
  comparisons: number;
  note: string;
}

const SORTED_ARRAY = [4, 9, 14, 19, 24, 31, 38, 45, 52, 61];
const UNSORTED_ARRAY = [42, 17, 61, 8, 29, 14, 53, 21];

function buildBinarySteps(arr: number[], target: number): StepFrame[] {
  const steps: StepFrame[] = [];
  let lo = 0;
  let hi = arr.length - 1;
  let cmp = 0;
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    cmp += 1;
    if (arr[mid] === target) {
      steps.push({
        array: arr,
        active: [mid],
        low: lo,
        high: hi,
        found: mid,
        comparisons: cmp,
        note: `Found ${target} at index ${mid} after ${cmp} comparison(s)!`,
      });
      return steps;
    }
    if (arr[mid] < target) {
      steps.push({
        array: arr,
        active: [mid],
        low: lo,
        high: hi,
        comparisons: cmp,
        note: `${arr[mid]} < ${target}, so discard left half [${lo}..${mid}].`,
      });
      lo = mid + 1;
    } else {
      steps.push({
        array: arr,
        active: [mid],
        low: lo,
        high: hi,
        comparisons: cmp,
        note: `${arr[mid]} > ${target}, so discard right half [${mid}..${hi}].`,
      });
      hi = mid - 1;
    }
  }
  steps.push({
    array: arr,
    active: [],
    comparisons: cmp,
    note: `${target} is not in the array (checked in ${cmp} comparisons).`,
  });
  return steps;
}

function buildLinearSteps(arr: number[], target: number): StepFrame[] {
  const steps: StepFrame[] = [];
  let cmp = 0;
  for (let i = 0; i < arr.length; i += 1) {
    cmp += 1;
    if (arr[i] === target) {
      steps.push({
        array: arr,
        active: [i],
        found: i,
        comparisons: cmp,
        note: `Found ${target} at index ${i} after checking ${cmp} element(s).`,
      });
      return steps;
    }
    steps.push({
      array: arr,
      active: [i],
      comparisons: cmp,
      note: `Checked index ${i} (${arr[i]} ≠ ${target}). Moving right.`,
    });
  }
  steps.push({
    array: arr,
    active: [],
    comparisons: cmp,
    note: `${target} not found after scanning all ${cmp} elements.`,
  });
  return steps;
}

function buildBubbleSteps(initial: number[]): StepFrame[] {
  const arr = [...initial];
  const steps: StepFrame[] = [];
  let cmp = 0;
  for (let i = 0; i < arr.length - 1; i += 1) {
    for (let j = 0; j < arr.length - i - 1; j += 1) {
      cmp += 1;
      if (arr[j] > arr[j + 1]) {
        const tmp = arr[j];
        arr[j] = arr[j + 1];
        arr[j + 1] = tmp;
        steps.push({
          array: [...arr],
          active: [j, j + 1],
          comparisons: cmp,
          note: `Swapped index ${j} and ${j + 1} so larger value moves right.`,
        });
      } else {
        steps.push({
          array: [...arr],
          active: [j, j + 1],
          comparisons: cmp,
          note: `${arr[j]} ≤ ${arr[j + 1]}, already in order.`,
        });
      }
    }
  }
  steps.push({
    array: [...arr],
    active: [],
    comparisons: cmp,
    note: `Array sorted in ${cmp} comparisons!`,
  });
  return steps;
}

export default function CSAlgorithmsLab() {
  const [mode, setMode] = useState<AlgoMode>('binary');
  const [target, setTarget] = useState(38);
  const [stepIdx, setStepIdx] = useState(0);
  const [playing, setPlaying] = useState(false);

  const steps =
    mode === 'binary'
      ? buildBinarySteps(SORTED_ARRAY, target)
      : mode === 'linear'
        ? buildLinearSteps(SORTED_ARRAY, target)
        : buildBubbleSteps(UNSORTED_ARRAY);

  const safeIdx = Math.min(stepIdx, steps.length - 1);
  const frame = steps[safeIdx];

  useEffect(() => {
    if (!playing) return;
    const t = window.setInterval(() => {
      setStepIdx((prev) => {
        if (prev >= steps.length - 1) {
          setPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 850);
    return () => window.clearInterval(t);
  }, [playing, steps.length]);

  const switchMode = (m: AlgoMode) => {
    setMode(m);
    setStepIdx(0);
    setPlaying(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {([
            ['binary', 'Binary Search (O log n)'],
            ['linear', 'Linear Search (O n)'],
            ['bubble', 'Bubble Sort (O n²)'],
          ] as const).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => switchMode(id)}
              className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                mode === id
                  ? 'border-indigo-600 bg-indigo-600 text-white'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-indigo-300'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {mode !== 'bubble' && (
          <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
            Target:
            <input
              type="number"
              value={target}
              onChange={(e) => {
                setTarget(Number(e.target.value));
                setStepIdx(0);
                setPlaying(false);
              }}
              className="w-20 rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs outline-none focus:border-indigo-400"
            />
          </label>
        )}
      </div>

      {/* Animated Array Stage */}
      <div className="rounded-2xl border border-slate-200 bg-slate-950 p-6">
        <div className="flex flex-wrap items-end justify-center gap-2.5">
          {frame.array.map((val, idx) => {
            const isFound = frame.found === idx;
            const isActive = frame.active.includes(idx);
            const inRange =
              frame.low === undefined || frame.high === undefined
                ? true
                : idx >= frame.low && idx <= frame.high;
            return (
              <div key={`${idx}-${val}`} className="flex flex-col items-center gap-1.5">
                <div
                  className={`flex w-12 items-end justify-center rounded-xl border text-sm font-extrabold transition-all duration-300 ${
                    isFound
                      ? 'border-emerald-300 bg-emerald-500 text-white scale-105'
                      : isActive
                        ? 'border-amber-300 bg-amber-400 text-slate-950 scale-105'
                        : inRange
                          ? 'border-indigo-400/50 bg-indigo-600/80 text-white'
                          : 'border-slate-700 bg-slate-800/50 text-slate-500'
                  }`}
                  style={{ height: Math.max(44, Math.min(130, val * 2)) }}
                >
                  <span className="pb-2">{val}</span>
                </div>
                <span className="font-mono text-[10px] text-slate-400">[{idx}]</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Controls & Step Explanation */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-bold uppercase tracking-wider text-indigo-700">
            Step {safeIdx + 1}/{steps.length} · Comparisons: {frame.comparisons}
          </p>
          <p className="mt-1 text-sm font-semibold text-slate-900">{frame.note}</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              if (safeIdx >= steps.length - 1) setStepIdx(0);
              setPlaying((p) => !p);
            }}
            className="ls-btn-primary !px-3.5 !py-2 text-xs"
          >
            {playing ? <Pause size={13} /> : <Play size={13} />}
            {playing ? 'Pause' : 'Play'}
          </button>
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              setStepIdx((i) => Math.min(steps.length - 1, i + 1));
            }}
            className="ls-btn-secondary !px-3 !py-2 text-xs"
          >
            <SkipForward size={13} />
            Step
          </button>
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              setStepIdx(0);
            }}
            className="ls-btn-secondary !px-3 !py-2 text-xs"
          >
            <RotateCcw size={13} />
          </button>
        </div>
      </div>
    </div>
  );
}
