import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Clock, Target } from 'lucide-react';
import { getLessonById, pathways } from '../../data/lessons';
import { markLessonOpened } from '../../lib/storage';
import { ModelViewerLazy } from '../../components/ModelViewerLazy';
import { HeartWorkspacePage } from '../heart/HeartWorkspacePage';
import { TutorSection } from './TutorSection';
import { QuizSection } from './QuizSection';

export function LessonPage() {
  const { id } = useParams();
  const lesson = getLessonById(id);

  useEffect(() => {
    if (lesson && lesson.id !== 'human-heart') {
      markLessonOpened(lesson.id, lesson.title);
    }
  }, [lesson?.id, lesson?.title]);

  if (id === 'human-heart') {
    return <HeartWorkspacePage />;
  }

  if (!lesson) {
    return (
      <div className="ls-card mx-auto my-8 max-w-lg p-8 text-center">
        <h1 className="text-xl font-extrabold text-slate-900">Lesson not found</h1>
        <p className="mt-2 text-sm text-slate-600">
          This lesson ID does not exist in the current catalogue.
        </p>
        <Link to="/" className="ls-btn-primary mt-5">
          <ArrowLeft size={15} />
          Back to dashboard
        </Link>
      </div>
    );
  }

  const pathway = pathways[lesson.path];

  return (
    <div key={lesson.id} className="ls-animate-in space-y-6">
      <div>
        <Link
          to="/explore"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-indigo-700"
        >
          <ArrowLeft size={14} />
          Back to catalogue
        </Link>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className={`ls-pill ${pathway.badgeClass}`}>{pathway.label}</span>
          <span className="ls-pill bg-slate-100 text-slate-700">{lesson.subject}</span>
          <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
            <Clock size={13} />
            {lesson.durationMinutes} min
          </span>
        </div>

        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          {lesson.title}
        </h1>
        <p className="mt-2 max-w-3xl text-base leading-relaxed text-slate-600">{lesson.intro}</p>
      </div>

      {lesson.model && (
        <ModelViewerLazy
          src={lesson.model}
          alt={lesson.modelMeta?.alt ?? `${lesson.title} 3D model`}
          meta={lesson.modelMeta}
        />
      )}

      <div className="grid gap-4 md:grid-cols-2">
        <section className="ls-card p-5">
          <div className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
            <Target size={16} className="text-indigo-600" />
            Learning objectives
          </div>
          <ul className="mt-3 space-y-2">
            {lesson.objectives.map((obj) => (
              <li key={obj} className="flex items-start gap-2 text-sm text-slate-700">
                <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-emerald-600" />
                <span>{obj}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="ls-card p-5">
          <h2 className="text-sm font-extrabold text-slate-900">Key takeaways</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-slate-700">
            {lesson.points.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
          <div className="mt-4 flex flex-wrap gap-1.5 border-t border-slate-100 pt-3">
            {lesson.concepts.map((c) => (
              <span
                key={c}
                className="rounded-md bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-700"
              >
                {c}
              </span>
            ))}
          </div>
        </section>
      </div>

      <TutorSection lesson={lesson} />
      <QuizSection lesson={lesson} />
    </div>
  );
}
