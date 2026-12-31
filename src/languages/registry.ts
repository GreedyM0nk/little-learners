import type { LanguagePack } from './types';

class LanguageRegistry {
  private packs = new Map<string, LanguagePack>();
  private defaultCode = 'en';

  register(pack: LanguagePack, options?: { isDefault?: boolean }): void {
    this.packs.set(pack.code, pack);
    if (options?.isDefault) {
      this.defaultCode = pack.code;
    }
  }

  get(code: string): LanguagePack {
    return this.packs.get(code) ?? this.packs.get(this.defaultCode) ?? this.getAll()[0];
  }

  has(code: string): boolean {
    return this.packs.has(code);
  }

  getAll(): LanguagePack[] {
    return Array.from(this.packs.values());
  }

  getDefaultCode(): string {
    return this.defaultCode;
  }

  clear(): void {
    this.packs.clear();
    this.defaultCode = 'en';
  }
}

export const languageRegistry = new LanguageRegistry();
