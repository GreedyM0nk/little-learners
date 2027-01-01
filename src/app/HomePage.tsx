import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { ArrowRight, BookOpen, Compass, Play, Sparkles } from 'lucide-react';
import { moduleRegistry } from '@/core/modules/registry';
import { isModuleEnabled } from '@/core/storage/preferences';
import { audioService } from '@/core/audio/audioService';
import { SOFT_EASE } from '@/core/animation/presets';
import { LanguageSelector } from '@/shared/components/LanguageSelector';
import { KalpikaCloudMascot, KalpikaRobotMascot, KalpikaSkyDecor } from '@/shared/components/kalpika';
import { useApp } from './AppContext';

const QUICK_PICK_IDS = ['alphabet', 'numbers', 'animals'];

export function HomePage() {
  const { t } = useTranslation();
  const { activeLanguage, preferences } = useApp();

  const allEnabled = moduleRegistry
    .getAll()
    .filter((mod) => isModuleEnabled(preferences, mod.id));

  const storiesEnabled = allEnabled.some((mod) => mod.id === 'stories');
  const learningModules = allEnabled.filter((mod) => mod.id !== 'stories');
  const quickPicks = QUICK_PICK_IDS.map((id) =>
    learningModules.find((mod) => mod.id === id)
  ).filter((mod): mod is NonNullable<typeof mod> => Boolean(mod));

  const handleOpen = (title: string) => {
    audioService.playSfx('pop');
    void audioService.speak(title, { locale: activeLanguage.locale, rate: 0.95 });
  };

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col items-center gap-6 py-1 sm:py-4">
      {/* Magical Kalpika sky hero */}
      <section className="kp-hero-sky relative w-full overflow-hidden rounded-[2.25rem] border-3 border-[#DDD5F3] px-5 py-7 text-center shadow-[0_10px_28px_-12px_rgba(52,54,95,0.16)] sm:px-10 sm:py-9">
        <KalpikaSkyDecor />

        <div className="relative z-10 flex flex-col items-center">
          {/* Playful mascots flanking welcome pill */}
          <div className="mb-3 flex items-center justify-center gap-4">
            <KalpikaCloudMascot width={74} className="kp-float-slow hidden sm:block" />
            <div className="kp-float">
              <KalpikaRobotMascot size={78} className="drop-shadow-md sm:h-[88px] sm:w-[88px]" />
            </div>
            <KalpikaCloudMascot width={68} className="kp-float hidden sm:block" />
          </div>

          <div className="mb-2.5 inline-flex items-center gap-1.5 rounded-full border border-[#E3DDF2] bg-white/85 px-4 py-1 text-xs font-extrabold text-[var(--kp-lavender-dark)] shadow-xs sm:text-sm">
            <Sparkles className="h-3.5 w-3.5 text-[var(--kp-yellow-dark)]" aria-hidden="true" />
            <span>{t('app.subtitle')}</span>
          </div>

          <h1 className="font-display text-3xl font-extrabold tracking-tight text-[var(--kp-twilight)] sm:text-5xl">
            {t('home.greeting')}
          </h1>
          <p className="mt-2 max-w-xl text-base font-semibold text-[var(--ll-ink-muted)] sm:text-xl">
            {t('home.chooseActivity')}
          </p>

          <div className="mt-5">
            <LanguageSelector />
          </div>
        </div>
      </section>

      {/* Primary magical destinations */}
      <div
        className={`grid w-full gap-4 sm:gap-6 ${storiesEnabled ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1 max-w-xl'}`}
      >
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={SOFT_EASE}>
          <Link
            to="/learn"
            data-testid="home-card-learn"
            onClick={() => handleOpen(t('home.openLearn'))}
            className="toy-press group flex h-full flex-col items-center justify-between gap-4 rounded-[2.25rem] border-4 border-[var(--kp-lavender)] bg-[var(--kp-pale-lavender)] p-6 text-center cursor-pointer sm:p-8"
            style={{ boxShadow: '0 10px 0 var(--kp-lavender-dark), 0 18px 28px -12px rgba(52, 54, 95, 0.16)' }}
          >
            <div
              className="flex h-22 w-22 items-center justify-center rounded-[1.75rem] bg-[var(--kp-lavender)] text-white transition-transform group-hover:scale-105 sm:h-26 sm:w-26"
              style={{ boxShadow: '0 6px 0 var(--kp-lavender-dark)' }}
            >
              <Compass className="h-11 w-11 sm:h-13 sm:w-13" aria-hidden="true" />
            </div>
            <div className="space-y-1.5">
              <h2 className="font-display text-3xl font-extrabold text-[var(--kp-twilight)]">
                {t('home.openLearn')}
              </h2>
              <p className="text-base font-semibold text-[var(--ll-ink-muted)] leading-snug">
                {t('home.openLearnDesc')}
              </p>
            </div>
            <span
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[var(--kp-yellow)] px-6 py-2 font-display text-lg font-extrabold text-[var(--kp-twilight)]"
              style={{ boxShadow: '0 4px 0 var(--kp-yellow-dark)' }}
            >
              <Play className="h-5 w-5 fill-current" aria-hidden="true" />
              {t('home.playNow')}
            </span>
          </Link>
        </motion.div>

        {storiesEnabled && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...SOFT_EASE, delay: 0.06 }}
          >
            <Link
              to="/stories"
              data-testid="home-card-stories"
              onClick={() => handleOpen(t('home.openStories'))}
              className="toy-press group flex h-full flex-col items-center justify-between gap-4 rounded-[2.25rem] border-4 border-[var(--kp-coral)] bg-[var(--kp-cream)] p-6 text-center cursor-pointer sm:p-8"
              style={{ boxShadow: '0 10px 0 var(--kp-coral-dark), 0 18px 28px -12px rgba(52, 54, 95, 0.16)' }}
            >
              <div
                className="flex h-22 w-22 items-center justify-center rounded-[1.75rem] bg-[var(--kp-coral)] text-white transition-transform group-hover:scale-105 sm:h-26 sm:w-26"
                style={{ boxShadow: '0 6px 0 var(--kp-coral-dark)' }}
              >
                <BookOpen className="h-11 w-11 sm:h-13 sm:w-13" aria-hidden="true" />
              </div>
              <div className="space-y-1.5">
                <h2 className="font-display text-3xl font-extrabold text-[var(--kp-twilight)]">
                  {t('home.openStories')}
                </h2>
                <p className="text-base font-semibold text-[var(--ll-ink-muted)] leading-snug">
                  {t('home.openStoriesDesc')}
                </p>
              </div>
              <span
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[var(--kp-coral)] px-6 py-2 font-display text-lg font-bold text-white"
                style={{ boxShadow: '0 4px 0 var(--kp-coral-dark)' }}
              >
                <Play className="h-5 w-5 fill-current" aria-hidden="true" />
                {t('home.playNow')}
              </span>
            </Link>
          </motion.div>
        )}
      </div>

      {/* Compact Quick Picks row */}
      {quickPicks.length > 0 && (
        <section className="w-full space-y-3" aria-labelledby="home-quick-picks">
          <div className="flex items-center justify-between gap-2 px-1">
            <h2
              id="home-quick-picks"
              className="font-display text-xl font-extrabold text-[var(--kp-twilight)] sm:text-2xl"
            >
              {t('home.favoritesHeading')}
            </h2>
            <Link
              to="/learn"
              data-testid="home-see-all"
              onClick={() => audioService.playSfx('tap')}
              className="inline-flex min-h-10 items-center gap-1 rounded-full px-3 font-display text-sm font-extrabold text-[var(--kp-lavender-dark)] hover:bg-[var(--kp-pale-lavender)]"
            >
              {t('home.seeAllModules')}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <div className="grid grid-cols-3 gap-3 sm:gap-4">
            {quickPicks.map((mod) => {
              const Icon = mod.icon;
              const title = t(mod.titleKey);
              return (
                <Link
                  key={mod.id}
                  to={mod.route}
                  data-testid={`home-module-${mod.id}`}
                  onClick={() => handleOpen(title)}
                  className="toy-press flex flex-col items-center justify-center gap-2 rounded-[1.5rem] border-3 p-3.5 text-center cursor-pointer sm:p-4"
                  style={{
                    backgroundColor: mod.accentTint,
                    borderColor: mod.accentColor,
                    boxShadow: `0 6px 0 ${mod.accentDark}`,
                  }}
                >
                  <div
                    className="flex h-12 w-12 items-center justify-center rounded-2xl text-white sm:h-14 sm:w-14"
                    style={{ backgroundColor: mod.accentColor }}
                  >
                    {mod.badgeText ? (
                      <span className="font-display text-xl font-extrabold sm:text-2xl">
                        {mod.badgeText}
                      </span>
                    ) : (
                      <Icon className="h-6 w-6 sm:h-7 sm:w-7" aria-hidden="true" />
                    )}
                  </div>
                  <span className="font-display text-sm font-extrabold text-[var(--kp-twilight)] sm:text-base">
                    {t(mod.shortTitleKey)}
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      <p className="text-center text-sm font-bold text-[var(--ll-ink-muted)]">
        {t('app.tapToStartAudio')}
      </p>
    </div>
  );
}
