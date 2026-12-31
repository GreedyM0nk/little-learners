import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { Play, Sparkles } from 'lucide-react';
import { moduleRegistry } from '@/core/modules/registry';
import { audioService } from '@/core/audio/audioService';
import { progressTracker } from '@/core/progress/types';
import { SOFT_EASE } from '@/core/animation/presets';
import { useApp } from './AppContext';

export function HomePage() {
  const { t } = useTranslation();
  const { activeLanguage } = useApp();
  const modules = moduleRegistry.getAll();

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
    <div className="flex flex-col items-center gap-6 py-2 sm:py-6">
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
      <div className="grid w-full max-w-3xl grid-cols-1 gap-5 sm:grid-cols-2">
        {modules.map((mod, idx) => {
          const Icon = mod.icon;
          const title = t(mod.titleKey);
          return (
            <motion.div
              key={mod.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ ...SOFT_EASE, delay: idx * 0.06 }}
            >
              <Link
                to={mod.route}
                onClick={() => handleModuleClick(mod.id, title)}
                className="toy-press group flex h-full flex-col items-center justify-between gap-5 rounded-[2rem] border-3 p-6 text-center cursor-pointer sm:p-8"
                style={{
                  backgroundColor: mod.accentTint,
                  borderColor: mod.accentColor,
                  boxShadow: `0 10px 0 ${mod.accentDark}, 0 18px 28px -12px rgba(42, 45, 67, 0.18)`,
                }}
              >
                <div
                  className="flex h-24 w-24 items-center justify-center rounded-[1.75rem] text-white transition-transform group-hover:scale-105 sm:h-28 sm:w-28"
                  style={{
                    backgroundColor: mod.accentColor,
                    boxShadow: `0 6px 0 ${mod.accentDark}`,
                  }}
                >
                  {mod.badgeText ? (
                    <span className="font-display text-4xl font-extrabold sm:text-5xl">
                      {mod.badgeText}
                    </span>
                  ) : (
                    <Icon className="h-12 w-12" aria-hidden="true" />
                  )}
                </div>

                <div className="space-y-1.5">
                  <h2 className="font-display text-2xl font-extrabold text-[var(--ll-ink)] sm:text-3xl">
                    {title}
                  </h2>
                  <p className="text-base font-semibold text-[var(--ll-ink-muted)] leading-snug">
                    {t(mod.descriptionKey)}
                  </p>
                </div>

                <span
                  className="inline-flex min-h-13 items-center justify-center gap-2 rounded-full px-6 py-2.5 font-display text-lg font-bold text-white"
                  style={{
                    backgroundColor: mod.accentColor,
                    boxShadow: `0 4px 0 ${mod.accentDark}`,
                  }}
                >
                  <Play className="h-5 w-5 fill-current" aria-hidden="true" />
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
