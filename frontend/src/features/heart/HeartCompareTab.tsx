import { ArrowRightLeft, Eye } from 'lucide-react';
import { structureComparisons } from '../../data/heartLab2';

export function HeartCompareTab({
  onHighlightIn3D,
}: {
  onHighlightIn3D: (componentId: string) => void;
}) {
  return (
    <div className="space-y-4">
      <div className="ls-card p-5">
        <div className="flex items-center gap-2">
          <ArrowRightLeft size={18} className="text-indigo-600" />
          <h2 className="text-lg font-extrabold text-slate-900">Compare Heart Structures</h2>
        </div>
        <p className="mt-1 text-xs text-slate-600">
          Side-by-side comparisons clarifying why right/left sides, atria/ventricles, valves, and circuits work differently. Click <strong>Highlight</strong> to inspect any structure in 3D.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {structureComparisons.map((cmp) => (
          <article key={cmp.id} className="ls-card flex flex-col justify-between p-5">
            <div>
              <h3 className="text-base font-extrabold text-slate-900">{cmp.title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">{cmp.summary}</p>

              <div className="mt-3 overflow-x-auto rounded-xl border border-slate-200/80">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-[11px] font-bold text-slate-600">
                    <tr>
                      <th className="px-3 py-2">Aspect</th>
                      <th className="px-3 py-2 text-blue-800">{cmp.leftTitle}</th>
                      <th className="px-3 py-2 text-rose-800">{cmp.rightTitle}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {cmp.rows.map((r) => (
                      <tr key={r.aspect}>
                        <td className="px-3 py-2 font-semibold text-slate-700">{r.aspect}</td>
                        <td className="px-3 py-2 text-slate-600">{r.left}</td>
                        <td className="px-3 py-2 text-slate-600">{r.right}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {cmp.leftComponentId && (
                <button
                  type="button"
                  onClick={() => onHighlightIn3D(cmp.leftComponentId!)}
                  className="ls-btn-secondary !px-3 !py-1.5 text-xs"
                >
                  <Eye size={12} />
                  Highlight {cmp.leftTitle}
                </button>
              )}
              {cmp.rightComponentId && (
                <button
                  type="button"
                  onClick={() => onHighlightIn3D(cmp.rightComponentId!)}
                  className="ls-btn-secondary !px-3 !py-1.5 text-xs"
                >
                  <Eye size={12} />
                  Highlight {cmp.rightTitle}
                </button>
              )}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
