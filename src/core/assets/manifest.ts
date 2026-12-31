export type AssetKind = 'image' | 'audio';

export interface AssetManifestEntry {
  id: string;
  kind: AssetKind;
  path: string;
  mimeType: string;
  language?: string;
  module?: string;
  alt?: string;
  fallbackText?: string;
}

export interface AssetManifest {
  version: number;
  generatedAt: string;
  assets: AssetManifestEntry[];
}

export interface AudioReference {
  /** Optional local audio asset path (e.g. "/assets/audio/en/letter-a.mp3"). */
  file?: string;
  /** Spoken fallback text used by offline Web Speech API when no audio file is present. */
  speechText: string;
  /** Optional speech rate override (e.g., slower for phonics). */
  speechRate?: number;
  /** Optional speech pitch override. */
  speechPitch?: number;
}

export class AssetResolver {
  private entries = new Map<string, AssetManifestEntry>();

  load(manifest: AssetManifest): void {
    this.entries.clear();
    for (const entry of manifest.assets) {
      this.entries.set(entry.id, entry);
    }
  }

  get(id: string): AssetManifestEntry | undefined {
    return this.entries.get(id);
  }

  resolvePath(id: string, fallback?: string): string | undefined {
    return this.entries.get(id)?.path ?? fallback;
  }

  listByModule(moduleName: string): AssetManifestEntry[] {
    return Array.from(this.entries.values()).filter((e) => e.module === moduleName);
  }
}

export const assetResolver = new AssetResolver();
