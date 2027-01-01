import { Preferences } from '@capacitor/preferences';
import type { ProgressSnapshot } from '@/core/progress/types';
import { getPlatform, type AppPlatform } from './platformService';

export const NATIVE_PROGRESS_KEY = 'little-learners:progress-v2';

/**
 * Platform-agnostic persistence backend for learning progress snapshots.
 * Web, Android, and iOS all serialize the exact same v2 ProgressSnapshot schema
 * so exports and migrations remain 100% portable across platforms.
 */
export interface ProgressStorage {
  readonly storageName: 'indexeddb' | 'android-preferences' | 'ios-preferences';
  read(): Promise<ProgressSnapshot | null>;
  write(snapshot: ProgressSnapshot): Promise<void>;
  clear(): Promise<void>;
}

const DB_NAME = 'little-learners-progress';
const DB_VERSION = 2;
const STORE_NAME = 'progress';
const SNAPSHOT_KEY = 'snapshot';

function hasIndexedDb(): boolean {
  return typeof indexedDB !== 'undefined' && indexedDB !== null;
}

function openIndexedDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function readIndexedDb(db: IDBDatabase): Promise<ProgressSnapshot | null> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const req = store.get(SNAPSHOT_KEY);
    req.onsuccess = () => resolve((req.result as ProgressSnapshot | undefined) ?? null);
    req.onerror = () => reject(req.error);
  });
}

function writeIndexedDb(db: IDBDatabase, snapshot: ProgressSnapshot): Promise<void> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    store.put(snapshot, SNAPSHOT_KEY);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

function clearIndexedDb(db: IDBDatabase): Promise<void> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    store.delete(SNAPSHOT_KEY);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

/** Web adapter backed by IndexedDB. */
export class WebProgressStorage implements ProgressStorage {
  readonly storageName = 'indexeddb' as const;
  private dbPromise: Promise<IDBDatabase> | null = null;

  private getDb(): Promise<IDBDatabase> | null {
    if (!hasIndexedDb()) return null;
    if (!this.dbPromise) {
      this.dbPromise = openIndexedDb().catch((err) => {
        this.dbPromise = null;
        throw err;
      });
    }
    return this.dbPromise;
  }

  async read(): Promise<ProgressSnapshot | null> {
    const dbP = this.getDb();
    if (!dbP) return null;
    try {
      const db = await dbP;
      return await readIndexedDb(db);
    } catch {
      return null;
    }
  }

  async write(snapshot: ProgressSnapshot): Promise<void> {
    const dbP = this.getDb();
    if (!dbP) return;
    try {
      const db = await dbP;
      await writeIndexedDb(db, snapshot);
    } catch {
      // Caller retains in-memory snapshot gracefully.
    }
  }

  async clear(): Promise<void> {
    const dbP = this.getDb();
    if (!dbP) return;
    try {
      const db = await dbP;
      await clearIndexedDb(db);
    } catch {
      // Ignore cleanup errors gracefully.
    }
  }
}

/**
 * Shared native Preferences storage adapter (Android SharedPreferences / iOS UserDefaults).
 * Automatically migrates any pre-existing WebView IndexedDB snapshot on first native read
 * and writes a staging backup key to protect against interrupted writes.
 */
class NativePreferencesProgressStorage implements ProgressStorage {
  readonly storageName: 'android-preferences' | 'ios-preferences';
  private readonly webFallback = new WebProgressStorage();

  constructor(storageName: 'android-preferences' | 'ios-preferences') {
    this.storageName = storageName;
  }

  private parseSnapshot(raw: string | null | undefined): ProgressSnapshot | null {
    if (!raw) return null;
    try {
      const parsed = JSON.parse(raw) as unknown;
      return parsed && typeof parsed === 'object' ? (parsed as ProgressSnapshot) : null;
    } catch {
      return null;
    }
  }

  async read(): Promise<ProgressSnapshot | null> {
    try {
      const primary = await Preferences.get({ key: NATIVE_PROGRESS_KEY });
      const parsedPrimary = this.parseSnapshot(primary.value);
      if (parsedPrimary) {
        return parsedPrimary;
      }
      // Recover from backup key if primary write was missing or corrupted.
      const backup = await Preferences.get({ key: `${NATIVE_PROGRESS_KEY}:bak` });
      const parsedBackup = this.parseSnapshot(backup.value);
      if (parsedBackup) {
        await Preferences.set({ key: NATIVE_PROGRESS_KEY, value: JSON.stringify(parsedBackup) }).catch(() => {});
        return parsedBackup;
      }
      // One-time migration from WebView IndexedDB if prior data exists.
      const legacy = await this.webFallback.read();
      if (legacy) {
        await this.write(legacy);
        return legacy;
      }
      return null;
    } catch {
      return this.webFallback.read();
    }
  }

  async write(snapshot: ProgressSnapshot): Promise<void> {
    const serialized = JSON.stringify(snapshot);
    try {
      // Write backup first, then primary, guarding against truncated/interrupted writes.
      await Preferences.set({ key: `${NATIVE_PROGRESS_KEY}:bak`, value: serialized });
      await Preferences.set({ key: NATIVE_PROGRESS_KEY, value: serialized });
    } catch {
      // Keep WebView IndexedDB copy updated as safety net.
      await this.webFallback.write(snapshot);
    }
  }

  async clear(): Promise<void> {
    try {
      await Preferences.remove({ key: NATIVE_PROGRESS_KEY });
      await Preferences.remove({ key: `${NATIVE_PROGRESS_KEY}:bak` });
    } catch {
      // Ignore removal errors.
    }
    await this.webFallback.clear();
  }
}

export class AndroidProgressStorage extends NativePreferencesProgressStorage {
  constructor() {
    super('android-preferences');
  }
}

export class IOSProgressStorage extends NativePreferencesProgressStorage {
  constructor() {
    super('ios-preferences');
  }
}

export function createProgressStorage(platform: AppPlatform = getPlatform()): ProgressStorage {
  if (platform === 'android') return new AndroidProgressStorage();
  if (platform === 'ios') return new IOSProgressStorage();
  return new WebProgressStorage();
}
