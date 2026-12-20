import { useState } from 'react';
import { Leaf, Sun, Wind } from 'lucide-react';

export default function PhotosynthesisLab() {
  const [light, setLight] = useState(70);
  const [co2, setCo2] = useState(65);
  const [water, setWater] = useState(80);

  // Simple limiting-factor illustrative rate (0-100)
  const outputRate = Math.round(Math.min(light, co2, water));
  const limiting =
    outputRate === light ? 'Sunlight' : outputRate === co2 ? 'Carbon Dioxide (CO₂)' : 'Water (H₂O)';

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="rounded-xl border border-amber-200 bg-amber-50/50 p-3 text-xs font-semibold text-amber-950">
          <span className="flex items-center gap-1.5">
            <Sun size={14} className="text-amber-600" />
            Sunlight: {light}%
          </span>
          <input
            type="range"
            min={0}
            max={100}
            value={light}
            onChange={(e) => setLight(Number(e.target.value))}
            className="mt-2 w-full accent-amber-500"
          />
        </label>
        <label className="rounded-xl border border-sky-200 bg-sky-50/50 p-3 text-xs font-semibold text-sky-950">
          <span className="flex items-center gap-1.5">
            <Wind size={14} className="text-sky-600" />
            CO₂ Supply: {co2}%
          </span>
          <input
            type="range"
            min={0}
            max={100}
            value={co2}
            onChange={(e) => setCo2(Number(e.target.value))}
            className="mt-2 w-full accent-sky-600"
          />
        </label>
        <label className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-3 text-xs font-semibold text-emerald-950">
          <span className="flex items-center gap-1.5">
            <Leaf size={14} className="text-emerald-600" />
            Water (H₂O): {water}%
          </span>
          <input
            type="range"
            min={0}
            max={100}
            value={water}
            onChange={(e) => setWater(Number(e.target.value))}
            className="mt-2 w-full accent-emerald-600"
          />
        </label>
      </div>

      <div className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-950 via-teal-950 to-slate-950 p-6 text-white">
        <p className="text-xs font-bold uppercase tracking-wider text-emerald-300">
          Chloroplast Output (Illustrative)
        </p>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-3xl font-extrabold">{outputRate}% Rate</p>
            <p className="mt-1 text-xs text-emerald-100/80">
              Current limiting factor: <strong>{limiting}</strong>
            </p>
          </div>
          <p className="rounded-xl bg-white/10 px-4 py-2 font-mono text-xs">
            6CO₂ + 6H₂O + light → C₆H₁₂O₆ + 6O₂
          </p>
        </div>
        <div className="mt-4 h-3 overflow-hidden rounded-full bg-white/15">
          <div
            className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-lime-300 transition-all duration-300"
            style={{ width: `${outputRate}%` }}
          />
        </div>
      </div>
    </div>
  );
}
