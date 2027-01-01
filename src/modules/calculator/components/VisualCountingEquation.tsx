import { motion } from 'framer-motion';
import { Equal, Minus, Plus } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { CountingSymbolDefinition } from '@/languages/types';
import type { VisualEquationParts } from '../engine';
import { RESULT_POP_VARIANTS } from '@/core/animation/presets';
import { CountingObjects } from './CountingObjects';
import { CountingObjectIcon } from './CountingObjectIcon';

interface VisualCountingEquationProps {
  parts: VisualEquationParts | null;
  symbol: CountingSymbolDefinition;
  symbols: CountingSymbolDefinition[];
  numerals?: readonly string[];
  onSelectSymbol: (symbolId: string) => void;
  onQuickExample: (first: number, operator: '+' | '-', second: number) => void;
}

function fmtNum(value: number, numerals?: readonly string[]): string {
  const raw = String(value);
  if (!numerals || numerals.length !== 10) return raw;
  return raw.replace(/\d/g, (ch) => numerals[Number(ch)] ?? ch);
}

const QUICK_EXAMPLES: Array<{ first: number; operator: '+' | '-'; second: number }> = [
  { first: 2, operator: '+', second: 3 },
  { first: 4, operator: '+', second: 2 },
  { first: 5, operator: '-', second: 2 },
  { first: 6, operator: '-', second: 3 },
];

export function VisualCountingEquation({
  parts,
  symbol,
  symbols,
  numerals,
  onSelectSymbol,
  onQuickExample,
}: VisualCountingEquationProps) {
  const { t } = useTranslation();

  const labelFor = (count: number) =>
    count === 1 && symbol.singularLabel ? symbol.singularLabel : symbol.label;

  return (
    <div className="flex flex-col gap-3" data-testid="visual-counting-panel">
      {/* Configurable object picker */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-[var(--ll-border)] bg-[var(--ll-surface)] px-3 py-2">
        <span className="text-xs font-extrabold uppercase tracking-wide text-[var(--ll-ink-muted)]">
          {t('calculator.chooseObject')}
        </span>
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label={t('calculator.chooseObject')}>
          {symbols.map((item) => {
            const active = item.id === symbol.id;
            return (
              <button
                key={item.id}
                type="button"
                data-testid={`counting-object-${item.id}`}
                aria-label={item.label}
                aria-pressed={active}
                onClick={() => onSelectSymbol(item.id)}
                className="toy-press flex h-10 w-10 items-center justify-center rounded-xl border-2 cursor-pointer"
                style={{
                  backgroundColor: active ? 'var(--ll-surface-soft)' : '#ffffff',
                  borderColor: active ? item.color : 'var(--ll-border)',
                  boxShadow: active ? `0 3px 0 ${item.color}` : '0 2px 0 var(--ll-border)',
                }}
              >
                <CountingObjectIcon symbolId={item.id} color={item.color} size={22} />
              </button>
            );
          })}
        </div>
      </div>

      {/* Full visual equation area */}
      <div className="rounded-[1.75rem] border-3 border-[var(--ll-secondary)] bg-white p-3.5 sm:p-4">
        {!parts ? (
          <div className="flex flex-col items-center gap-3 py-2 text-center">
            <p className="font-display text-lg font-bold text-[var(--ll-ink-muted)]">
              {t('calculator.visualPrompt')}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2">
              <span className="text-xs font-extrabold uppercase tracking-wide text-[var(--ll-ink-muted)]">
                {t('calculator.quickExamples')}:
              </span>
              {QUICK_EXAMPLES.map((ex) => {
                const opGlyph = ex.operator === '-' ? '−' : '+';
                return (
                  <button
                    key={`${ex.first}${ex.operator}${ex.second}`}
                    type="button"
                    data-testid={`quick-ex-${ex.first}-${ex.operator === '+' ? 'add' : 'sub'}-${ex.second}`}
                    onClick={() => onQuickExample(ex.first, ex.operator, ex.second)}
                    className="toy-press min-h-10 rounded-full border-2 border-[var(--ll-secondary)] bg-[#E9FAF8] px-3.5 py-1 font-display text-sm font-extrabold text-[var(--ll-secondary-dark)] cursor-pointer"
                  >
                    {fmtNum(ex.first, numerals)} {opGlyph} {fmtNum(ex.second, numerals)}
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-3" data-testid="visual-equation-groups">
            <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
              {/* First operand group */}
              <div className="flex min-w-24 flex-1 flex-col items-center gap-1">
                <span className="font-display text-xl font-extrabold text-[var(--ll-ink)]">
                  {fmtNum(parts.first, numerals)} {labelFor(parts.first)}
                </span>
                <CountingObjects
                  count={parts.first}
                  label={labelFor(parts.first)}
                  symbolId={symbol.id}
                  color={symbol.color}
                  removedCount={
                    parts.operator === '-' && parts.second !== null ? parts.second : 0
                  }
                  compact
                  testId="visual-group-first"
                />
              </div>

              {/* Operator badge */}
              <span
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white shadow-sm"
                style={{
                  backgroundColor: parts.operator === '+' ? '#2EC4B6' : '#8B7CFF',
                }}
                aria-label={parts.operator === '+' ? t('calculator.plus') : t('calculator.minus')}
              >
                {parts.operator === '+' ? (
                  <Plus className="h-6 w-6 stroke-[3]" aria-hidden="true" />
                ) : (
                  <Minus className="h-6 w-6 stroke-[3]" aria-hidden="true" />
                )}
              </span>

              {/* Second operand group */}
              {parts.second !== null && (
                <div className="flex min-w-24 flex-1 flex-col items-center gap-1">
                  <span className="font-display text-xl font-extrabold text-[var(--ll-ink)]">
                    {fmtNum(parts.second, numerals)} {labelFor(parts.second)}
                  </span>
                  <CountingObjects
                    count={parts.second}
                    label={labelFor(parts.second)}
                    symbolId={symbol.id}
                    color={symbol.color}
                    compact
                    testId="visual-group-second"
                  />
                </div>
              )}
            </div>

            {/* Result group */}
            {parts.result !== null && (
              <motion.div
                key={`res-${parts.first}-${parts.operator}-${parts.second}-${parts.result}`}
                variants={RESULT_POP_VARIANTS}
                initial="initial"
                animate="animate"
                className="flex flex-col items-center gap-1.5 rounded-2xl border-2 border-[#52D1A0] bg-[#E8FAF3] p-3"
                data-testid="visual-group-result"
              >
                <div className="flex items-center gap-2 font-display text-2xl font-extrabold text-[#0F6A4A]">
                  <Equal className="h-6 w-6 stroke-[3]" aria-hidden="true" />
                  <span>
                    {fmtNum(parts.result, numerals)} {labelFor(parts.result)}
                  </span>
                </div>
                <CountingObjects
                  count={parts.result}
                  label={labelFor(parts.result)}
                  symbolId={symbol.id}
                  color={symbol.color}
                  compact
                  testId="visual-result-objects"
                />
              </motion.div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
