import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart3,
  BookOpen,
  Clock,
  Download,
  Globe,
  Lock,
  RotateCcw,
  Settings,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { progressTracker, type ProgressSnapshot } from '@/core/progress/types';
import { moduleRegistry } from '@/core/modules/registry';
import { BigButton } from '@/shared/components/BigButton';
import { PlayCard } from '@/shared/components/PlayCard';
import { useApp } from './AppContext';
import { ParentGate } from './ParentGate';

interface AggregatedModuleProgress {
  sessionsCount: number;
  completedCount: number;
  quizAttempts: number;
  bestQuizScore: number;
  itemsExploredCount: number;
}

interface LanguageSummary {
  code: string;
  nativeName: string;
  scriptName: string;
  sessionsCount: number;
  lettersCount: number;
  vocabCount: number;
  storiesCount: number;
  quizAttempts: number;
  bestQuizScore: number;
}

function aggregateByModuleId(
  snapshot: ProgressSnapshot | null
): Record<string, AggregatedModuleProgress> {
  const result: Record<string, AggregatedModuleProgress> = {};
  const itemSets: Record<string, Set<string>> = {};

  for (const entry of Object.values(snapshot?.modules ?? {})) {
    const prev = result[entry.moduleId] ?? {
      sessionsCount: 0,
      completedCount: 0,
      quizAttempts: 0,
      bestQuizScore: 0,
      itemsExploredCount: 0,
    };
    const items = itemSets[entry.moduleId] ?? new Set<string>();
    for (const id of entry.itemsExplored) {
      items.add(id);
    }
    itemSets[entry.moduleId] = items;
    result[entry.moduleId] = {
      sessionsCount: prev.sessionsCount + entry.sessionsCount,
      completedCount: prev.completedCount + entry.completedCount,
      quizAttempts: prev.quizAttempts + entry.quizAttempts,
      bestQuizScore: Math.max(prev.bestQuizScore, entry.bestQuizScore),
      itemsExploredCount: items.size,
    };
  }
  return result;
}

