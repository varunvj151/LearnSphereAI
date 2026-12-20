import type { ReactNode } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  BarChart3,
  BookOpen,
  Compass,
  Home,
  Languages,
  Orbit,
  ScanLine,
  Settings,
  Sparkles,
} from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';

export function AppShell({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const { locale, setLocale, t } = useI18n();

  const navItems = [
    { to: '/', label: t('navDashboard'), icon: Home },
    { to: '/explore', label: t('navExplore'), icon: Compass },
    { to: '/scan', label: t('navScan'), icon: ScanLine },
    { to: '/analytics', label: t('navAnalytics'), icon: BarChart3 },
    { to: '/settings', label: t('navSettings'), icon: Settings },
  ];

  const toggleLocale = () => setLocale(locale === 'en' ? 'ta' : 'en');

  return (
    <div className="min-h-screen bg-[#f4f7fb] text-slate-900">
      {/* Accessible Skip Link */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-xl focus:bg-indigo-600 focus:px-4 focus:py-2 focus:text-xs focus:font-bold focus:text-white focus:shadow-lg"
      >
        {t('skipToContent')}
      </a>

      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-slate-200/80 bg-white lg:flex">
        <div className="flex h-16 items-center gap-2.5 border-b border-slate-100 px-5">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-sm">
              <Orbit size={20} />
            </span>
            <span className="flex flex-col leading-none">
              <span className="text-[15px] font-extrabold tracking-tight text-slate-900">
                LearnSphere <span className="text-indigo-600">AI</span>
              </span>
              <span className="mt-0.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                {t('brandTagline')}
              </span>
            </span>
          </Link>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-4" aria-label="Primary">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                  isActive
                    ? 'bg-indigo-50 text-indigo-700'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`
              }
            >
              <Icon size={18} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="m-3 rounded-2xl border border-rose-100 bg-gradient-to-br from-rose-50 to-indigo-50 p-4">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-rose-700">
            <Sparkles size={14} />
            {t('sidebarFlagshipTitle')}
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-700">
            {t('sidebarFlagshipBody')}
          </p>
          <Link
            to="/lesson/human-heart"
            className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-indigo-700 hover:text-indigo-900"
          >
            <BookOpen size={13} />
            {t('sidebarFlagshipCta')}
          </Link>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-h-screen flex-col lg:pl-64">
        {/* Top Bar */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200/70 bg-white/85 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-2.5 lg:hidden">
            <Link to="/" className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-600 to-violet-600 text-white">
                <Orbit size={17} />
              </span>
              <span className="text-sm font-extrabold tracking-tight">
                LearnSphere <span className="text-indigo-600">AI</span>
              </span>
            </Link>
          </div>

          <div className="hidden items-center gap-2 text-xs font-medium text-slate-500 lg:flex">
            <span className="h-2 w-2 rounded-full bg-emerald-500" aria-hidden="true" />
            {t('localStatus')}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleLocale}
              aria-label={t('langSwitchLabel')}
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 transition hover:border-indigo-300 hover:text-indigo-700"
            >
              <Languages size={13} className="text-indigo-600" />
              {locale === 'en' ? 'தமிழ்' : 'EN'}
            </button>
            <Link
              to="/lesson/human-heart"
              className="hidden items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50/70 px-3 py-1.5 text-xs font-semibold text-rose-800 transition hover:bg-rose-100 sm:inline-flex"
            >
              <Sparkles size={13} className="text-rose-600" />
              {t('ctaHeartLab')}
            </Link>
            <Link
              to="/explore"
              className="inline-flex items-center gap-1.5 rounded-full bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-indigo-700"
            >
              {t('ctaExplore')}
            </Link>
          </div>
        </header>

        <main
          id="main-content"
          tabIndex={-1}
          className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 pb-24 outline-none sm:px-6 lg:px-8 lg:py-8 lg:pb-10"
        >
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-around border-t border-slate-200 bg-white/95 px-2 py-2 backdrop-blur-md lg:hidden"
        aria-label="Mobile navigation"
      >
        {navItems.slice(0, 4).map(({ to, label, icon: Icon }) => {
          const active = to === '/' ? pathname === '/' : pathname.startsWith(to);
          return (
            <Link
              key={to}
              to={to}
              aria-current={active ? 'page' : undefined}
              className={`flex min-w-[56px] flex-col items-center gap-0.5 rounded-xl px-2 py-1 text-[11px] font-semibold transition ${
                active ? 'text-indigo-700' : 'text-slate-500'
              }`}
            >
              <Icon size={18} />
              <span className="truncate max-w-[68px]">{label}</span>
            </Link>
          );
        })}
        <Link
          to="/settings"
          aria-current={pathname.startsWith('/settings') ? 'page' : undefined}
          className={`flex min-w-[56px] flex-col items-center gap-0.5 rounded-xl px-2 py-1 text-[11px] font-semibold transition ${
            pathname.startsWith('/settings') ? 'text-indigo-700' : 'text-slate-500'
          }`}
        >
          <Settings size={18} />
          <span>{t('navMore')}</span>
        </Link>
      </nav>
    </div>
  );
}
