import { Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { AppProvider, useApp } from './AppContext';
import { AppShell } from './AppShell';
import { HomePage } from './HomePage';
import { ParentSettingsPage } from './ParentSettingsPage';
import { moduleRegistry } from '@/core/modules/registry';
import { isModuleEnabled } from '@/core/storage/preferences';

function ModuleLoadingFallback() {
  const { t } = useTranslation();
  return (
    <div
      className="flex min-h-48 items-center justify-center rounded-[2rem] border-2 border-[var(--ll-border)] bg-[var(--ll-surface)] p-8 text-center font-display text-lg font-bold text-[var(--ll-ink-muted)]"
      role="status"
      aria-live="polite"
    >
      {t('app.loadingModule')}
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
        <Route path="/settings" element={<ParentSettingsPage />} />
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
