import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { languageRegistry } from '@/languages/registry';
import { englishLanguagePack } from '@/languages/packs/en';
import type { LanguagePack } from '@/languages/types';

// Register built-in language packs.
// To add a new language pack, import it and call registerLanguagePack(pack).
export function registerLanguagePack(pack: LanguagePack, isDefault = false): void {
  languageRegistry.register(pack, { isDefault });
  if (i18n.isInitialized) {
    i18n.addResourceBundle(pack.code, 'translation', pack.translations, true, true);
  }
}

export function initI18n(initialLanguage?: string): typeof i18n {
  if (!languageRegistry.has(englishLanguagePack.code)) {
    languageRegistry.register(englishLanguagePack, { isDefault: true });
  }

  const resources: Record<string, { translation: Record<string, unknown> }> = {};
  for (const pack of languageRegistry.getAll()) {
    resources[pack.code] = {
      translation: pack.translations as unknown as Record<string, unknown>,
    };
  }

  const fallbackLng = languageRegistry.getDefaultCode();
  const lng = initialLanguage && languageRegistry.has(initialLanguage) ? initialLanguage : fallbackLng;

  if (!i18n.isInitialized) {
    void i18n.use(initReactI18next).init({
      resources,
      lng,
      fallbackLng,
      interpolation: {
        escapeValue: false,
      },
      returnNull: false,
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
