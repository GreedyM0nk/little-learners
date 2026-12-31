import { useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useApp } from '@/app/AppContext';
import { audioService } from '@/core/audio/audioService';
import { progressTracker } from '@/core/progress/types';
import {
  applyNumber,
  applyOperator,
  clearCalculator,
  createInitialCalculatorState,
  evaluateCalculator,
  getCalculatorRules,
  type CalculatorOperator,
} from './engine';
import { CalculatorDisplay } from './components/CalculatorDisplay';
import { CalculatorKeypad } from './components/CalculatorKeypad';

export function CalculatorPage() {
  const { t } = useTranslation();
  const { activeLanguage, preferences } = useApp();
  const rules = useMemo(() => getCalculatorRules(preferences.difficulty), [preferences.difficulty]);
  const [state, setState] = useState(createInitialCalculatorState);
  const [celebrateKey, setCelebrateKey] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [symbolIndex, setSymbolIndex] = useState(0);

  const symbols = activeLanguage.calculator.countingSymbols;
  const currentSymbol = symbols[symbolIndex % symbols.length] ?? {
    id: 'star',
    label: 'stars',
    color: '#FF9F1C',
  };

  const speakNumber = useCallback(
    (num: number) => {
      const ref = activeLanguage.calculator.numbers[num];
      if (ref) {
        void audioService.playReference(ref, activeLanguage.locale);
      } else {
        void audioService.speak(String(num), { locale: activeLanguage.locale });
      }
    },
    [activeLanguage.calculator.numbers, activeLanguage.locale]
  );

  const handleNumber = useCallback(
    (value: number) => {
      setFeedback(null);
      audioService.playSfx('pop');
      setState((prev) => applyNumber(prev, value, rules));
      speakNumber(value);
    },
    [rules, speakNumber]
  );

  const handleOperator = useCallback(
    (operator: CalculatorOperator) => {
      setFeedback(null);
      audioService.playSfx('tap');
      setState((prev) => applyOperator(prev, operator));
      const ref =
        operator === '+'
          ? activeLanguage.calculator.operators.add
          : activeLanguage.calculator.operators.subtract;
      void audioService.playReference(ref, activeLanguage.locale);
    },
    [activeLanguage.calculator.operators, activeLanguage.locale]
  );

  const handleEquals = useCallback(() => {
    const next = evaluateCalculator(state, rules);
    setState(next);

    if (next.lastEvent.type === 'negative_blocked') {
      audioService.playSfx('bump');
      setFeedback(t('calculator.negativeHint'));
      void audioService.playReference(
        activeLanguage.calculator.messages.negativeBlocked,
        activeLanguage.locale
      );
      return;
    }

    if (next.lastEvent.type === 'max_exceeded') {
      audioService.playSfx('bump');
      setFeedback(t('calculator.maxHint'));
      void audioService.playReference(
        activeLanguage.calculator.messages.maxExceeded,
        activeLanguage.locale
      );
      return;
    }

    if (next.lastEvent.type === 'evaluated') {
      setFeedback(null);
      setCelebrateKey((k) => k + 1);
      setSymbolIndex((idx) => idx + 1);
      audioService.playSfx('success');
      const { first, operator, second, result } = next.lastEvent;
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

      void progressTracker.recordEvent({
        moduleId: 'calculator',
        languageCode: activeLanguage.code,
        type: 'equation_solved',
        itemId: `${first}${operator}${second}=${result}`,
      });
    }
  }, [activeLanguage, rules, state, t]);

  const handleClear = useCallback(() => {
    setFeedback(null);
    setState(clearCalculator());
    audioService.playSfx('flip');
    void audioService.playReference(
      activeLanguage.calculator.messages.cleared,
      activeLanguage.locale
    );
  }, [activeLanguage.calculator.messages.cleared, activeLanguage.locale]);

  const handleReplayResult = useCallback(() => {
    if (state.result === null) return;
    audioService.playSfx('chime');
    speakNumber(state.result);
  }, [speakNumber, state.result]);

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-3 sm:gap-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="font-display text-2xl font-extrabold text-[var(--ll-ink)] sm:text-3xl">
          {t('calculator.title')}
        </h1>
        <span className="rounded-full bg-[var(--ll-surface-soft)] px-3.5 py-1 text-xs font-extrabold uppercase tracking-wide text-[var(--ll-primary-dark)]">
          {preferences.difficulty === 'toddler' ? '0–10 · Safe' : '0–20 · Explorer'}
        </span>
      </div>

      <CalculatorDisplay
        state={state}
        showCountingObjects={preferences.showCountingObjects}
        celebrateKey={celebrateKey}
        feedbackMessage={feedback}
        countingSymbol={currentSymbol}
        onReplayResult={handleReplayResult}
      />

      <CalculatorKeypad
        activeOperator={state.operator}
        onNumber={handleNumber}
        onOperator={handleOperator}
        onEquals={handleEquals}
        onClear={handleClear}
      />
    </div>
  );
}
