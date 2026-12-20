import { useState } from 'react';

export default function SpacedRepetitionLab() {
  const [reviewsEnabled, setReviewsEnabled] = useState(true);

  const days = Array.from({ length: 15 }, (_, d) => {
    // Simplified illustrative exponential decay curve
    const passive = Math.round(100 * Math.exp(-d / 4.2));
    let spaced = 100;
    if (d === 0) spaced = 100;
    else if (d <= 2) spaced = Math.round(100 * Math.exp(-d / 5));
    else if (d <= 6) spaced = Math.round(98 * Math.exp(-(d - 2) / 9));
    else spaced = Math.round(96 * Math.exp(-(d - 6) / 16));
    return { day: d, passive, spaced };
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-slate-600">
          Compare passive single reading with spaced active-recall reviews on Days 2 and 6.
        </p>
        <button
          type="button"
          onClick={() => setReviewsEnabled((v) => !v)}
          className="ls-btn-primary !py-1.5 text-xs"
        >
          {reviewsEnabled ? 'Hide spaced reviews' : 'Show spaced reviews'}
        </button>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="flex h-52 items-end gap-2">
          {days.map((pt) => (
            <div key={pt.day} className="flex flex-1 flex-col items-center gap-1">
              <div className="flex h-44 w-full items-end justify-center gap-0.5">
                <div
                  className="w-1/2 rounded-t bg-slate-300 transition-all duration-300"
                  style={{ height: `${pt.passive}%` }}
                  title={`Day ${pt.day} single read: ~${pt.passive}%`}
                />
                {reviewsEnabled && (
                  <div
                    className="w-1/2 rounded-t bg-emerald-500 transition-all duration-300"
                    style={{ height: `${pt.spaced}%` }}
                    title={`Day ${pt.day} spaced recall: ~${pt.spaced}%`}
                  />
                )}
              </div>
              <span className="text-[9px] text-slate-400">D{pt.day}</span>
            </div>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap gap-4 text-xs font-semibold">
          <span className="inline-flex items-center gap-1.5 text-slate-600">
            <span className="h-2.5 w-2.5 rounded-sm bg-slate-300" />
            Single rereading
          </span>
          <span className="inline-flex items-center gap-1.5 text-emerald-700">
            <span className="h-2.5 w-2.5 rounded-sm bg-emerald-500" />
            Spaced active recall (Day 2 &amp; Day 6)
          </span>
        </div>
      </div>

      <p className="rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-[11px] text-amber-950">
        <strong>Illustrative cognitive-science visualization.</strong> Actual human memory retention varies widely by learner, topic, and sleep — this curve is educational, not a clinical prediction.
      </p>
    </div>
  );
}
