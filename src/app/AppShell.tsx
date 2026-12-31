import type { ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Home, Settings, Volume2, VolumeX, WifiOff } from 'lucide-react';
import { motion } from 'framer-motion';
import { useApp } from './AppContext';
import { moduleRegistry } from '@/core/modules/registry';
import { isModuleEnabled } from '@/core/storage/preferences';
import { audioService } from '@/core/audio/audioService';
import { PAGE_TRANSITION } from '@/core/animation/presets';
import { MascotFace } from '@/shared/components/MascotFace';

export function AppShell({ children }: { children: ReactNode }) {
  const { t } = useTranslation();
  const location = useLocation();
  const { preferences, toggleMute, isOnline, isSpeaking } = useApp();

  const soundOn = preferences.sfxEnabled || preferences.voiceEnabled;
  const modules = moduleRegistry
    .getAll()
    .filter((mod) => isModuleEnabled(preferences, mod.id));
  const isHome = location.pathname === '/';

  return (
    <div className="min-h-dvh flex flex-col">
      {/* Top friendly header */}
      <header className="sticky top-0 z-30 backdrop-blur-md bg-[color-mix(in_srgb,var(--ll-bg)_88%,transparent)] border-b-2 border-[var(--ll-border)]">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-2 px-3 py-2.5 sm:px-6">
          <Link
            to="/"
            onClick={() => audioService.playSfx('tap')}
            className="toy-press flex items-center gap-2.5 rounded-2xl pr-2"
            aria-label={t('app.home')}
          >
            <MascotFace size={46} className="shrink-0 drop-shadow-sm" />
            <div className="leading-tight">
              <span className="block font-display text-lg font-extrabold text-[var(--ll-ink)] sm:text-2xl">
                {t('app.title')}
              </span>
              <span className="hidden text-xs font-semibold text-[var(--ll-ink-muted)] sm:block">
                {t('app.noAdsBadge')}
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-2">
            {!isOnline && (
              <span
                className="inline-flex items-center gap-1 rounded-full bg-[var(--ll-surface-soft)] px-3 py-1.5 text-xs font-bold text-[var(--ll-ink-muted)]"
                title={t('app.offlineReady')}
              >
                <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">{t('app.offlineReady')}</span>
              </span>
            )}

            <button
              type="button"
              onClick={toggleMute}
              aria-label={soundOn ? t('app.soundOn') : t('app.soundOff')}
              aria-pressed={soundOn}
              className="toy-press relative flex h-12 w-12 items-center justify-center rounded-2xl border-2 cursor-pointer"
              style={{
                backgroundColor: soundOn ? 'var(--ll-mint)' : 'var(--ll-surface-soft)',
                borderColor: soundOn ? 'var(--ll-mint-dark)' : 'var(--ll-border)',
                color: soundOn ? '#ffffff' : 'var(--ll-ink-muted)',
                boxShadow: `0 4px 0 ${soundOn ? 'var(--ll-mint-dark)' : 'var(--ll-border)'}`,
              }}
            >
              {soundOn ? <Volume2 className="h-6 w-6" /> : <VolumeX className="h-6 w-6" />}
              {isSpeaking && soundOn && (
                <span
                  aria-hidden="true"
                  className="absolute -top-1 -right-1 h-3.5 w-3.5 rounded-full bg-[var(--ll-primary)] ring-2 ring-white animate-pulse"
                />
              )}
            </button>

            <Link
              to="/settings"
              onClick={() => audioService.playSfx('tap')}
              aria-label={t('app.settings')}
              className="toy-press flex h-12 w-12 items-center justify-center rounded-2xl border-2 cursor-pointer"
              style={{
                backgroundColor:
                  location.pathname === '/settings' ? 'var(--ll-grape)' : 'var(--ll-surface)',
                borderColor:
                  location.pathname === '/settings' ? 'var(--ll-grape-dark)' : 'var(--ll-border)',
                color: location.pathname === '/settings' ? '#ffffff' : 'var(--ll-ink)',
                boxShadow: `0 4px 0 ${location.pathname === '/settings' ? 'var(--ll-grape-dark)' : 'var(--ll-border)'}`,
              }}
            >
              <Settings className="h-6 w-6" />
            </Link>
          </div>
        </div>
      </header>

      {/* Main content area */}
      <main className="mx-auto w-full max-w-5xl flex-1 px-3 py-4 sm:px-6 sm:py-6 pb-24 sm:pb-10">
        <motion.div
          key={location.pathname}
          initial={PAGE_TRANSITION.initial}
          animate={PAGE_TRANSITION.animate}
          transition={PAGE_TRANSITION.transition}
        >
          {children}
        </motion.div>
      </main>

      {/* Mobile-first icon navigation dock */}
      <nav
        aria-label={t('app.activitiesNavLabel')}
        className="safe-bottom fixed bottom-0 left-0 right-0 z-30 border-t-2 border-[var(--ll-border)] bg-[color-mix(in_srgb,var(--ll-surface)_95%,transparent)] backdrop-blur-md sm:static sm:border-t-0 sm:bg-transparent sm:backdrop-blur-none sm:pb-5"
      >
        <div className="mx-auto flex max-w-3xl items-center justify-around gap-0.5 px-1 py-2 sm:gap-2 sm:rounded-full sm:border-2 sm:border-[var(--ll-border)] sm:bg-[var(--ll-surface)] sm:px-3 sm:shadow-sm">
          <Link
            to="/"
            onClick={() => audioService.playSfx('tap')}
            className="flex min-h-12 min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-2xl px-0.5 py-1.5 text-[9px] font-extrabold transition-colors sm:px-2.5 sm:text-xs"
            style={{
              backgroundColor: isHome ? 'var(--ll-surface-soft)' : 'transparent',
              color: isHome ? 'var(--ll-primary-dark)' : 'var(--ll-ink-muted)',
            }}
            aria-current={isHome ? 'page' : undefined}
          >
            <Home className="h-4 w-4 shrink-0 sm:h-5 sm:w-5" aria-hidden="true" />
            <span className="truncate max-w-full">{t('app.home')}</span>
          </Link>

          {modules.map((mod) => {
            const active = location.pathname.startsWith(mod.route);
            const Icon = mod.icon;
            return (
              <Link
                key={mod.id}
                to={mod.route}
                onClick={() => audioService.playSfx('tap')}
                className="flex min-h-12 min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-2xl px-0.5 py-1.5 text-[9px] font-extrabold transition-colors sm:px-2.5 sm:text-xs"
                style={{
                  backgroundColor: active ? mod.accentTint : 'transparent',
                  color: active ? mod.accentDark : 'var(--ll-ink-muted)',
                }}
                aria-current={active ? 'page' : undefined}
              >
                <Icon className="h-4 w-4 shrink-0 sm:h-5 sm:w-5" aria-hidden="true" />
                <span className="truncate max-w-full">{t(mod.shortTitleKey)}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
