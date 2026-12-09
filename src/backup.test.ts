import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createBackup, parseBackup, restoreBackup } from './backup.ts';

test('backs up only this site\'s saved values and reads them back', () => {
  const backup = createBackup([
    ['review-quest:v1:progress', '{"a":{"reviewedAt":"x"}}'],
    ['review-quest:code-theme', 'dark-plus'],
    ['other-site', 'secret'],
  ], new Date('2026-12-09T00:00:00Z'));
  assert.deepEqual(Object.keys(backup.data), ['review-quest:v1:progress', 'review-quest:code-theme']);
  assert.equal(backup.exportedAt, '2026-12-09T00:00:00.000Z');
  assert.deepEqual(parseBackup(JSON.stringify(backup)), backup.data);
});

test('rejects files that are not backups and drops foreign keys', () => {
  assert.throws(() => parseBackup('{'));
  assert.throws(() => parseBackup('null'));
  assert.throws(() => parseBackup(JSON.stringify({ app: 'other', version: 1, data: {} })));
  assert.throws(() => parseBackup(JSON.stringify({ app: 'review-quest', version: 2, data: {} })));
  assert.deepEqual(parseBackup(JSON.stringify({
    app: 'review-quest', version: 1, data: { 'review-quest:v1:x': 'ok', 'other': 'no', 'review-quest:v1:y': 1 },
  })), { 'review-quest:v1:x': 'ok' });
});

function memoryStorage(entries: Record<string, string>, limit = Infinity): Storage {
  const store = new Map(Object.entries(entries));
  return {
    get length() { return store.size; },
    key: (index) => [...store.keys()][index] ?? null,
    getItem: (key) => store.get(key) ?? null,
    setItem: (key, value) => {
      if (store.size >= limit && !store.has(key)) throw new Error('QuotaExceededError');
      store.set(key, value);
    },
    removeItem: (key) => { store.delete(key); },
    clear: () => store.clear(),
  };
}

test('restoring replaces this site\'s values and keeps them when a write fails', () => {
  const storage = memoryStorage({ 'review-quest:v1:a': 'old', 'review-quest:v1:b': 'old', other: 'keep' });
  restoreBackup({ 'review-quest:v1:c': 'new' }, storage);
  assert.equal(storage.getItem('review-quest:v1:a'), null);
  assert.equal(storage.getItem('review-quest:v1:c'), 'new');
  assert.equal(storage.getItem('other'), 'keep');

  const full = memoryStorage({ 'review-quest:v1:a': 'old', 'review-quest:v1:b': 'old', other: 'keep' }, 3);
  assert.throws(() => restoreBackup({ 'review-quest:v1:x': '1', 'review-quest:v1:y': '2', 'review-quest:v1:z': '3' }, full));
  assert.equal(full.getItem('review-quest:v1:a'), 'old');
  assert.equal(full.getItem('review-quest:v1:b'), 'old');
  assert.equal(full.getItem('review-quest:v1:x'), null);
  assert.equal(full.getItem('other'), 'keep');
});
