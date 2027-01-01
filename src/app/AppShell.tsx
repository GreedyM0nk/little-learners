import { useEffect, useRef, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { BookOpen, Compass, Home, Lock, ShieldCheck, Volume2, VolumeX, WifiOff } from 'lucide-react';
import { motion } from 'framer-motion';
import { useApp } from './AppContext';
import { moduleRegistry } from '@/core/modules/registry';
import { isModuleEnabled } from '@/core/storage/preferences';
import { audioService } from '@/core/audio/audioService';
import { progressTracker } from '@/core/progress/types';
import { PAGE_TRANSITION } from '@/core/animation/presets';
import { KalpikaLogo } from '@/shared/components/kalpika';
import { LanguageSelector } from '@/shared/components/LanguageSelector';

export function AppShell({ children }: { children: ReactNode }) {
  const { t } = useTranslation();
  const location = useLocation();
  const {
    activeLanguage,
    preferences,
    toggleMute,
    isOnline,
    isSpeaking,
    voiceUnavailableLocale,
    parentUnlocked,
  } = useApp();

  const soundOn = preferences.sfxEnabled || preferences.voiceEnabled;
  const enabledModules = moduleRegistry
    .getAll()
    .filter((mod) => isModuleEnabled(preferences, mod.id));

  const lastTrackedPathRef = useRef<string | null>(null);

  // Track module_opened on EVERY navigation into a learning module (direct URL, Learn hub, quick picks, nav bar)
  useEffect(() => {
    const matched = enabledModules.find(
      (mod) => location.pathname === mod.route || location.pathname.startsWith(`${mod.route}/`)
    );
    if (!matched) {
      lastTrackedPathRef.current = null;
      return;
    }
    const visitKey = `${activeLanguage.code}:${matched.id}`;
    if (lastTrackedPathRef.current === visitKey) return;
    lastTrackedPathRef.current = visitKey;
    void progressTracker.recordEvent({
      moduleId: matched.id,
      languageCode: activeLanguage.code,
      type: 'module_opened',
    });
  }, [activeLanguage.code, enabledModules, location.pathname]);

  const isHome = location.pathname === '/';
  const isStories = location.pathname.startsWith('/stories');
  const isParent =
    location.pathname.startsWith('/dashboard') || location.pathname.startsWith('/settings');
  const isLearn =
    location.pathname.startsWith('/learn') ||
    enabledModules.some(
      (mod) =>
        mod.id !== 'stories' &&
        (location.pathname === mod.route || location.pathname.startsWith(`${mod.route}/`))
    );

  const navItems = [
    {
      id: 'home',
      to: '/',
      label: t('app.home'),
      icon: Home,
      active: isHome,
      activeBg: 'var(--kp-pale-lavender)',
      activeColor: 'var(--kp-lavender-dark)',
    },
    {
      id: 'learn',
      to: '/learn',
      label: t('app.learnNavLabel'),
      icon: Compass,
      active: isLearn,
      activeBg: 'var(--kp-pale-blue)',
      activeColor: 'var(--kp-sky-dark)',
    },
    {
      id: 'stories',
      to: '/stories',
      label: t('app.storiesNavLabel'),
      icon: BookOpen,
      active: isStories,
      activeBg: 'var(--kp-cream)',
      activeColor: 'var(--kp-coral-dark)',
    },
    {
      id: 'parent',
      to: '/dashboard',
      label: t('app.parentNavLabel'),
      icon: parentUnlocked ? ShieldCheck : Lock,
      active: isParent,
      activeBg: 'var(--kp-pale-green)',
      activeColor: 'var(--kp-aqua-dark)',
    },
  ];

  return (
    <div className="min-h-dvh flex flex-col">
      {/* Top branded Kalpika header */}
      <header className="safe-top sticky top-0 z-30 backdrop-blur-md bg-[color-mix(in_srgb,var(--ll-bg)_90%,transparent)] border-b-2 border-[var(--ll-border)]">
        <div className="safe-x mx-auto flex w-full max-w-5xl items-center justify-between gap-2 py-2 sm:px-6">
          <Link
            to="/"
            onClick={() => audioService.playSfx('tap')}
            className="toy-press flex min-w-0 items-center rounded-2xl pr-1"
            aria-label={`${t('app.title')} ${t('app.subtitle')}`}
          >
            <KalpikaLogo compact />
          </Link>

          <div className="flex items-center gap-2">
            <div className="hidden md:flex">
              <LanguageSelector compact />
            </div>

            {!isOnline && (
              <span
                className="inline-flex items-center gap-1 rounded-full bg-[var(--ll-surface-soft)] px-3 py-1.5 text-xs font-bold text-[var(--ll-ink-muted)]"
                title={t('app.offlineReady')}
                data-testid="offline-badge"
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
              data-testid="header-parent-settings"
              className="toy-press flex h-12 w-12 items-center justify-center rounded-2xl border-2 cursor-pointer"
              style={{
                backgroundColor: isParent ? 'var(--ll-grape)' : 'var(--ll-surface)',
                borderColor: isParent ? 'var(--ll-grape-dark)' : 'var(--ll-border)',
                color: isParent ? '#ffffff' : 'var(--ll-ink)',
                boxShadow: `0 4px 0 ${isParent ? 'var(--ll-grape-dark)' : 'var(--ll-border)'}`,
              }}
            >
              {parentUnlocked ? (
                <ShieldCheck className="h-6 w-6" aria-hidden="true" />
              ) : (
                <Lock className="h-6 w-6" aria-hidden="true" />
              )}
            </Link>
          </div>
        </div>
        {voiceUnavailableLocale && soundOn && (
          <div
            role="status"
            aria-live="polite"
            data-testid="voice-unavailable-banner"
            className="border-t border-[var(--ll-border)] bg-[#FFFBEB] px-3 py-1 text-center text-xs font-bold text-[#92400E]"
          >
            {t('app.voiceUnavailableHint')}
          </div>
        )}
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

      {/* Clean 4-item toddler-friendly navigation bar (no horizontal scroll) */}
      <nav
        aria-label={t('app.activitiesNavLabel')}
        data-testid="bottom-nav"
        className="safe-bottom fixed bottom-0 left-0 right-0 z-30 border-t-2 border-[var(--ll-border)] bg-[color-mix(in_srgb,var(--ll-surface)_96%,transparent)] backdrop-blur-md sm:static sm:border-t-0 sm:bg-transparent sm:backdrop-blur-none sm:pb-5"
      >
        <div className="mx-auto grid max-w-lg grid-cols-4 gap-1.5 px-2.5 py-2 sm:rounded-full sm:border-2 sm:border-[var(--ll-border)] sm:bg-[var(--ll-surface)] sm:px-3 sm:shadow-sm">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.id}
                to={item.to}
                data-testid={`nav-${item.id}`}
                onClick={() => audioService.playSfx('tap')}
                className="toy-press flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-2xl px-1 py-1.5 text-xs font-extrabold transition-colors sm:min-h-12 sm:flex-row sm:gap-2 sm:px-3 sm:text-sm"
                style={{
                  backgroundColor: item.active ? item.activeBg : 'transparent',
                  color: item.active ? item.activeColor : 'var(--ll-ink-muted)',
                }}
                aria-current={item.active ? 'page' : undefined}
              >
                <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span className="truncate max-w-full">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
