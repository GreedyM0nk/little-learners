import { useRef, useState, type FormEvent } from 'react';
import { Lock, ShieldCheck } from 'lucide-react';
import { BigButton } from '@/shared/components/BigButton';
import { PlayCard } from '@/shared/components/PlayCard';

interface ParentGateProps {
  title: string;
  description: string;
  promptLabel: string;
  submitLabel: string;
  errorLabel: string;
  onUnlock: () => void;
}

/**
 * Child-safe adult verification challenge (simple randomized arithmetic)
 * placed in front of the Parent Dashboard, Parent Settings, and reset actions.
 */
export function ParentGate({
  title,
  description,
  promptLabel,
  submitLabel,
  errorLabel,
  onUnlock,
}: ParentGateProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [challenge] = useState(() => {
    const a = 6 + Math.floor(Math.random() * 6);
    const b = 4 + Math.floor(Math.random() * 5);
    return { a, b, answer: a + b };
  });
  const [input, setInput] = useState('');
  const [error, setError] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (input.trim() !== '' && Number(input.trim()) === challenge.answer) {
      setError(false);
      onUnlock();
    } else {
      setError(true);
      setInput('');
      inputRef.current?.focus();
    }
  };

  const describedBy = error ? 'parent-gate-desc parent-gate-error-msg' : 'parent-gate-desc';

  return (
    <PlayCard
      className="mx-auto max-w-md p-6 text-center sm:p-8"
      data-testid="parent-gate"
      role="region"
      aria-labelledby="parent-gate-title"
    >
      <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--ll-surface-soft)] text-[var(--ll-grape-dark)]">
        <Lock className="h-8 w-8" aria-hidden="true" />
      </div>
      <h1
        id="parent-gate-title"
        className="font-display text-2xl font-extrabold text-[var(--ll-ink)]"
      >
        {title}
      </h1>
      <p
        id="parent-gate-desc"
        className="mt-1 text-sm font-semibold text-[var(--ll-ink-muted)]"
      >
        {description}
      </p>

      <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-3" noValidate>
        <label
          htmlFor="parent-gate-input"
          className="font-display text-xl font-extrabold text-[var(--ll-ink)]"
          data-testid="parent-gate-question"
        >
          {promptLabel.replace('{{a}}', String(challenge.a)).replace('{{b}}', String(challenge.b))}
        </label>
        <input
          ref={inputRef}
          id="parent-gate-input"
          data-testid="parent-gate-input"
          type="number"
          inputMode="numeric"
          autoFocus
          value={input}
          aria-invalid={error}
          aria-describedby={describedBy}
          onChange={(e) => {
            setInput(e.target.value);
            if (error) setError(false);
          }}
          className="mx-auto min-h-12 w-32 rounded-2xl border-2 bg-white px-4 text-center font-display text-2xl font-extrabold text-[var(--ll-ink)] focus:outline-none focus:ring-4 focus:ring-[var(--ll-grape)]/30"
          style={{
            borderColor: error ? '#DC2626' : 'var(--ll-border)',
          }}
          autoComplete="off"
        />
        {error && (
          <div
            id="parent-gate-error-msg"
            role="alert"
            aria-live="assertive"
            data-testid="parent-gate-error"
            className="mx-auto rounded-2xl border-2 border-[#FCA5A5] bg-[#FEF2F2] px-4 py-2 text-sm font-extrabold text-[#991B1B]"
          >
            {errorLabel}
          </div>
        )}
        <BigButton
          type="submit"
          size="md"
          color="var(--ll-grape)"
          shadowColor="var(--ll-grape-dark)"
          data-testid="parent-gate-submit"
          className="mt-1"
        >
          <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          {submitLabel}
        </BigButton>
      </form>
    </PlayCard>
  );
}
