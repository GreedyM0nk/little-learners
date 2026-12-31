import type { LanguagePack } from './types';

/**
 * Formats an integer using the active language pack's numeral system when defined
 * (e.g., Bengali ০-৯, Devanagari ०-९), defaulting to standard Western Arabic digits.
 */
export function formatNumberForLanguage(value: number, pack: Pick<LanguagePack, 'script'>): string {
  const digits = pack.script.numerals;
  const raw = String(value);
  if (!digits || digits.length !== 10) return raw;
  return raw.replace(/\d/g, (ch) => digits[Number(ch)] ?? ch);
}
