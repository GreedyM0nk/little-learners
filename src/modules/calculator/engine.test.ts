import { describe, expect, it } from 'vitest';
import {
  applyNumber,
  applyOperator,
  clearCalculator,
  createInitialCalculatorState,
  evaluateCalculator,
  formatExpression,
  getCalculatorRules,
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
