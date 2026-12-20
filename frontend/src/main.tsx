import { createRoot } from 'react-dom/client';
import { HashRouter, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/AppShell';
import { ErrorBoundary } from './components/ErrorBoundary';
import { I18nProvider } from './i18n/I18nContext';
import { DashboardPage } from './features/dashboard/DashboardPage';
import { ExplorePage } from './features/explore/ExplorePage';
import { LessonPage } from './features/lesson/LessonPage';
import { PreferencesPage } from './features/settings/PreferencesPage';
import { AnalyticsPage } from './features/analytics/AnalyticsPage';
import { ScanPage } from './features/ar/ScanPage';
import { OnboardingPage } from './features/onboarding/OnboardingPage';
import { VisualLabPage } from './features/visual/VisualLabPage';
import './style.css';

createRoot(document.getElementById('root')!).render(
  <I18nProvider>
    <HashRouter>
      <ErrorBoundary fallbackTitle="LearnSphere AI encountered an error">
        <AppShell>
          <Routes>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/onboarding" element={<OnboardingPage />} />
            <Route path="/explore" element={<ExplorePage />} />
            <Route path="/lab/:labId" element={<VisualLabPage />} />
            <Route path="/lesson/:id" element={<LessonPage />} />
            <Route path="/scan" element={<ScanPage />} />
            <Route path="/analytics" element={<AnalyticsPage />} />
            <Route path="/settings" element={<PreferencesPage />} />
            <Route path="*" element={<DashboardPage />} />
          </Routes>
        </AppShell>
      </ErrorBoundary>
    </HashRouter>
  </I18nProvider>,
);
