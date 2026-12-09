export const storagePrefix = 'review-quest:';

export interface Backup {
  app: 'review-quest';
  version: 1;
  exportedAt: string;
  data: Record<string, string>;
}

/** Collects every value this site saved in the browser: drafts, progress and settings. */
export function createBackup(entries: Iterable<[string, string]>, now: Date): Backup {
  const data: Record<string, string> = {};
  for (const [key, value] of entries) if (key.startsWith(storagePrefix)) data[key] = value;
  return { app: 'review-quest', version: 1, exportedAt: now.toISOString(), data };
}

/** Reads a backup file, keeping only this site's keys with string values. Throws when the file is not a backup. */
export function parseBackup(text: string): Record<string, string> {
  const item = JSON.parse(text) as Partial<Backup> | null;
  if (!item || typeof item !== 'object' || item.app !== 'review-quest' || item.version !== 1
    || !item.data || typeof item.data !== 'object' || Array.isArray(item.data)) {
    throw new Error('Not a Review Quest backup');
  }
  return Object.fromEntries(Object.entries(item.data).filter(
    (entry): entry is [string, string] => entry[0].startsWith(storagePrefix) && typeof entry[1] === 'string',
  ));
}

function storedEntries(storage: Storage = localStorage): [string, string][] {
  const entries: [string, string][] = [];
  for (let index = 0; index < storage.length; index++) {
    const key = storage.key(index);
    const value = key === null ? null : storage.getItem(key);
    if (key !== null && value !== null) entries.push([key, value]);
  }
  return entries;
}

export function downloadBackup(): void {
  const now = new Date();
  const blob = new Blob([JSON.stringify(createBackup(storedEntries(), now), null, 2)], { type: 'application/json' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = 'review-quest-' + now.toISOString().slice(0, 10) + '.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 0);
}

/** Replaces this site's saved values with the backup's. If a write fails, the earlier values are put back and the error is rethrown. */
export function restoreBackup(data: Record<string, string>, storage: Storage = localStorage): void {
  const previous = storedEntries(storage).filter(([key]) => key.startsWith(storagePrefix));
  const clear = () => {
    for (const [key] of storedEntries(storage)) if (key.startsWith(storagePrefix)) storage.removeItem(key);
  };
  clear();
  try {
    for (const [key, value] of Object.entries(data)) storage.setItem(key, value);
  } catch (error) {
    clear();
    for (const [key, value] of previous) storage.setItem(key, value);
    throw error;
  }
}
