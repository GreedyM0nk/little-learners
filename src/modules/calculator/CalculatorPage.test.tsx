import { describe, expect, it, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppProvider } from '@/app/AppContext';
import { CalculatorPage } from './CalculatorPage';

function renderCalc() {
  return render(
    <AppProvider>
      <MemoryRouter>
        <CalculatorPage />
      </MemoryRouter>
    </AppProvider>
  );
}

describe('CalculatorPage', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('computes 3 + 4 = 7 and shows counting objects', () => {
    renderCalc();
    fireEvent.click(screen.getByTestId('calc-num-3'));
    fireEvent.click(screen.getByTestId('calc-add'));
    fireEvent.click(screen.getByTestId('calc-num-4'));
    fireEvent.click(screen.getByTestId('calc-equals'));

    expect(screen.getByTestId('calculator-display')).toHaveTextContent('3 + 4 = 7');
    expect(screen.getByTestId('counting-objects')).toBeInTheDocument();
  });

  it('blocks negative results in toddler mode and displays a friendly hint', () => {
    renderCalc();
    fireEvent.click(screen.getByTestId('calc-num-2'));
    fireEvent.click(screen.getByTestId('calc-sub'));
    fireEvent.click(screen.getByTestId('calc-num-5'));
    fireEvent.click(screen.getByTestId('calc-equals'));

    expect(screen.getByTestId('calculator-feedback')).toBeInTheDocument();
    expect(screen.getByTestId('calculator-display')).toHaveTextContent('2 −');
  });

  it('supports backspace and clear controls', () => {
    renderCalc();
    fireEvent.click(screen.getByTestId('calc-num-6'));
    fireEvent.click(screen.getByTestId('calc-add'));
    fireEvent.click(screen.getByTestId('calc-num-2'));
    expect(screen.getByTestId('calculator-display')).toHaveTextContent('6 + 2');

    fireEvent.click(screen.getByTestId('calc-backspace'));
    expect(screen.getByTestId('calculator-display')).toHaveTextContent('6 +');

    fireEvent.click(screen.getByTestId('calc-clear'));
    expect(screen.getByTestId('calculator-display')).toHaveTextContent('Tap a number!');
  });

  it('shows full visual counting equations and lets children switch object types', () => {
    renderCalc();
    fireEvent.click(screen.getByTestId('calc-mode-visual'));
    expect(screen.getByTestId('visual-counting-panel')).toBeInTheDocument();

    fireEvent.click(screen.getByTestId('quick-ex-2-add-3'));
    expect(screen.getByTestId('calculator-display')).toHaveTextContent('2 + 3 = 5');
    expect(screen.getByTestId('visual-group-first')).toBeInTheDocument();
    expect(screen.getByTestId('visual-group-second')).toBeInTheDocument();
    expect(screen.getByTestId('visual-group-result')).toHaveTextContent('5 apples');

    // Switch counting objects to balls.
    fireEvent.click(screen.getByTestId('counting-object-ball'));
    expect(screen.getByTestId('visual-group-result')).toHaveTextContent('5 balls');
  });

  it('hides Visual Counting Mode tab when disabled by parent settings', () => {
    window.localStorage.setItem(
      'little-learners:preferences',
      JSON.stringify({ visualCountingMode: false })
    );
    renderCalc();
    expect(screen.queryByTestId('calc-mode-visual')).not.toBeInTheDocument();
  });
});
