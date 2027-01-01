import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { BarChart3, Lock, RotateCcw, ShieldCheck, Volume2, Palette, Sparkles, Check, LayoutGrid } from 'lucide-react';
import { useApp } from './AppContext';
import { THEMES } from '@/core/theme/themes';
import { audioService } from '@/core/audio/audioService';
import { moduleRegistry } from '@/core/modules/registry';
import { isModuleEnabled, type QuizDifficultyLevel } from '@/core/storage/preferences';
import { CountingObjectIcon } from '@/shared/components/CountingObjectIcon';
import { PlayCard } from '@/shared/components/PlayCard';
import { BigButton } from '@/shared/components/BigButton';
import { ParentGate } from './ParentGate';

function ToggleRow({
  label,
  description,
  checked,
  onChange,
  testId,
}: {
  label: string;
  description: string;
  checked: boolean;
  onChange: (next: boolean) => void;
  testId?: string;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-3 border-b border-[var(--ll-border)] last:border-b-0">
      <div>
        <div className="font-display text-lg font-bold text-[var(--ll-ink)]">{label}</div>
        <div className="text-sm font-semibold text-[var(--ll-ink-muted)]">{description}</div>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        data-testid={testId}
        onClick={() => onChange(!checked)}
        className="relative h-9 w-16 shrink-0 rounded-full transition-colors cursor-pointer"
        style={{
          backgroundColor: checked ? 'var(--ll-mint)' : '#CBD5E1',
        }}
      >
        <span
          className="block h-7 w-7 rounded-full bg-white shadow transition-transform"
          style={{
            transform: checked ? 'translateX(32px)' : 'translateX(4px)',
          }}
        />
      </button>
    </div>
  );
}

function VolumeSlider({
  id,
  label,
  value,
  onChange,
  testId,
}: {
  id: string;
  label: string;
  value: number;
  onChange: (next: number) => void;
  testId: string;
}) {
  const percent = Math.round(value * 100);
  return (
    <div className="mb-4">
      <div className="mb-2 flex items-center justify-between font-bold text-[var(--ll-ink)]">
        <label htmlFor={id}>{label}</label>
        <span data-testid={`${testId}-value`}>{percent}%</span>
      </div>
      <input
        id={id}
        data-testid={testId}
        type="range"
        min={0}
        max={100}
        step={5}
        value={percent}
        onChange={(e) => onChange(Number(e.target.value) / 100)}
        className="h-3 w-full accent-[var(--ll-primary)] cursor-pointer"
      />
    </div>
  );
}

