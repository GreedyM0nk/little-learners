import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { AppProvider } from './AppContext';
import { AppShell } from './AppShell';
import { HomePage } from './HomePage';
import { ParentSettingsPage } from './ParentSettingsPage';
import { moduleRegistry } from '@/core/modules/registry';

export function AppRoutes() {
  const modules = moduleRegistry.getAll();

  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/settings" element={<ParentSettingsPage />} />
      {modules.map((mod) => {
        const Component = mod.component;
        return <Route key={mod.id} path={`${mod.route}/*`} element={<Component />} />;
      })}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AppProvider>
        <BrowserRouter>
          <AppShell>
            <AppRoutes />
          </AppShell>
        </BrowserRouter>
      </AppProvider>
    </MotionConfig>
  );
}

export default App;
