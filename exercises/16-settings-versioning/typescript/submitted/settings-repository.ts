import { decode, encode, type Settings } from './settings-codec.ts';
import type { RecordStore } from './record-store.ts';

export function readSettings(store: RecordStore, id: string) {
  const record = store.read(id) as { version: number };
  const settings = decode(record);
  if (record.version === 1) store.write(id, encode(settings));
  return settings;
}

export function updateLanguage(store: RecordStore, id: string, language: Settings['language']) {
  const saved = readSettings(store, id);
  store.write(id, encode({ ...saved, language }));
}
