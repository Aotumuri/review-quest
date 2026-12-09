import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createBackup, parseBackup } from './backup.ts';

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
