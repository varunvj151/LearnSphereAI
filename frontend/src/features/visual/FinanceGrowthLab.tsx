import { useState } from 'react';

export default function FinanceGrowthLab() {
  const [principal, setPrincipal] = useState(10000);
  const [rate, setRate] = useState(10);
  const [years, setYears] = useState(10);

  const series = Array.from({ length: years + 1 }, (_, y) => {
    const simple = Math.round(principal * (1 + (rate / 100) * y));
    const compound = Math.round(principal * Math.pow(1 + rate / 100, y));
    return { year: y, simple, compound };
  });

  const maxVal = series[series.length - 1].compound || 1;
  const finalSimple = series[series.length - 1].simple;
  const finalCompound = series[series.length - 1].compound;

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs font-semibold text-slate-700">
          Principal: ₹{principal.toLocaleString()}
          <input
            type="range"
            min={1000}
            max={100000}
            step={1000}
            value={principal}
            onChange={(e) => setPrincipal(Number(e.target.value))}
            className="mt-2 w-full accent-indigo-600"
          />
        </label>
        <label className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs font-semibold text-slate-700">
          Annual Rate: {rate}%
          <input
            type="range"
            min={1}
            max={20}
            step={1}
            value={rate}
            onChange={(e) => setRate(Number(e.target.value))}
            className="mt-2 w-full accent-indigo-600"
          />
        </label>
        <label className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs font-semibold text-slate-700">
          Years: {years}
          <input
            type="range"
            min={2}
            max={25}
            step={1}
            value={years}
            onChange={(e) => setYears(Number(e.target.value))}
            className="mt-2 w-full accent-indigo-600"
          />
        </label>
      </div>

      {/* Growth Bars */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="mb-3 flex flex-wrap gap-4 text-xs font-semibold">
          <span className="inline-flex items-center gap-1.5 text-indigo-700">
            <span className="h-2.5 w-2.5 rounded-sm bg-indigo-600" />
            Compound: ₹{finalCompound.toLocaleString()}
          </span>
          <span className="inline-flex items-center gap-1.5 text-slate-600">
            <span className="h-2.5 w-2.5 rounded-sm bg-slate-300" />
            Simple: ₹{finalSimple.toLocaleString()}
          </span>
          <span className="text-emerald-700">
            Difference: +₹{(finalCompound - finalSimple).toLocaleString()}
          </span>
        </div>

        <div className="flex h-56 items-end gap-1.5">
          {series.map((pt) => (
            <div key={pt.year} className="flex flex-1 flex-col items-center gap-1">
              <div className="flex h-48 w-full items-end justify-center gap-0.5">
                <div
                  className="w-1/2 rounded-t bg-slate-300 transition-all duration-300"
                  style={{ height: `${(pt.simple / maxVal) * 100}%` }}
                  title={`Year ${pt.year} simple: ₹${pt.simple.toLocaleString()}`}
                />
                <div
                  className="w-1/2 rounded-t bg-indigo-600 transition-all duration-300"
                  style={{ height: `${(pt.compound / maxVal) * 100}%` }}
                  title={`Year ${pt.year} compound: ₹${pt.compound.toLocaleString()}`}
                />
              </div>
              <span className="text-[9px] text-slate-400">{pt.year}</span>
            </div>
          ))}
        </div>
      </div>

      <p className="rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-[11px] text-amber-950">
        <strong>Illustrative math model only — not financial advice or guaranteed returns.</strong> Assumes annual compounding with no taxes, fees, or withdrawals.
      </p>
    </div>
  );
}
