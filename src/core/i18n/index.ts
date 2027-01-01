import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { languageRegistry } from '@/languages/registry';
import { englishLanguagePack } from '@/languages/packs/en';
import type { LanguagePack } from '@/languages/types';

/**
 * Registers built-in languages.
 * English is loaded eagerly as the instant default/fallback pack.
 * Bengali and Hindi are lazy-loaded via dynamic import() chunks so future
 * language packs scale cleanly without inflating the initial boot bundle.
 */
export function registerBuiltInLanguages(): void {
  if (!languageRegistry.has(englishLanguagePack.code)) {
    languageRegistry.register(englishLanguagePack, { isDefault: true });
  }

  if (!languageRegistry.has('bn')) {
    languageRegistry.registerLazy(
      {
        code: 'bn',
        locale: 'bn-IN',
        nativeName: 'বাংলা',
        scriptName: 'বাংলা বর্ণমালা',
        direction: 'ltr',
        hasCase: false,
        reviewStatus: 'draft-unreviewed',
      },
      async () => (await import('@/languages/packs/bn')).bengaliLanguagePack
    );
  }

  if (!languageRegistry.has('hi')) {
    languageRegistry.registerLazy(
      {
        code: 'hi',
        locale: 'hi-IN',
        nativeName: 'हिन्दी',
        scriptName: 'देवनागरी वर्णमाला',
        direction: 'ltr',
        hasCase: false,
        reviewStatus: 'draft-unreviewed',
      },
      async () => (await import('@/languages/packs/hi')).hindiLanguagePack
    );
  }
}

export function registerLanguagePack(pack: LanguagePack, isDefault = false): void {
  languageRegistry.register(pack, { isDefault });
  if (i18n.isInitialized) {
    i18n.addResourceBundle(pack.code, 'translation', pack.translations, true, true);
  }
}

export async function ensureLanguagePackLoaded(code: string): Promise<LanguagePack> {
  registerBuiltInLanguages();
  const pack = await languageRegistry.load(code);
  if (i18n.isInitialized) {
    i18n.addResourceBundle(pack.code, 'translation', pack.translations, true, true);
  }
  return pack;
}

export function initI18n(initialLanguage?: string): typeof i18n {
  registerBuiltInLanguages();

  const resources: Record<string, { translation: Record<string, unknown> }> = {};
  for (const pack of languageRegistry.getAll()) {
    resources[pack.code] = {
      translation: pack.translations as unknown as Record<string, unknown>,
    };
  }

  const fallbackLng = languageRegistry.getDefaultCode();
  const lng =
    initialLanguage && languageRegistry.isLoaded(initialLanguage)
      ? initialLanguage
      : fallbackLng;

  if (!i18n.isInitialized) {
    void i18n.use(initReactI18next).init({
      resources,
      lng,
      fallbackLng,
      interpolation: {
        escapeValue: false,
      },
      returnNull: false,
      returnEmptyString: false,
      saveMissing: Boolean(import.meta.env?.DEV),
      missingKeyHandler: (lngs, ns, key) => {
        if (import.meta.env?.DEV) {
          console.warn(`[i18n missing key] lang=${lngs.join(',')} ns=${ns} key=${key}`);
        }
      },
    });
  } else {
    for (const pack of languageRegistry.getAll()) {
      i18n.addResourceBundle(pack.code, 'translation', pack.translations, true, true);
    }
    void i18n.changeLanguage(lng);
  }

  applyDocumentLanguage(languageRegistry.get(lng));
  return i18n;
}

export function applyDocumentLanguage(pack: LanguagePack): void {
  if (typeof document === 'undefined') return;
  document.documentElement.lang = pack.code;
  document.documentElement.dir = pack.script.direction;
  if (pack.script.fontFamily) {
    document.documentElement.style.setProperty('--ll-script-font', pack.script.fontFamily);
  } else {
    document.documentElement.style.removeProperty('--ll-script-font');
  }
}

export default i18n;
