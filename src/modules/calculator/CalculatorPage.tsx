import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Calculator, Shapes } from 'lucide-react';
import { useApp } from '@/app/AppContext';
import { audioService } from '@/core/audio/audioService';
import { progressTracker } from '@/core/progress/types';
import {
  applyNumber,
  applyOperator,
  backspaceCalculator,
  clearCalculator,
  createInitialCalculatorState,
  evaluateCalculator,
  getCalculatorRules,
  getVisualEquationParts,
  VISUAL_COUNTING_RULES,
  type CalculatorOperator,
} from './engine';
import { CalculatorDisplay } from './components/CalculatorDisplay';
import { CalculatorKeypad } from './components/CalculatorKeypad';
import { VisualCountingEquation } from './components/VisualCountingEquation';

type CalculatorMode = 'learning' | 'visual';

export function CalculatorPage() {
  const { t } = useTranslation();
  const { activeLanguage, preferences, updatePreferences } = useApp();
  const [mode, setMode] = useState<CalculatorMode>('learning');
  const [state, setState] = useState(createInitialCalculatorState);
  const [celebrateKey, setCelebrateKey] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);

  const effectiveMode: CalculatorMode = preferences.visualCountingMode ? mode : 'learning';

  useEffect(() => {
    if (!preferences.visualCountingMode && mode === 'visual') {
      setMode('learning');
    }
  }, [mode, preferences.visualCountingMode]);

  const rules = useMemo(
    () =>
      effectiveMode === 'visual'
        ? VISUAL_COUNTING_RULES
        : getCalculatorRules(preferences.difficulty),
    [effectiveMode, preferences.difficulty]
  );

  const symbols = activeLanguage.calculator.countingSymbols;
  const currentSymbol = useMemo(() => {
    return (
      symbols.find((s) => s.id === preferences.countingObjectId) ??
      symbols[0] ?? {
        id: 'apple',
        label: 'apples',
        singularLabel: 'apple',
        color: '#EF4444',
      }
    );
  }, [preferences.countingObjectId, symbols]);

  const speakNumber = useCallback(
    (num: number) => {
      const ref = activeLanguage.calculator.numbers[num];
      if (ref) {
        void audioService.playNumber(ref, activeLanguage.locale);
      } else {
        void audioService.speak(String(num), { locale: activeLanguage.locale });
      }
    },
    [activeLanguage.calculator.numbers, activeLanguage.locale]
  );

  const speakEquation = useCallback(
    (first: number, operator: CalculatorOperator, second: number, result: number) => {
      const opRef =
        operator === '+'
          ? activeLanguage.calculator.operators.add
          : activeLanguage.calculator.operators.subtract;
      const firstRef = activeLanguage.calculator.numbers[first] ?? { speechText: String(first) };
      const secondRef = activeLanguage.calculator.numbers[second] ?? { speechText: String(second) };
      const resultRef = activeLanguage.calculator.numbers[result] ?? { speechText: String(result) };

      void audioService.playSequence(
        [firstRef, opRef, secondRef, activeLanguage.calculator.operators.equals, resultRef],
        activeLanguage.locale
      );
    },
    [activeLanguage.calculator.numbers, activeLanguage.calculator.operators, activeLanguage.locale]
  );

  const handleNumber = useCallback(
    (value: number) => {
      setFeedback(null);
      setState((prev) => applyNumber(prev, value, rules));
      speakNumber(value);
    },
    [rules, speakNumber]
  );

  const handleOperator = useCallback(
    (operator: CalculatorOperator) => {
      setFeedback(null);
      setState((prev) => applyOperator(prev, operator));
      const ref =
        operator === '+'
          ? activeLanguage.calculator.operators.add
          : activeLanguage.calculator.operators.subtract;
      void audioService.playOperator(ref, activeLanguage.locale);
    },
    [activeLanguage.calculator.operators, activeLanguage.locale]
  );

  const handleEquals = useCallback(() => {
    const next = evaluateCalculator(state, rules);
    setState(next);

    if (next.lastEvent.type === 'negative_blocked') {
      audioService.playRetry();
      setFeedback(t('calculator.negativeHint'));
      void audioService.playReference(
        activeLanguage.calculator.messages.negativeBlocked,
        activeLanguage.locale
      );
      return;
    }

    if (next.lastEvent.type === 'max_exceeded') {
      audioService.playRetry();
      setFeedback(
        effectiveMode === 'visual' ? t('calculator.visualMaxHint') : t('calculator.maxHint')
      );
      void audioService.playReference(
        activeLanguage.calculator.messages.maxExceeded,
        activeLanguage.locale
      );
      return;
    }

    if (next.lastEvent.type === 'evaluated') {
      setFeedback(null);
      setCelebrateKey((k) => k + 1);
      audioService.playSuccess();
      const { first, operator, second, result } = next.lastEvent;
      speakEquation(first, operator, second, result);

      void progressTracker.recordEvent({
        moduleId: 'calculator',
        languageCode: activeLanguage.code,
        type: 'equation_solved',
        itemId: `${first}${operator}${second}=${result}`,
        metadata: { mode: effectiveMode },
      });
    }
  }, [activeLanguage, effectiveMode, rules, speakEquation, state, t]);

  const handleClear = useCallback(() => {
    setFeedback(null);
    setState(clearCalculator());
    audioService.playSfx('flip');
    void audioService.playReference(
      activeLanguage.calculator.messages.cleared,
      activeLanguage.locale
    );
  }, [activeLanguage.calculator.messages.cleared, activeLanguage.locale]);

  const handleBackspace = useCallback(() => {
    setFeedback(null);
    setState((prev) => backspaceCalculator(prev));
    audioService.playUiTap();
    if (activeLanguage.calculator.operators.backspace) {
      void audioService.playReference(
        activeLanguage.calculator.operators.backspace,
        activeLanguage.locale
      );
    }
  }, [activeLanguage.calculator.operators.backspace, activeLanguage.locale]);

  const handleReplayResult = useCallback(() => {
    if (state.result === null) return;
    audioService.playSfx('chime');
    if (state.firstOperand !== null && state.operator !== null && state.secondOperand !== null) {
      speakEquation(state.firstOperand, state.operator, state.secondOperand, state.result);
    } else {
      speakNumber(state.result);
    }
  }, [speakEquation, speakNumber, state]);

  const handleQuickExample = useCallback(
    (first: number, operator: CalculatorOperator, second: number) => {
      setFeedback(null);
      let s = createInitialCalculatorState();
      s = applyNumber(s, first, VISUAL_COUNTING_RULES);
      s = applyOperator(s, operator);
      s = applyNumber(s, second, VISUAL_COUNTING_RULES);
      s = evaluateCalculator(s, VISUAL_COUNTING_RULES);
      setState(s);
      if (s.lastEvent.type === 'evaluated') {
        setCelebrateKey((k) => k + 1);
        audioService.playSuccess();
        speakEquation(s.lastEvent.first, s.lastEvent.operator, s.lastEvent.second, s.lastEvent.result);
      }
    },
    [speakEquation]
  );

  const visualParts = useMemo(() => getVisualEquationParts(state), [state]);

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-3 sm:gap-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="font-display text-2xl font-extrabold text-[var(--ll-ink)] sm:text-3xl">
            {t('calculator.title')}
          </h1>
          <span className="rounded-full bg-[var(--ll-surface-soft)] px-3 py-1 text-xs font-extrabold uppercase tracking-wide text-[var(--ll-primary-dark)]">
            {effectiveMode === 'visual'
              ? t('calculator.safeBadge')
              : preferences.difficulty === 'toddler'
                ? t('calculator.safeBadge')
                : t('calculator.explorerBadge')}
          </span>
        </div>

        {preferences.visualCountingMode && (
          <div
            className="inline-flex rounded-2xl border-2 border-[var(--ll-border)] bg-[var(--ll-surface)] p-1"
            role="group"
            aria-label={t('calculator.modeLabel')}
          >
            <button
              type="button"
              onClick={() => {
                audioService.playUiTap();
                setFeedback(null);
                setMode('learning');
              }}
              aria-pressed={effectiveMode === 'learning'}
              data-testid="calc-mode-learning"
              className="inline-flex min-h-10 items-center gap-1.5 rounded-xl px-3 py-1.5 font-display text-xs font-bold cursor-pointer transition-colors sm:text-sm"
              style={{
                backgroundColor: effectiveMode === 'learning' ? 'var(--ll-secondary)' : 'transparent',
                color: effectiveMode === 'learning' ? '#ffffff' : 'var(--ll-ink-muted)',
              }}
            >
              <Calculator className="h-4 w-4" aria-hidden="true" />
              <span>{t('calculator.learningMode')}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                audioService.playUiTap();
                setFeedback(null);
                setMode('visual');
              }}
              aria-pressed={effectiveMode === 'visual'}
              data-testid="calc-mode-visual"
              className="inline-flex min-h-10 items-center gap-1.5 rounded-xl px-3 py-1.5 font-display text-xs font-bold cursor-pointer transition-colors sm:text-sm"
              style={{
                backgroundColor: effectiveMode === 'visual' ? 'var(--ll-primary)' : 'transparent',
                color: effectiveMode === 'visual' ? '#ffffff' : 'var(--ll-ink-muted)',
              }}
            >
              <Shapes className="h-4 w-4" aria-hidden="true" />
              <span>{t('calculator.visualMode')}</span>
            </button>
          </div>
        )}
      </div>

      <CalculatorDisplay
        state={state}
        showCountingObjects={effectiveMode === 'learning' && preferences.showCountingObjects}
        celebrateKey={celebrateKey}
        feedbackMessage={feedback}
        countingSymbol={currentSymbol}
        reducedMotion={preferences.reducedMotion}
        onReplayResult={handleReplayResult}
      />

      {effectiveMode === 'visual' && (
        <VisualCountingEquation
          parts={visualParts}
          symbol={currentSymbol}
          symbols={symbols}
          onSelectSymbol={(countingObjectId) => {
            audioService.playUiTap();
            updatePreferences({ countingObjectId });
          }}
          onQuickExample={handleQuickExample}
        />
      )}

      <CalculatorKeypad
        activeOperator={state.operator}
        onNumber={handleNumber}
        onOperator={handleOperator}
        onEquals={handleEquals}
        onClear={handleClear}
        onBackspace={handleBackspace}
      />
    </div>
  );
}