export function ParentDashboardPage() {
  const { t } = useTranslation();
  const { activeLanguage, allLanguageMetadata, parentUnlocked, unlockParent, lockParent } = useApp();
  const [snapshot, setSnapshot] = useState<ProgressSnapshot | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const confirmTimerRef = useRef<number | null>(null);

  const loadSnapshot = useCallback(async () => {
    const snap = await progressTracker.getSnapshot();
    setSnapshot(snap);
  }, []);

  useEffect(() => {
    if (parentUnlocked) {
      void loadSnapshot();
    }
  }, [loadSnapshot, parentUnlocked]);

  useEffect(() => {
    return () => {
      if (confirmTimerRef.current !== null) {
        window.clearTimeout(confirmTimerRef.current);
      }
    };
  }, []);

  const aggregated = useMemo(() => aggregateByModuleId(snapshot), [snapshot]);

  const languageSummaries = useMemo<LanguageSummary[]>(() => {
    return allLanguageMetadata.map((meta) => {
      const entries = Object.values(snapshot?.modules ?? {}).filter(
        (m) => m.languageCode === meta.code
      );
      return {
        code: meta.code,
        nativeName: meta.nativeName,
        scriptName: meta.scriptName,
        sessionsCount: entries.reduce((sum, m) => sum + m.sessionsCount, 0),
        lettersCount: snapshot?.learnedLettersByLanguage?.[meta.code]?.length ?? 0,
        vocabCount: snapshot?.learnedVocabularyByLanguage?.[meta.code]?.length ?? 0,
        storiesCount: snapshot?.completedStoriesByLanguage?.[meta.code]?.length ?? 0,
        quizAttempts: entries.reduce((sum, m) => sum + m.quizAttempts, 0),
        bestQuizScore: entries.reduce((max, m) => Math.max(max, m.bestQuizScore), 0),
      };
    });
  }, [allLanguageMetadata, snapshot]);

  const handleExport = async () => {
    const json = await progressTracker.exportJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'kalpika-progress.json';
    a.click();
    URL.revokeObjectURL(url);
    setStatusMessage(t('dashboard.exportDone'));
    window.setTimeout(() => setStatusMessage(null), 2500);
  };

  const handleResetProgress = async () => {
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
    await progressTracker.clear();
    setConfirmReset(false);
    await loadSnapshot();
    setStatusMessage(t('dashboard.resetDone'));
    window.setTimeout(() => setStatusMessage(null), 2500);
  };

  if (!parentUnlocked) {
    return (
      <div className="py-4">
        <ParentGate
          title={t('dashboard.gateTitle')}
          description={t('dashboard.gateDesc')}
          promptLabel={t('dashboard.gatePrompt')}
          submitLabel={t('dashboard.gateSubmit')}
          errorLabel={t('dashboard.gateError')}
          onUnlock={unlockParent}
        />
      </div>
    );
  }

  const modules = moduleRegistry.getAll({ includeDisabled: true });
  const totalSessions = Object.values(aggregated).reduce((sum, m) => sum + m.sessionsCount, 0);
  const totalCompleted = Object.values(aggregated).reduce((sum, m) => sum + m.completedCount, 0);

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-5" data-testid="parent-dashboard">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[1.75rem] border-2 border-[var(--ll-border)] bg-[var(--ll-surface)] p-4 sm:p-5">
        <div>
          <span className="mb-1 inline-block text-xs font-extrabold uppercase tracking-wider text-[var(--kp-lavender-dark)]">
            {t('app.title')} · {t('app.subtitle')}
          </span>
          <h1 className="font-display text-3xl font-extrabold text-[var(--kp-twilight)] sm:text-4xl">
            {t('dashboard.title')}
          </h1>
          <p className="text-sm font-semibold text-[var(--ll-ink-muted)]">
            {t('dashboard.subtitle')}
          </p>
          <p className="mt-1 inline-flex items-center gap-1.5 rounded-full bg-[var(--ll-surface-soft)] px-3 py-1 text-xs font-extrabold text-[var(--ll-primary-dark)]" data-testid="dash-active-language">
            <Globe className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {t('dashboard.activeLanguageLabel')}:{' '}
              <span lang={activeLanguage.code}>{activeLanguage.nativeName}</span>
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/settings"
            className="toy-press inline-flex min-h-11 items-center gap-2 rounded-2xl border-2 border-[var(--ll-border)] bg-[var(--ll-surface)] px-4 py-2 font-display text-sm font-bold text-[var(--ll-ink)]"
          >
            <Settings className="h-4 w-4" aria-hidden="true" />
            {t('dashboard.openSettings')}
          </Link>
          <button
            type="button"
            onClick={lockParent}
            data-testid="parent-lock-btn"
            className="toy-press inline-flex min-h-11 items-center gap-1.5 rounded-2xl border-2 border-[var(--ll-grape)] bg-[var(--ll-surface)] px-3.5 py-2 font-display text-sm font-bold text-[var(--ll-grape-dark)] cursor-pointer"
          >
            <Lock className="h-4 w-4" aria-hidden="true" />
            {t('app.lockParentLabel')}
          </button>
        </div>
      </div>

      {/* Combined summary metric tiles */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
        <PlayCard className="p-4 text-center">
          <BarChart3 className="mx-auto mb-1 h-6 w-6 text-[var(--ll-primary)]" aria-hidden="true" />
          <div className="font-display text-2xl font-extrabold text-[var(--ll-ink)]" data-testid="dash-sessions">
            {totalSessions}
          </div>
          <div className="text-xs font-bold text-[var(--ll-ink-muted)]">{t('dashboard.sessionsLabel')}</div>
        </PlayCard>

        <PlayCard className="p-4 text-center">
          <Trophy className="mx-auto mb-1 h-6 w-6 text-[#22C55E]" aria-hidden="true" />
          <div className="font-display text-2xl font-extrabold text-[var(--ll-ink)]" data-testid="dash-completed">
            {totalCompleted}
          </div>
          <div className="text-xs font-bold text-[var(--ll-ink-muted)]">{t('dashboard.completedLabel')}</div>
        </PlayCard>

        <PlayCard className="p-4 text-center">
          <Sparkles className="mx-auto mb-1 h-6 w-6 text-[var(--ll-grape)]" aria-hidden="true" />
          <div className="font-display text-2xl font-extrabold text-[var(--ll-ink)]" data-testid="dash-vocab">
            {snapshot?.learnedVocabulary.length ?? 0}
          </div>
          <div className="text-xs font-bold text-[var(--ll-ink-muted)]">{t('dashboard.vocabLabel')}</div>
        </PlayCard>

        <PlayCard className="p-4 text-center">
          <BookOpen className="mx-auto mb-1 h-6 w-6 text-[#0EA5E9]" aria-hidden="true" />
          <div className="font-display text-2xl font-extrabold text-[var(--ll-ink)]" data-testid="dash-stories">
            {snapshot?.completedStories.length ?? 0}
          </div>
          <div className="text-xs font-bold text-[var(--ll-ink-muted)]">{t('dashboard.storiesLabel')}</div>
        </PlayCard>
      </div>

      {/* Per-language progress breakdown */}
      <PlayCard className="p-5 sm:p-6">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-[var(--ll-ink)]">
            <Globe className="h-5 w-5 text-[var(--ll-primary-dark)]" aria-hidden="true" />
            <h2 className="font-display text-xl font-extrabold">
              {t('dashboard.languageBreakdownHeading')}
            </h2>
          </div>
          <Link
            to="/settings"
            className="text-sm font-extrabold text-[var(--ll-grape-dark)] underline-offset-2 hover:underline"
          >
            {t('dashboard.manageLanguagesBtn')}
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {languageSummaries.map((summary) => {
            const isActive = activeLanguage.code === summary.code;
            return (
              <div
                key={summary.code}
                data-testid={`dash-lang-${summary.code}`}
                className="rounded-2xl border-2 p-4"
                style={{
                  backgroundColor: isActive ? 'var(--ll-surface-soft)' : '#ffffff',
                  borderColor: isActive ? 'var(--ll-primary)' : 'var(--ll-border)',
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span lang={summary.code} className="font-display text-xl font-extrabold text-[var(--ll-ink)]">
                    {summary.nativeName}
                  </span>
                  <span className="text-xs font-bold text-[var(--ll-ink-muted)] uppercase">
                    {summary.code}
                  </span>
                </div>
                <div className="mt-2 space-y-0.5 text-xs font-bold text-[var(--ll-ink-muted)]">
                  <div>{t('dashboard.moduleSessions', { count: summary.sessionsCount })}</div>
                  <div>{t('dashboard.lettersLabel')}: {summary.lettersCount}</div>
                  <div>{t('dashboard.vocabLabel')}: {summary.vocabCount}</div>
                  <div>{t('dashboard.storiesLabel')}: {summary.storiesCount}</div>
                  <div>{t('dashboard.quizAttemptsLabel')}: {summary.quizAttempts}</div>
                  <div>{t('dashboard.moduleBestScore', { count: summary.bestQuizScore })}</div>
                </div>
              </div>
            );
          })}
        </div>
      </PlayCard>

      {/* Module progress breakdown */}
      <PlayCard className="p-5 sm:p-6">
        <h2 className="mb-3 font-display text-xl font-extrabold text-[var(--ll-ink)]">
          {t('dashboard.modulesHeading')}
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {modules.map((mod) => {
            const entry = aggregated[mod.id];
            return (
              <div
                key={mod.id}
                data-testid={`dash-module-${mod.id}`}
                className="rounded-2xl border-2 p-3.5"
                style={{
                  backgroundColor: mod.accentTint,
                  borderColor: mod.accentColor,
                }}
              >
                <div className="font-display text-lg font-extrabold text-[var(--ll-ink)]">
                  {t(mod.titleKey)}
                </div>
                <div className="mt-1 space-y-0.5 text-xs font-bold text-[var(--ll-ink-muted)]">
                  <div>{t('dashboard.moduleSessions', { count: entry?.sessionsCount ?? 0 })}</div>
                  <div>{t('dashboard.moduleExplored', { count: entry?.itemsExploredCount ?? 0 })}</div>
                  <div>{t('dashboard.moduleBestScore', { count: entry?.bestQuizScore ?? 0 })}</div>
                </div>
              </div>
            );
          })}
        </div>
      </PlayCard>

      {/* Recent activity timeline */}
      <PlayCard className="p-5 sm:p-6">
        <div className="mb-3 flex items-center gap-2 text-[var(--ll-ink)]">
          <Clock className="h-5 w-5" aria-hidden="true" />
          <h2 className="font-display text-xl font-extrabold">{t('dashboard.recentHeading')}</h2>
        </div>
        {snapshot && snapshot.recentActivity.length > 0 ? (
          <ul className="divide-y divide-[var(--ll-border)] text-sm font-semibold text-[var(--ll-ink-muted)]">
            {snapshot.recentActivity.slice(0, 10).map((evt, idx) => (
              <li key={`${evt.timestamp}-${idx}`} className="flex flex-wrap items-center justify-between gap-2 py-2">
                <span className="font-bold text-[var(--ll-ink)]">
                  [{evt.languageCode}] {evt.moduleId} · {evt.type.replace(/_/g, ' ')}
                  {evt.itemId ? ` (${evt.itemId})` : ''}
                </span>
                <span className="text-xs">{new Date(evt.timestamp).toLocaleString()}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm font-semibold text-[var(--ll-ink-muted)]">
            {t('dashboard.noActivity')}
          </p>
        )}
      </PlayCard>

      {/* Export & Reset Progress */}
      <PlayCard className="p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-3">
          <BigButton
            type="button"
            size="sm"
            color="var(--ll-secondary)"
            shadowColor="var(--ll-secondary-dark)"
            onClick={() => void handleExport()}
            data-testid="dash-export-btn"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            {t('dashboard.exportBtn')}
          </BigButton>

          <BigButton
            type="button"
            size="sm"
            color={confirmReset ? '#EF4444' : 'var(--ll-surface-soft)'}
            shadowColor={confirmReset ? '#B91C1C' : 'var(--ll-border)'}
            textColor={confirmReset ? '#ffffff' : 'var(--ll-ink)'}
            onClick={() => void handleResetProgress()}
            data-testid="dash-reset-btn"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            {confirmReset ? t('dashboard.confirmResetBtn') : t('dashboard.resetBtn')}
          </BigButton>

          {statusMessage && (
            <span className="text-sm font-extrabold text-[var(--ll-mint-dark)]" role="status">
              {statusMessage}
            </span>
          )}
        </div>
      </PlayCard>
    </div>
  );
}