export function ParentSettingsPage() {
  const { t } = useTranslation();
  const {
    preferences,
    updatePreferences,
    resetPreferences,
    availableLanguages: _availableLanguages,
    allLanguageMetadata,
    selectLanguage,
    activeLanguage,
    isOnline,
    parentUnlocked,
    unlockParent,
    lockParent,
  } = useApp();
  void _availableLanguages;
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetMessage, setResetMessage] = useState(false);
  const confirmTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (confirmTimerRef.current !== null) {
        window.clearTimeout(confirmTimerRef.current);
      }
    };
  }, []);

  if (!parentUnlocked) {
    return (
      <div className="py-4">
        <ParentGate
          title={t('dashboard.gateTitle')}
          description={t('settings.parentLockedHint')}
          promptLabel={t('dashboard.gatePrompt')}
          submitLabel={t('dashboard.gateSubmit')}
          errorLabel={t('dashboard.gateError')}
          onUnlock={unlockParent}
        />
      </div>
    );
  }

  const handleReset = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      if (confirmTimerRef.current !== null) {
        window.clearTimeout(confirmTimerRef.current);
      }
      confirmTimerRef.current = window.setTimeout(() => setConfirmReset(false), 5000);
      return;
    }
    if (confirmTimerRef.current !== null) {
      window.clearTimeout(confirmTimerRef.current);
      confirmTimerRef.current = null;
    }
    setConfirmReset(false);
    resetPreferences();
    setResetMessage(true);
    window.setTimeout(() => setResetMessage(false), 2500);
  };

  const handleTestSound = () => {
    audioService.playSuccess();
    void audioService.speak(t('home.greeting'), { locale: activeLanguage.locale });
  };

  const quizOptions: Array<{ id: QuizDifficultyLevel; label: string; desc: string }> = [
    { id: 'beginner', label: t('settings.quizBeginner'), desc: t('settings.quizBeginnerDesc') },
    {
      id: 'intermediate',
      label: t('settings.quizIntermediate'),
      desc: t('settings.quizIntermediateDesc'),
    },
    { id: 'advanced', label: t('settings.quizAdvanced'), desc: t('settings.quizAdvancedDesc') },
  ];

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3 text-center sm:text-start">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-[var(--ll-ink)] sm:text-4xl">
            {t('settings.title')}
          </h1>
          <p className="mt-1 text-base font-semibold text-[var(--ll-ink-muted)]">
            {t('settings.subtitle')}
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2">
          <Link
            to="/dashboard"
            data-testid="open-parent-dashboard"
            className="toy-press inline-flex min-h-11 items-center gap-2 rounded-2xl border-2 border-[var(--ll-grape)] bg-[var(--ll-surface)] px-4 py-2 font-display text-sm font-bold text-[var(--ll-grape-dark)]"
          >
            <BarChart3 className="h-4 w-4" aria-hidden="true" />
            {t('dashboard.openDashboard')}
          </Link>
          <button
            type="button"
            onClick={lockParent}
            data-testid="settings-lock-btn"
            className="toy-press inline-flex min-h-11 items-center gap-1.5 rounded-2xl border-2 border-[var(--ll-grape)] bg-[var(--ll-surface)] px-3.5 py-2 font-display text-sm font-bold text-[var(--ll-grape-dark)] cursor-pointer"
          >
            <Lock className="h-4 w-4" aria-hidden="true" />
            {t('app.lockParentLabel')}
          </button>
        </div>
      </div>

      {/* Audio & Voice */}
      <PlayCard className="p-5 sm:p-6">
        <div className="mb-3 flex items-center gap-2 text-[var(--ll-primary-dark)]">
          <Volume2 className="h-6 w-6" aria-hidden="true" />
          <h2 className="font-display text-xl font-extrabold">{t('settings.soundSection')}</h2>
        </div>

        <VolumeSlider
          id="speech-volume"
          label={t('settings.speechVolume')}
          value={preferences.speechVolume}
          onChange={(speechVolume) => updatePreferences({ speechVolume, volume: speechVolume })}
          testId="speech-volume"
        />

        <VolumeSlider
          id="sfx-volume"
          label={t('settings.sfxVolume')}
          value={preferences.sfxVolume}
          onChange={(sfxVolume) => updatePreferences({ sfxVolume })}
          testId="sfx-volume"
        />

        <ToggleRow
          label={t('settings.voiceLabel')}
          description={t('settings.voiceDesc')}
          checked={preferences.voiceEnabled}
          onChange={(voiceEnabled) => updatePreferences({ voiceEnabled })}
          testId="toggle-voice"
        />
        <ToggleRow
          label={t('settings.sfxLabel')}
          description={t('settings.sfxDesc')}
          checked={preferences.sfxEnabled}
          onChange={(sfxEnabled) => updatePreferences({ sfxEnabled })}
          testId="toggle-sfx"
        />
        <ToggleRow
          label={t('settings.autoPronounce')}
          description={t('settings.autoPronounceDesc')}
          checked={preferences.autoPronounce}
          onChange={(autoPronounce) => updatePreferences({ autoPronounce })}
          testId="toggle-auto-pronounce"
        />
        <ToggleRow
          label={t('settings.autoAdvance')}
          description={t('settings.autoAdvanceDesc')}
          checked={preferences.autoAdvance}
          onChange={(autoAdvance) => updatePreferences({ autoAdvance })}
          testId="toggle-auto-advance"
        />
        <ToggleRow
          label={t('settings.hapticsTitle')}
          description={t('settings.hapticsDesc')}
          checked={preferences.hapticsEnabled}
          onChange={(hapticsEnabled) => updatePreferences({ hapticsEnabled })}
          testId="toggle-haptics"
        />

        <div className="mt-4">
          <BigButton
            type="button"
            size="sm"
            color="var(--ll-secondary)"
            shadowColor="var(--ll-secondary-dark)"
            onClick={handleTestSound}
            data-testid="test-sound"
          >
            <Volume2 className="h-5 w-5" aria-hidden="true" />
            {t('settings.testSound')}
          </BigButton>
        </div>
      </PlayCard>

      {/* Learning Options */}
      <PlayCard className="p-5 sm:p-6">
        <div className="mb-3 flex items-center gap-2 text-[var(--ll-secondary-dark)]">
          <Sparkles className="h-6 w-6" aria-hidden="true" />
          <h2 className="font-display text-xl font-extrabold">{t('settings.learningSection')}</h2>
        </div>

        {/* Quiz difficulty (3 tiers) */}
        <div className="mb-5">
          <div className="font-display text-lg font-bold text-[var(--ll-ink)]">
            {t('settings.quizDifficulty')}
          </div>
          <p className="mb-2 text-sm font-semibold text-[var(--ll-ink-muted)]">
            {t('settings.quizDifficultyDesc')}
          </p>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            {quizOptions.map((opt) => {
              const selected = preferences.quizDifficulty === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    updatePreferences({ quizDifficulty: opt.id });
                    audioService.playUiTap();
                  }}
                  aria-pressed={selected}
                  data-testid={`quiz-difficulty-${opt.id}`}
                  className="toy-press rounded-2xl border-2 p-3 text-start cursor-pointer"
                  style={{
                    backgroundColor: selected ? 'var(--ll-surface-soft)' : 'var(--ll-surface)',
                    borderColor: selected ? 'var(--ll-primary)' : 'var(--ll-border)',
                    boxShadow: selected ? '0 4px 0 var(--ll-primary)' : '0 4px 0 var(--ll-border)',
                  }}
                >
                  <div className="flex items-center justify-between gap-1 font-display text-base font-extrabold text-[var(--ll-ink)]">
                    <span>{opt.label}</span>
                    {selected && <Check className="h-4 w-4 text-[var(--ll-primary-dark)]" />}
                  </div>
                  <p className="mt-0.5 text-xs font-bold text-[var(--ll-ink-muted)]">{opt.desc}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Calculator mode */}
        <div className="mb-4">
          <div className="mb-2 font-display text-lg font-bold text-[var(--ll-ink)]">
            {t('settings.difficulty')}
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {(['toddler', 'explorer'] as const).map((level) => {
              const selected = preferences.difficulty === level;
              return (
                <button
                  key={level}
                  type="button"
                  onClick={() => {
                    updatePreferences({ difficulty: level });
                    audioService.playUiTap();
                  }}
                  aria-pressed={selected}
                  data-testid={`difficulty-${level}`}
                  className="toy-press rounded-2xl border-2 p-4 text-start cursor-pointer"
                  style={{
                    backgroundColor: selected ? 'var(--ll-surface-soft)' : 'var(--ll-surface)',
                    borderColor: selected ? 'var(--ll-primary)' : 'var(--ll-border)',
                    boxShadow: selected ? '0 4px 0 var(--ll-primary)' : '0 4px 0 var(--ll-border)',
                  }}
                >
                  <div className="flex items-center justify-between gap-2 font-display text-lg font-extrabold text-[var(--ll-ink)]">
                    <span>
                      {level === 'toddler' ? t('settings.toddlerMode') : t('settings.explorerMode')}
                    </span>
                    {selected && <Check className="h-5 w-5 text-[var(--ll-primary-dark)]" />}
                  </div>
                  <p className="mt-1 text-sm font-semibold text-[var(--ll-ink-muted)]">
                    {level === 'toddler' ? t('settings.toddlerDesc') : t('settings.explorerDesc')}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        <ToggleRow
          label={t('settings.visualCountingMode')}
          description={t('settings.visualCountingModeDesc')}
          checked={preferences.visualCountingMode}
          onChange={(visualCountingMode) => updatePreferences({ visualCountingMode })}
          testId="toggle-visual-counting"
        />
        <ToggleRow
          label={t('settings.showCounting')}
          description={t('settings.showCountingDesc')}
          checked={preferences.showCountingObjects}
          onChange={(showCountingObjects) => updatePreferences({ showCountingObjects })}
          testId="toggle-counting"
        />
        <ToggleRow
          label={t('settings.showBothCases')}
          description={t('settings.showBothCasesDesc')}
          checked={preferences.showBothCases}
          onChange={(showBothCases) => updatePreferences({ showBothCases })}
          testId="toggle-cases"
        />
        <ToggleRow
          label={t('settings.reducedMotion')}
          description={t('settings.reducedMotionDesc')}
          checked={preferences.reducedMotion}
          onChange={(reducedMotion) => updatePreferences({ reducedMotion })}
          testId="toggle-reduced-motion"
        />

        {/* Global counting object picker (shared by Numbers & Calculator) */}
        <div className="mt-4 pt-3 border-t border-[var(--ll-border)]">
          <div className="mb-2 font-display text-lg font-bold text-[var(--ll-ink)]">
            {t('settings.countingObjectLabel')}
          </div>
          <div className="flex flex-wrap gap-2">
            {activeLanguage.calculator.countingSymbols.map((sym) => {
              const selected = preferences.countingObjectId === sym.id;
              return (
                <button
                  key={sym.id}
                  type="button"
                  data-testid={`settings-counting-${sym.id}`}
                  aria-pressed={selected}
                  onClick={() => {
                    updatePreferences({ countingObjectId: sym.id });
                    audioService.playUiTap();
                  }}
                  className="toy-press inline-flex min-h-11 items-center gap-2 rounded-2xl border-2 px-3 py-1.5 font-display text-sm font-bold capitalize cursor-pointer"
                  style={{
                    backgroundColor: selected ? 'var(--ll-surface-soft)' : 'var(--ll-surface)',
                    borderColor: selected ? sym.color : 'var(--ll-border)',
                    boxShadow: selected ? `0 3px 0 ${sym.color}` : '0 2px 0 var(--ll-border)',
                    color: 'var(--ll-ink)',
                  }}
                >
                  <CountingObjectIcon symbolId={sym.id} color={sym.color} size={20} />
                  <span>{sym.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </PlayCard>

      {/* Individual Module Visibility */}
      <PlayCard className="p-5 sm:p-6">
        <div className="mb-2 flex items-center gap-2 text-[var(--ll-primary-dark)]">
          <LayoutGrid className="h-6 w-6" aria-hidden="true" />
          <h2 className="font-display text-xl font-extrabold">{t('settings.modulesSection')}</h2>
        </div>
        <p className="mb-2 text-sm font-semibold text-[var(--ll-ink-muted)]">
          {t('settings.modulesSectionDesc')}
        </p>
        {moduleRegistry.getAll().map((mod) => (
          <ToggleRow
            key={mod.id}
            label={t(mod.titleKey)}
            description={t(mod.descriptionKey)}
            checked={isModuleEnabled(preferences, mod.id)}
            onChange={(enabled) =>
              updatePreferences({
                enabledModules: {
                  ...preferences.enabledModules,
                  [mod.id]: enabled,
                },
              })
            }
            testId={`toggle-module-${mod.id}`}
          />
        ))}
      </PlayCard>

      {/* Language & Theme */}
      <PlayCard className="p-5 sm:p-6">
        <div className="mb-3 flex items-center gap-2 text-[var(--ll-grape-dark)]">
          <Palette className="h-6 w-6" aria-hidden="true" />
          <h2 className="font-display text-xl font-extrabold">{t('settings.appearanceSection')}</h2>
        </div>

        <div className="mb-5">
          <label
            htmlFor="language-select"
            className="mb-2 block font-display text-lg font-bold text-[var(--ll-ink)]"
          >
            {t('settings.language')}
          </label>
          <select
            id="language-select"
            data-testid="settings-language-select"
            value={preferences.language}
            onChange={(e) => void selectLanguage(e.target.value)}
            className="w-full min-h-12 rounded-2xl border-2 border-[var(--ll-border)] bg-white px-4 text-base font-bold text-[var(--ll-ink)] cursor-pointer"
          >
            {allLanguageMetadata.map((meta) => (
              <option key={meta.code} value={meta.code}>
                {meta.nativeName} ({meta.scriptName})
              </option>
            ))}
          </select>
        </div>

        <div className="mb-5 border-t border-[var(--ll-border)] pt-4">
          <div className="font-display text-lg font-bold text-[var(--ll-ink)]">
            {t('settings.enabledLanguagesTitle')}
          </div>
          <p className="mb-2 text-sm font-semibold text-[var(--ll-ink-muted)]">
            {t('settings.enabledLanguagesDesc')}
          </p>
          {allLanguageMetadata.map((meta) => {
            const enabled = preferences.enabledLanguages.includes(meta.code);
            return (
              <ToggleRow
                key={meta.code}
                label={meta.nativeName}
                description={meta.scriptName}
                checked={enabled}
                onChange={(nextEnabled) => {
                  if (nextEnabled) {
                    const updated = Array.from(new Set([...preferences.enabledLanguages, meta.code]));
                    updatePreferences({ enabledLanguages: updated });
                  } else if (preferences.enabledLanguages.length > 1) {
                    const updated = preferences.enabledLanguages.filter((c) => c !== meta.code);
                    updatePreferences({ enabledLanguages: updated });
                  }
                }}
                testId={`toggle-language-${meta.code}`}
              />
            );
          })}
        </div>

        <div>
          <div className="mb-2 font-display text-lg font-bold text-[var(--ll-ink)]">
            {t('settings.theme')}
          </div>
          <div className="grid grid-cols-3 gap-3">
            {THEMES.map((theme) => {
              const active = preferences.themeId === theme.id;
              return (
                <button
                  key={theme.id}
                  type="button"
                  onClick={() => {
                    updatePreferences({ themeId: theme.id });
                    audioService.playUiTap();
                  }}
                  aria-pressed={active}
                  data-testid={`theme-${theme.id}`}
                  className="toy-press flex flex-col items-center gap-2 rounded-2xl border-2 p-3 cursor-pointer"
                  style={{
                    backgroundColor: theme.swatchBg,
                    borderColor: active ? theme.swatchPrimary : 'var(--ll-border)',
                    boxShadow: active ? `0 4px 0 ${theme.swatchPrimary}` : '0 4px 0 var(--ll-border)',
                  }}
                >
                  <span className="flex items-center -space-x-2">
                    <span
                      className="h-7 w-7 rounded-full border-2 border-white"
                      style={{ backgroundColor: theme.swatchPrimary }}
                    />
                    <span
                      className="h-7 w-7 rounded-full border-2 border-white"
                      style={{ backgroundColor: theme.swatchSecondary }}
                    />
                  </span>
                  <span className="font-display text-sm font-extrabold text-[var(--ll-ink)]">
                    {t(theme.nameKey)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </PlayCard>

      {/* Privacy & Reset */}
      <PlayCard className="p-5 sm:p-6">
        <div className="mb-2 flex items-center gap-2 text-[var(--ll-mint-dark)]">
          <ShieldCheck className="h-6 w-6" aria-hidden="true" />
          <h2 className="font-display text-xl font-extrabold">{t('settings.privacySection')}</h2>
        </div>
        <p className="text-sm font-semibold text-[var(--ll-ink-muted)] leading-relaxed">
          {t('settings.privacyText')}
        </p>
        <p className="mt-2 text-sm font-bold text-[var(--ll-mint-dark)]">
          {t('settings.offlineStatus')} ({isOnline ? t('app.onlineLabel') : t('app.offlineReady')})
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <BigButton
            type="button"
            size="sm"
            color={confirmReset ? '#EF4444' : 'var(--ll-surface-soft)'}
            shadowColor={confirmReset ? '#B91C1C' : 'var(--ll-border)'}
            textColor={confirmReset ? '#ffffff' : 'var(--ll-ink)'}
            onClick={handleReset}
            data-testid="reset-settings"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            {confirmReset ? t('settings.confirmReset') : t('settings.reset')}
          </BigButton>
          {resetMessage && (
            <span className="text-sm font-extrabold text-[var(--ll-mint-dark)]" role="status">
              {t('settings.resetDone')}
            </span>
          )}
        </div>
      </PlayCard>
    </div>
  );
}
