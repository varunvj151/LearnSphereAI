import { Link } from 'react-router-dom';
import { ArrowRight, BarChart3, ScanLine } from 'lucide-react';

interface Props {
  stage: string;
  title: string;
  description: string;
  highlights: string[];
  icon: 'ar' | 'analytics';
}

export function StagePlaceholder({ stage, title, description, highlights, icon }: Props) {
  const Icon = icon === 'ar' ? ScanLine : BarChart3;

  return (
    <div className="ls-animate-in mx-auto max-w-2xl space-y-5">
      <div className="ls-card p-7 text-center sm:p-10">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-700">
          <Icon size={28} />
        </div>
        <span className="ls-pill mt-4 bg-indigo-50 text-indigo-700 border border-indigo-200">
          Planned for {stage}
        </span>
        <h1 className="mt-3 text-2xl font-extrabold text-slate-900 sm:text-3xl">{title}</h1>
        <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-slate-600">
          {description}
        </p>

        <ul className="mx-auto mt-6 max-w-md space-y-2 rounded-2xl border border-slate-100 bg-slate-50 p-4 text-left text-xs font-medium text-slate-700">
          {highlights.map((item) => (
            <li key={item} className="flex items-start gap-2">
              <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-500" />
              <span>{item}</span>
            </li>
          ))}
        </ul>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link to="/" className="ls-btn-primary">
            Return to dashboard
            <ArrowRight size={15} />
          </Link>
          <Link to="/lesson/planet-earth" className="ls-btn-secondary">
            Open 3D Earth lesson
          </Link>
        </div>
      </div>

      <p className="text-center text-xs text-slate-500">
        No mock data or simulated metrics are displayed here before the real module is implemented.
      </p>
    </div>
  );
}
