import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Languages, Sparkles, Target, User } from 'lucide-react';
import { getUniqueSubjects, pathways } from '../../data/lessons';
import {
  getGoal,
  getLearnerProfile,
  getPath,
  saveLearnerProfile,
  setGoal,
  setPath,
} from '../../lib/storage';
import { useI18n } from '../../i18n/I18nContext';
import type { PathwayId } from '../../types';

export function PreferencesPage() {
  const { locale, setLocale, t } = useI18n();
  const initial = getLearnerProfile();
  const subjects = getUniqueSubjects();

  const [displayName, setDisplayName] = useState(initial.displayName);
  const [selectedPath, setSelectedPath] = useState<PathwayId | ''>(getPath());
  const [learningLevel, setLearningLevel] = useState<'beginner' | 'intermediate' | 'advanced'>(
    initial.learningLevel,
  );
  const [interests, setInterests] = useState<string[]>(initial.interests);
  const [goalText, setGoalText] = useState(getGoal());
  const [saved, setSaved] = useState(false);

  const toggleInterest = (sub: string) => {
    setInterests((prev) => (prev.includes(sub) ? prev.filter((x) => x !== sub) : [...prev, sub]));
  };

  const handleSave = () => {
    if (selectedPath) setPath(selectedPath);
    setGoal(goalText);
    saveLearnerProfile({
      displayName,
      learningLevel,
      interests,
      onboardingCompleted: true,
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="ls-animate-in mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
          {t('settingsTitle')}
        </h1>
        <p className="mt-1 text-sm text-slate-600">{t('settingsSub')}</p>
      </div>

      <section className="ls-card space-y-5 p-6">
        <div>
          <label htmlFor="pref-name" className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <User size={15} className="text-indigo-600" />
            {t('labelDisplayName')}
          </label>
          <input
            id="pref-name"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            placeholder={t('placeholderDisplayName')}
            className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-indigo-400"
          />
        </div>

        <div>
          <p className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <Languages size={15} className="text-indigo-600" />
            {t('labelLanguage')}
          </p>
          <div className="mt-2.5 grid grid-cols-2 gap-3">
            {(['en', 'ta'] as const).map((code) => (
              <button
                key={code}
                type="button"
                aria-pressed={locale === code}
                onClick={() => setLocale(code)}
                className={`rounded-xl border px-4 py-3 text-sm font-bold transition ${
                  locale === code
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-900'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-indigo-200'
                }`}
              >
                {code === 'en' ? 'English' : 'தமிழ் (Tamil)'}
              </button>
            ))}
          </div>
          <p className="mt-2 text-[11px] text-slate-500">
            Scientific terms (e.g., anatomical names) stay in English alongside Tamil UI labels for clarity.
          </p>
        </div>

        <div>
          <label className="text-sm font-bold text-slate-900">{t('labelPathway')}</label>
          <div className="mt-2.5 grid gap-2.5 sm:grid-cols-2">
            {(Object.keys(pathways) as PathwayId[]).map((id) => (
              <button
                key={id}
                type="button"
                aria-pressed={selectedPath === id}
                onClick={() => setSelectedPath(id)}
                className={`rounded-xl border px-4 py-2.5 text-left text-sm font-semibold transition ${
                  selectedPath === id
                    ? 'border-indigo-500 bg-indigo-50 text-indigo-900'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-indigo-200'
                }`}
              >
                {pathways[id].label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="text-sm font-bold text-slate-900">{t('labelLevel')}</p>
          <div className="mt-2.5 grid grid-cols-3 gap-2">
            {(['beginner', 'intermediate', 'advanced'] as const).map((lvl) => (
              <button
                key={lvl}
                type="button"
                aria-pressed={learningLevel === lvl}
                onClick={() => setLearningLevel(lvl)}
                className={`rounded-xl border px-3 py-2 text-xs font-bold capitalize transition ${
                  learningLevel === lvl
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-900'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-indigo-200'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="text-sm font-bold text-slate-900">{t('labelInterests')}</p>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {subjects.map((sub) => {
              const active = interests.includes(sub);
              return (
                <button
                  key={sub}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleInterest(sub)}
                  className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                    active
                      ? 'border-indigo-600 bg-indigo-600 text-white'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-indigo-200'
                  }`}
                >
                  {sub}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label htmlFor="goal-input" className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <Target size={15} className="text-indigo-600" />
            {t('labelGoal')}
          </label>
          <input
            id="goal-input"
            value={goalText}
            onChange={(e) => setGoalText(e.target.value)}
            placeholder={t('placeholderGoal')}
            className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-indigo-400"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex items-center gap-3">
            <button type="button" onClick={handleSave} className="ls-btn-primary">
              {t('btnSavePrefs')}
            </button>
            {saved && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                <Check size={14} />
                {t('savedLocally')}
              </span>
            )}
          </div>
          <Link
            to="/onboarding"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-700 hover:underline"
          >
            <Sparkles size={13} />
            {t('onboardingRestart')}
          </Link>
        </div>
      </section>
    </div>
  );
}
