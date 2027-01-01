import { describe, expect, it, beforeEach } from 'vitest';
import i18n, { initI18n, registerLanguagePack } from './index';
import { englishLanguagePack } from '@/languages/packs/en';

describe('i18next missing translation fallback', () => {
  beforeEach(() => {
    initI18n('en');
  });

  it('falls back to English when a language pack is missing a translation key', async () => {
    const partialPack = {
      ...englishLanguagePack,
      code: 'xx',
      locale: 'xx-XX',
      nativeName: 'Test Partial',
      translations: {
        ...englishLanguagePack.translations,
        home: {
          ...englishLanguagePack.translations.home,
          greeting: undefined as unknown as string,
        },
      },
    };
    registerLanguagePack(partialPack);
    await i18n.changeLanguage('xx');
    expect(i18n.t('home.greeting')).toBe('Welcome to Kalpika!');
    await i18n.changeLanguage('en');
  });
});
