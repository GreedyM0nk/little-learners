import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { Compass, Play, Sparkles } from 'lucide-react';
import { moduleRegistry } from '@/core/modules/registry';
import type { LearningModuleDefinition } from '@/core/modules/types';
import { isModuleEnabled } from '@/core/storage/preferences';
import { audioService } from '@/core/audio/audioService';
import { SOFT_EASE } from '@/core/animation/presets';
import { KalpikaCloudMascot, KalpikaSkyDecor } from '@/shared/components/kalpika';
import { useApp } from './AppContext';

const CORE_MODULE_IDS = new Set(['alphabet', 'numbers', 'calculator', 'colors', 'shapes']);

function ModuleCard({
  mod,
  index,
  onSelect,
}: {
  mod: LearningModuleDefinition;
  index: number;
  onSelect: (title: string) => void;
}) {
  const { t } = useTranslation();
  const Icon = mod.icon;
  const title = t(mod.titleKey);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ ...SOFT_EASE, delay: Math.min(index * 0.04, 0.24) }}
    >
      <Link
        to={mod.route}
        data-testid={`learn-module-${mod.id}`}
        onClick={() => onSelect(title)}
        className="toy-press group flex h-full flex-col items-center justify-between gap-3 rounded-[2rem] border-3 p-5 text-center cursor-pointer sm:p-6"
        style={{
          backgroundColor: mod.accentTint,
          borderColor: mod.accentColor,
          boxShadow: `0 9px 0 ${mod.accentDark}, 0 16px 26px -12px rgba(52, 54, 95, 0.14)`,
        }}
      >
        <div
          className="flex h-20 w-20 items-center justify-center rounded-[1.5rem] text-white transition-transform group-hover:scale-105 sm:h-24 sm:w-24"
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
            <Icon className="h-10 w-10 sm:h-12 sm:w-12" aria-hidden="true" />
          )}
        </div>

        <div className="space-y-1">
          <h3 className="font-display text-2xl font-extrabold text-[var(--kp-twilight)]">{title}</h3>
          <p className="text-sm font-semibold text-[var(--ll-ink-muted)] leading-snug sm:text-base">
            {t(mod.descriptionKey)}
          </p>
        </div>

        <span
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 py-2 font-display text-base font-bold text-white"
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
}

/**
 * Illustrated Kalpika Learn Hub presenting all enabled magical learning destinations
 * grouped into foundational skills and world discovery.
 */
export function LearnPage() {
  const { t } = useTranslation();
  const { activeLanguage, preferences } = useApp();

  const allLearningModules = moduleRegistry
    .getAll()
    .filter((mod) => mod.id !== 'stories' && isModuleEnabled(preferences, mod.id));

  const coreModules = allLearningModules.filter((mod) => CORE_MODULE_IDS.has(mod.id));
  const worldModules = allLearningModules.filter((mod) => !CORE_MODULE_IDS.has(mod.id));

  const handleModuleSelect = (title: string) => {
    audioService.playSfx('pop');
    void audioService.speak(title, { locale: activeLanguage.locale, rate: 0.95 });
  };

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-7 py-2 sm:py-4" data-testid="learn-hub">
      <div className="kp-hero-sky relative overflow-hidden rounded-[2rem] border-2 border-[#DDD5F3] px-5 py-6 text-center shadow-xs sm:px-8 sm:py-7">
        <KalpikaSkyDecor />
        <div className="relative z-10 flex flex-col items-center">
          <div className="mb-2.5 inline-flex items-center gap-2 rounded-full border border-[#E3DDF2] bg-white/85 px-4 py-1 text-xs font-extrabold text-[var(--kp-lavender-dark)] sm:text-sm">
            <Compass className="h-4 w-4" aria-hidden="true" />
            <span>{t('app.learnNavLabel')}</span>
          </div>
          <div className="flex items-center justify-center gap-3">
            <KalpikaCloudMascot width={56} className="kp-float-slow hidden sm:block" />
            <h1 className="font-display text-3xl font-extrabold tracking-tight text-[var(--kp-twilight)] sm:text-5xl">
              {t('learn.title')}
            </h1>
            <KalpikaCloudMascot width={50} className="kp-float hidden sm:block" />
          </div>
          <p className="mt-2 max-w-xl text-base font-semibold text-[var(--ll-ink-muted)] sm:text-lg">
            {t('learn.subtitle')}
          </p>
        </div>
      </div>

      {allLearningModules.length === 0 ? (
        <div className="rounded-[2rem] border-2 border-[var(--ll-border)] bg-[var(--ll-surface)] p-8 text-center font-display text-lg font-bold text-[var(--ll-ink-muted)]">
          {t('learn.emptyMessage')}
        </div>
      ) : (
        <>
          {coreModules.length > 0 && (
            <section aria-labelledby="learn-core-heading" className="flex flex-col gap-4">
              <div className="flex items-center gap-2 px-1">
                <Sparkles className="h-5 w-5 text-[var(--ll-primary)]" aria-hidden="true" />
                <h2
                  id="learn-core-heading"
                  className="font-display text-2xl font-extrabold text-[var(--ll-ink)]"
                >
                  {t('learn.coreHeading')}
                </h2>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 sm:gap-5">
                {coreModules.map((mod, idx) => (
                  <ModuleCard key={mod.id} mod={mod} index={idx} onSelect={handleModuleSelect} />
                ))}
              </div>
            </section>
          )}

          {worldModules.length > 0 && (
            <section aria-labelledby="learn-world-heading" className="flex flex-col gap-4">
              <div className="flex items-center gap-2 px-1">
                <Compass className="h-5 w-5 text-[var(--ll-secondary-dark)]" aria-hidden="true" />
                <h2
                  id="learn-world-heading"
                  className="font-display text-2xl font-extrabold text-[var(--ll-ink)]"
                >
                  {t('learn.worldHeading')}
                </h2>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 sm:gap-5">
                {worldModules.map((mod, idx) => (
                  <ModuleCard key={mod.id} mod={mod} index={idx} onSelect={handleModuleSelect} />
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
