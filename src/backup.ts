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

function storedEntries(): [string, string][] {
  const entries: [string, string][] = [];
  for (let index = 0; index < localStorage.length; index++) {
    const key = localStorage.key(index);
    const value = key === null ? null : localStorage.getItem(key);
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

/** Replaces this site's saved values with the backup's. */
export function restoreBackup(data: Record<string, string>): void {
  for (const [key] of storedEntries()) if (key.startsWith(storagePrefix)) localStorage.removeItem(key);
  for (const [key, value] of Object.entries(data)) localStorage.setItem(key, value);
}
