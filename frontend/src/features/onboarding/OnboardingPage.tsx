import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, Languages, Orbit, Sparkles, Target, User } from 'lucide-react';
import { getUniqueSubjects, pathways } from '../../data/lessons';
import { getGoal, getLearnerProfile, getPath, saveLearnerProfile, setGoal, setPath } from '../../lib/storage';
import { useI18n } from '../../i18n/I18nContext';
import type { PathwayId } from '../../types';

export function OnboardingPage() {
  const navigate = useNavigate();
  const { locale, setLocale, t } = useI18n();
  const initialProfile = getLearnerProfile();
  const subjects = getUniqueSubjects();

  const [step, setStep] = useState(0);
  const [displayName, setDisplayName] = useState(initialProfile.displayName);
  const [selectedPath, setSelectedPath] = useState<PathwayId>(getPath() || 'college');
  const [learningLevel, setLearningLevel] = useState<'beginner' | 'intermediate' | 'advanced'>(
    initialProfile.learningLevel,
  );
  const [interests, setInterests] = useState<string[]>(initialProfile.interests);
  const [goalText, setGoalText] = useState(getGoal());

  const toggleInterest = (subject: string) => {
    setInterests((prev) =>
      prev.includes(subject) ? prev.filter((x) => x !== subject) : [...prev, subject],
    );
  };

  const handleFinish = () => {
    setPath(selectedPath);
    if (goalText.trim()) setGoal(goalText);
    saveLearnerProfile({
      displayName,
      learningLevel,
      interests,
      onboardingCompleted: true,
    });
    navigate('/');
  };

  const handleSkip = () => {
    saveLearnerProfile({
      ...initialProfile,
      onboardingCompleted: true,
    });
    navigate('/');
  };

  return (
    <div className="ls-animate-in mx-auto max-w-2xl space-y-6 py-2">
      <div className="text-center">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-md">
          <Orbit size={24} />
        </span>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900">
          {t('onboardingTitle')}
        </h1>
        <p className="mt-1.5 text-sm text-slate-600">{t('onboardingSubtitle')}</p>
      </div>

      {/* Step Indicator */}
      <div className="flex items-center justify-center gap-2">
        {[0, 1, 2].map((idx) => (
          <div
            key={idx}
            className={`h-2 rounded-full transition-all ${
              idx === step ? 'w-10 bg-indigo-600' : idx < step ? 'w-6 bg-indigo-300' : 'w-6 bg-slate-200'
            }`}
          />
        ))}
      </div>

      <section className="ls-card space-y-5 p-6 sm:p-7">
        {step === 0 && (
          <>
            <div>
              <label htmlFor="onb-name" className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <User size={15} className="text-indigo-600" />
                {t('labelDisplayName')}
              </label>
              <input
                id="onb-name"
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
            </div>
          </>
        )}

        {step === 1 && (
          <>
            <div>
              <p className="text-sm font-bold text-slate-900">{t('labelPathway')}</p>
              <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
                {(Object.keys(pathways) as PathwayId[]).map((id) => (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={selectedPath === id}
                    onClick={() => setSelectedPath(id)}
                    className={`rounded-xl border px-3.5 py-2.5 text-left text-xs font-bold transition ${
                      selectedPath === id
                        ? 'border-indigo-600 bg-indigo-50 text-indigo-900'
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
          </>
        )}

        {step === 2 && (
          <>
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
              <label htmlFor="onb-goal" className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <Target size={15} className="text-indigo-600" />
                {t('labelGoal')}
              </label>
              <input
                id="onb-goal"
                value={goalText}
                onChange={(e) => setGoalText(e.target.value)}
                placeholder={t('placeholderGoal')}
                className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-indigo-400"
              />
            </div>

            <div className="rounded-xl border border-indigo-100 bg-indigo-50/50 p-4 text-xs text-slate-700">
              <p className="flex items-center gap-1.5 font-bold text-indigo-900">
                <Sparkles size={14} />
                Quick workflow overview
              </p>
              <ul className="mt-2 space-y-1.5">
                <li className="flex items-center gap-2">
                  <CheckCircle2 size={13} className="text-emerald-600" />
                  <span>Explore real 3D models (Human Heart &amp; Earth) or scan markers in AR.</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 size={13} className="text-emerald-600" />
                  <span>Ask the 8-mode AI tutor about any selected 3D structure.</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 size={13} className="text-emerald-600" />
                  <span>Take Pre &amp; Post assessments to track real concept-level mastery.</span>
                </li>
              </ul>
            </div>
          </>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <div className="flex items-center gap-2">
            {step > 0 && (
              <button
                type="button"
                onClick={() => setStep((s) => s - 1)}
                className="ls-btn-secondary !py-2 text-xs"
              >
                <ArrowLeft size={14} />
                {t('onboardingBack')}
              </button>
            )}
            <button
              type="button"
              onClick={handleSkip}
              className="px-2 py-2 text-xs font-semibold text-slate-500 hover:text-slate-800"
            >
              {t('onboardingSkip')}
            </button>
          </div>

          {step < 2 ? (
            <button
              type="button"
              onClick={() => setStep((s) => s + 1)}
              className="ls-btn-primary !py-2 text-xs"
            >
              {t('onboardingNext')}
              <ArrowRight size={14} />
            </button>
          ) : (
            <button type="button" onClick={handleFinish} className="ls-btn-primary !py-2 text-xs">
              {t('onboardingFinish')}
              <ArrowRight size={14} />
            </button>
          )}
        </div>
      </section>
    </div>
  );
}
