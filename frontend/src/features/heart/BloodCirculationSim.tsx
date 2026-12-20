import { useEffect, useState } from 'react';
import { ArrowRight, Gauge, Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react';
import { circulationSequence } from '../../data/heartAnatomy';

interface Props {
  activeIndex: number | null;
  playing: boolean;
  onChangeIndex: (index: number | null) => void;
  onTogglePlay: () => void;
  onRestart: () => void;
  onCompleteCycle?: () => void;
}

export function BloodCirculationSim({
  activeIndex,
  playing,
  onChangeIndex,
  onTogglePlay,
  onRestart,
  onCompleteCycle,
}: Props) {
  const [speed, setSpeed] = useState<'slow' | 'normal' | 'fast'>('normal');
  const intervalMs = speed === 'slow' ? 3600 : speed === 'fast' ? 1400 : 2500;

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      const next = activeIndex === null ? 0 : (activeIndex + 1) % circulationSequence.length;
      if (next === circulationSequence.length - 1) onCompleteCycle?.();
      onChangeIndex(next);
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [playing, activeIndex, intervalMs, onChangeIndex, onCompleteCycle]);

  const currentIdx = activeIndex ?? 0;
  const stop = circulationSequence[currentIdx];
  const isOxygenRich = stop.bloodType === 'oxygen-rich';

  const circuitLabel =
    stop.circuit === 'systemic-return'
      ? 'Systemic return'
      : stop.circuit === 'pulmonary'
        ? 'Pulmonary circuit'
        : 'Systemic output';

  return (
    <section className="ls-card p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <span className="ls-pill bg-indigo-50 text-indigo-700 border border-indigo-200">
            Interactive simulation
          </span>
          <h2 className="mt-2 text-xl font-extrabold text-slate-900">
            Complete Blood Circulation Pathway
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Follow one red blood cell through all 15 stops. Select Play to highlight structures inside the 3D heart automatically.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() =>
              onChangeIndex(
                (currentIdx - 1 + circulationSequence.length) % circulationSequence.length,
              )
            }
            className="ls-btn-secondary !px-3 !py-2"
            aria-label="Previous circulation step"
          >
            <SkipBack size={14} />
          </button>
          <button
            type="button"
            onClick={onTogglePlay}
            className="ls-btn-primary !px-4 !py-2"
          >
            {playing ? <Pause size={14} /> : <Play size={14} />}
            {playing ? 'Pause' : 'Play'}
          </button>
          <button
            type="button"
            onClick={() => onChangeIndex((currentIdx + 1) % circulationSequence.length)}
            className="ls-btn-secondary !px-3 !py-2"
            aria-label="Next circulation step"
          >
            <SkipForward size={14} />
          </button>
          <button
            type="button"
            onClick={onRestart}
            className="ls-btn-secondary !px-3 !py-2"
            aria-label="Restart circulation simulation"
            title="Restart"
          >
            <RotateCcw size={14} />
          </button>
          <button
            type="button"
            onClick={() =>
              setSpeed((s) => (s === 'slow' ? 'normal' : s === 'normal' ? 'fast' : 'slow'))
            }
            className="ls-btn-secondary !px-3 !py-2 text-xs"
            title="Adjust playback speed"
          >
            <Gauge size={13} />
            <span className="capitalize">{speed}</span>
          </button>
        </div>
      </div>

      {/* Active Stop Highlight */}
      <div
        className={`mt-4 rounded-2xl border p-4 transition-colors ${
          isOxygenRich
            ? 'border-rose-200 bg-rose-50/70 text-rose-950'
            : 'border-blue-200 bg-blue-50/70 text-blue-950'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
          <span className="inline-flex items-center gap-1.5">
            <span
              className={`h-2.5 w-2.5 rounded-full ${
                isOxygenRich ? 'bg-rose-600' : 'bg-blue-600'
              } ${playing ? 'animate-pulse' : ''}`}
            />
            Stop {stop.order} of {circulationSequence.length} · {circuitLabel}
          </span>
          <span className="uppercase tracking-wider">
            {isOxygenRich ? 'Oxygen-rich blood' : 'Oxygen-poor blood'}
          </span>
        </div>
        <p className="mt-1.5 text-lg font-extrabold">{stop.title}</p>
        <p className="mt-1 text-sm opacity-90">{stop.explanation}</p>
      </div>

      {/* Interactive 15-Stop Strip */}
      <div className="mt-4 flex flex-wrap items-center gap-1.5">
        {circulationSequence.map((item, idx) => {
          const active = idx === currentIdx && activeIndex !== null;
          const rich = item.bloodType === 'oxygen-rich';
          return (
            <div key={item.id} className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => onChangeIndex(idx)}
                className={`rounded-lg border px-2.5 py-1.5 text-left text-[11px] font-semibold transition ${
                  active
                    ? rich
                      ? 'border-rose-600 bg-rose-600 text-white shadow-sm'
                      : 'border-blue-600 bg-blue-600 text-white shadow-sm'
                    : rich
                      ? 'border-rose-200 bg-white text-rose-800 hover:bg-rose-50'
                      : 'border-blue-200 bg-white text-blue-800 hover:bg-blue-50'
                }`}
              >
                <span className="mr-1 opacity-75">{item.order}.</span>
                {item.title}
              </button>
              {idx < circulationSequence.length - 1 && (
                <ArrowRight size={11} className="shrink-0 text-slate-300" />
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
