import { describe, expect, it } from 'vitest';
import {
  applyNumber,
  applyOperator,
  backspaceCalculator,
  clearCalculator,
  createInitialCalculatorState,
  evaluateCalculator,
  formatExpression,
  getCalculatorRules,
  getVisualEquationParts,
  VISUAL_COUNTING_RULES,
} from './engine';

describe('Calculator Engine', () => {
  const toddlerRules = getCalculatorRules('toddler');
  const explorerRules = getCalculatorRules('explorer');

  it('adds two numbers from 0 to 10 accurately', () => {
    let s = createInitialCalculatorState();
    s = applyNumber(s, 3, toddlerRules);
    s = applyOperator(s, '+');
    s = applyNumber(s, 4, toddlerRules);
    s = evaluateCalculator(s, toddlerRules);

    expect(s.result).toBe(7);
    expect(s.lastEvent).toEqual({ type: 'evaluated', first: 3, operator: '+', second: 4, result: 7 });
    expect(formatExpression(s)).toBe('3 + 4 = 7');
  });

  it('subtracts safely when result is non-negative', () => {
    let s = createInitialCalculatorState();
    s = applyNumber(s, 8, toddlerRules);
    s = applyOperator(s, '-');
    s = applyNumber(s, 3, toddlerRules);
    s = evaluateCalculator(s, toddlerRules);

    expect(s.result).toBe(5);
    expect(formatExpression(s)).toBe('8 − 3 = 5');
  });

  it('prevents negative results in toddler mode', () => {
    let s = createInitialCalculatorState();
    s = applyNumber(s, 2, toddlerRules);
    s = applyOperator(s, '-');
    s = applyNumber(s, 5, toddlerRules);
    s = evaluateCalculator(s, toddlerRules);

    expect(s.result).toBeNull();
    expect(s.secondOperand).toBeNull();
    expect(s.lastEvent).toEqual({ type: 'negative_blocked', first: 2, second: 5 });
  });

  it('allows negative results in explorer mode', () => {
    let s = createInitialCalculatorState();
    s = applyNumber(s, 2, explorerRules);
    s = applyOperator(s, '-');
    s = applyNumber(s, 5, explorerRules);
    s = evaluateCalculator(s, explorerRules);

    expect(s.result).toBe(-3);
  });

  it('ignores non-finite invalid number inputs', () => {
    const initial = createInitialCalculatorState();
    expect(applyNumber(initial, Number.NaN, toddlerRules)).toBe(initial);
    expect(applyNumber(initial, Number.POSITIVE_INFINITY, toddlerRules)).toBe(initial);
  });

  it('supports step-by-step backspace without leaving invalid states', () => {
    let s = createInitialCalculatorState();
    s = applyNumber(s, 4, toddlerRules);
    s = applyOperator(s, '+');
    s = applyNumber(s, 2, toddlerRules);
    s = evaluateCalculator(s, toddlerRules);
    expect(formatExpression(s)).toBe('4 + 2 = 6');

    s = backspaceCalculator(s);
    expect(formatExpression(s)).toBe('4 + 2');
    s = backspaceCalculator(s);
    expect(formatExpression(s)).toBe('4 +');
    s = backspaceCalculator(s);
    expect(formatExpression(s)).toBe('4');
    s = backspaceCalculator(s);
    expect(formatExpression(s)).toBe('');
  });

  it('enforces 0–10 limits and exposes visual equation parts in VISUAL_COUNTING_RULES', () => {
    let s = createInitialCalculatorState();
    s = applyNumber(s, 2, VISUAL_COUNTING_RULES);
    s = applyOperator(s, '+');
    s = applyNumber(s, 3, VISUAL_COUNTING_RULES);
    s = evaluateCalculator(s, VISUAL_COUNTING_RULES);
    expect(getVisualEquationParts(s)).toEqual({ first: 2, operator: '+', second: 3, result: 5 });

    // 7 + 6 exceeds visual counting cap of 10.
    let big = createInitialCalculatorState();
    big = applyNumber(big, 7, VISUAL_COUNTING_RULES);
    big = applyOperator(big, '+');
    big = applyNumber(big, 6, VISUAL_COUNTING_RULES);
    big = evaluateCalculator(big, VISUAL_COUNTING_RULES);
    expect(big.result).toBeNull();
    expect(big.lastEvent).toEqual({ type: 'max_exceeded', maxResult: 10 });
  });

  it('supports 0 and 10 operands and sums up to 20', () => {
    let s = createInitialCalculatorState();
    s = applyNumber(s, 10, toddlerRules);
    s = applyOperator(s, '+');
    s = applyNumber(s, 10, toddlerRules);
    s = evaluateCalculator(s, toddlerRules);

    expect(s.result).toBe(20);
  });

  it('chains operations from previous result and resets with clear', () => {
    let s = createInitialCalculatorState();
    s = applyNumber(s, 4, toddlerRules);
    s = applyOperator(s, '+');
    s = applyNumber(s, 2, toddlerRules);
    s = evaluateCalculator(s, toddlerRules);
    expect(s.result).toBe(6);

    s = applyOperator(s, '-');
    s = applyNumber(s, 1, toddlerRules);
    s = evaluateCalculator(s, toddlerRules);
    expect(s.result).toBe(5);

    s = clearCalculator();
    expect(s.firstOperand).toBeNull();
    expect(s.result).toBeNull();
    expect(s.lastEvent.type).toBe('cleared');
  });

  it('handles 0 subtraction cleanly without negative warning', () => {
    let s = createInitialCalculatorState();
    s = applyNumber(s, 5, toddlerRules);
    s = applyOperator(s, '-');
    s = applyNumber(s, 5, toddlerRules);
    s = evaluateCalculator(s, toddlerRules);

    expect(s.result).toBe(0);
  });
});
