import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { Play, Sparkles } from 'lucide-react';
import { moduleRegistry } from '@/core/modules/registry';
import { isModuleEnabled } from '@/core/storage/preferences';
import { audioService } from '@/core/audio/audioService';
import { progressTracker } from '@/core/progress/types';
import { SOFT_EASE } from '@/core/animation/presets';
import { useApp } from './AppContext';

export function HomePage() {
  const { t } = useTranslation();
  const { activeLanguage, preferences } = useApp();
  const modules = moduleRegistry
    .getAll()
    .filter((mod) => isModuleEnabled(preferences, mod.id));

  const handleModuleClick = (moduleId: string, title: string) => {
    audioService.playSfx('pop');
    void audioService.speak(title, { locale: activeLanguage.locale, rate: 0.95 });
    void progressTracker.recordEvent({
      moduleId,
      languageCode: activeLanguage.code,
      type: 'module_opened',
    });
  };

  return (
    <div className="flex flex-col items-center gap-6 py-2 sm:py-4">
      <div className="text-center">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-[var(--ll-surface-soft)] px-4 py-1.5 text-sm font-extrabold text-[var(--ll-primary-dark)] mb-3">
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          <span>{t('app.tagline')}</span>
        </div>
        <h1 className="font-display text-4xl font-extrabold tracking-tight text-[var(--ll-ink)] sm:text-5xl">
          {t('home.greeting')}
        </h1>
        <p className="mt-2 text-lg font-semibold text-[var(--ll-ink-muted)] sm:text-xl">
          {t('home.chooseActivity')}
        </p>
      </div>

      {/* Dynamic module launcher grid generated from ModuleRegistry */}
      <div className="grid w-full max-w-5xl grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 sm:gap-5">
        {modules.map((mod, idx) => {
          const Icon = mod.icon;
          const title = t(mod.titleKey);
          return (
            <motion.div
              key={mod.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ ...SOFT_EASE, delay: idx * 0.05 }}
            >
              <Link
                to={mod.route}
                data-testid={`home-module-${mod.id}`}
                onClick={() => handleModuleClick(mod.id, title)}
                className="toy-press group flex h-full flex-col items-center justify-between gap-4 rounded-[2rem] border-3 p-5 text-center cursor-pointer sm:p-6"
                style={{
                  backgroundColor: mod.accentTint,
                  borderColor: mod.accentColor,
                  boxShadow: `0 9px 0 ${mod.accentDark}, 0 16px 26px -12px rgba(42, 45, 67, 0.16)`,
                }}
              >
                <div
                  className="flex h-20 w-20 items-center justify-center rounded-[1.5rem] text-white transition-transform group-hover:scale-105 sm:h-22 sm:w-22"
                  style={{
                    backgroundColor: mod.accentColor,
                    boxShadow: `0 6px 0 ${mod.accentDark}`,
                  }}
                >
                  {mod.badgeText ? (
                    <span className="font-display text-3xl font-extrabold sm:text-4xl">
                      {mod.badgeText}
                    </span>
                  ) : (
                    <Icon className="h-10 w-10 sm:h-11 sm:w-11" aria-hidden="true" />
                  )}
                </div>

                <div className="space-y-1">
                  <h2 className="font-display text-2xl font-extrabold text-[var(--ll-ink)]">
                    {title}
                  </h2>
                  <p className="text-sm font-semibold text-[var(--ll-ink-muted)] leading-snug sm:text-base">
                    {t(mod.descriptionKey)}
                  </p>
                </div>

                <span
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-5 py-2 font-display text-base font-bold text-white"
                  style={{
                    backgroundColor: mod.accentColor,
                    boxShadow: `0 4px 0 ${mod.accentDark}`,
                  }}
                >
                  <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                  {t('home.playNow')}
                </span>
              </Link>
            </motion.div>
          );
        })}
      </div>

      <p className="text-center text-sm font-bold text-[var(--ll-ink-muted)]">
        {t('app.tapToStartAudio')}
      </p>
    </div>
  );
}
