import type { LanguageMetadata, LanguagePack } from './types';

export type LanguagePackLoader = () => Promise<LanguagePack>;

class LanguageRegistry {
  private packs = new Map<string, LanguagePack>();
  private loaders = new Map<string, LanguagePackLoader>();
  private metadata = new Map<string, LanguageMetadata>();
  private defaultCode = 'en';

  register(pack: LanguagePack, options?: { isDefault?: boolean }): void {
    this.packs.set(pack.code, pack);
    this.metadata.set(pack.code, {
      code: pack.code,
      locale: pack.locale,
      nativeName: pack.nativeName,
      scriptName: pack.script.scriptName,
      direction: pack.script.direction,
      hasCase: pack.script.hasCase,
      reviewStatus: pack.reviewStatus ?? 'draft-unreviewed',
    });
    if (options?.isDefault) {
      this.defaultCode = pack.code;
    }
  }

  /**
   * Registers a lazy-loaded language pack so non-default scripts are code-split
   * and only imported when selected by the user or parent.
   */
  registerLazy(meta: LanguageMetadata, loader: LanguagePackLoader): void {
    this.metadata.set(meta.code, meta);
    this.loaders.set(meta.code, loader);
  }

  isLoaded(code: string): boolean {
    return this.packs.has(code);
  }

  async load(code: string): Promise<LanguagePack> {
    const existing = this.packs.get(code);
    if (existing) return existing;
    const loader = this.loaders.get(code);
    if (loader) {
      const pack = await loader();
      this.register(pack);
      return pack;
    }
    return this.get(this.defaultCode);
  }

  get(code: string): LanguagePack {
    return this.packs.get(code) ?? this.packs.get(this.defaultCode) ?? this.getAll()[0];
  }

  has(code: string): boolean {
    return this.packs.has(code) || this.loaders.has(code);
  }

  getAll(): LanguagePack[] {
    return Array.from(this.packs.values());
  }

  getAllMetadata(): LanguageMetadata[] {
    return Array.from(this.metadata.values());
  }

  getMetadata(code: string): LanguageMetadata | undefined {
    return this.metadata.get(code);
  }

  getDefaultCode(): string {
    return this.defaultCode;
  }

  clear(): void {
    this.packs.clear();
    this.loaders.clear();
    this.metadata.clear();
    this.defaultCode = 'en';
  }
}

export const languageRegistry = new LanguageRegistry();
