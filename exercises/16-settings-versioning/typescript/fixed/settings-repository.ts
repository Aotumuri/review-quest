import { decode, encode, type Settings } from './settings-codec.ts';
import type { RecordStore } from './record-store.ts';

export function readSettings(store: RecordStore, id: string) {
  return decode(store.read(id));
}

export function updateLanguage(store: RecordStore, id: string, language: Settings['language']) {
  const saved = readSettings(store, id);
  store.write(id, encode({ ...saved, language }));
}
