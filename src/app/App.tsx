import { Suspense, useEffect, useRef } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { AppProvider, useApp } from './AppContext';
import { AppShell } from './AppShell';
import { HomePage } from './HomePage';
import { LearnPage } from './LearnPage';
import { ParentSettingsPage } from './ParentSettingsPage';
import { ParentDashboardPage } from './ParentDashboardPage';
import { moduleRegistry } from '@/core/modules/registry';
import { isModuleEnabled } from '@/core/storage/preferences';
import { audioService } from '@/core/audio/audioService';
import { registerNativeLifecycle } from '@/core/platform';
import { KalpikaLogo } from '@/shared/components/kalpika';

function NativeLifecycleBridge() {
  const location = useLocation();
  const navigate = useNavigate();
  const prevPathRef = useRef(location.pathname);

  useEffect(() => {
    if (prevPathRef.current !== location.pathname) {
      audioService.stopSpeech();
      prevPathRef.current = location.pathname;
    }
  }, [location.pathname]);

  useEffect(() => {
    return registerNativeLifecycle({
      onPause: () => {
        audioService.stopAll();
      },
      getCurrentPath: () => location.pathname,
      navigateBackOrHome: (targetPath) => {
        navigate(targetPath, { replace: true });
      },
    });
  }, [navigate, location.pathname]);

  return null;
}

function ModuleLoadingFallback() {
  const { t } = useTranslation();
  return (
    <div
      className="kp-hero-sky flex min-h-60 flex-col items-center justify-center gap-4 rounded-[2rem] border-2 border-[var(--ll-border)] p-8 text-center"
      role="status"
      aria-live="polite"
    >
      <KalpikaLogo centered className="kp-float" />
      <p className="font-display text-lg font-bold text-[var(--ll-ink-muted)]">
        {t('app.loadingModule')}
      </p>
    </div>
  );
}

export function AppRoutes() {
  const { preferences } = useApp();
  const modules = moduleRegistry
    .getAll()
    .filter((mod) => isModuleEnabled(preferences, mod.id));

  return (
    <Suspense fallback={<ModuleLoadingFallback />}>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/learn" element={<LearnPage />} />
        <Route path="/settings" element={<ParentSettingsPage />} />
        <Route path="/dashboard" element={<ParentDashboardPage />} />
        {modules.map((mod) => {
          const Component = mod.component;
          return <Route key={mod.id} path={`${mod.route}/*`} element={<Component />} />;
        })}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}

function MotionAwareShell() {
  const { preferences } = useApp();

  return (
    <MotionConfig reducedMotion={preferences.reducedMotion ? 'always' : 'user'}>
      <BrowserRouter>
        <NativeLifecycleBridge />
        <AppShell>
          <AppRoutes />
        </AppShell>
      </BrowserRouter>
    </MotionConfig>
  );
}

export function App() {
  return (
    <AppProvider>
      <MotionAwareShell />
    </AppProvider>
  );
}

export default App;
