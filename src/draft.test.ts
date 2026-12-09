import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readDraft, updateComment } from './draft.ts';

test('edits and deletes a single line without confusing old and new lines', () => {
  const start = { summary: 'summary', comments: [] };
  const before = { file: 'quote.ts', side: 'before', line: 2, text: 'old' } as const;
  const submitted = { ...before, side: 'submitted', text: 'new' } as const;
  const both = updateComment(updateComment(start, before), submitted);
  const edited = updateComment(both, { ...before, text: 'edited' });
  const removed = updateComment(edited, { ...submitted, text: '' });
  assert.deepEqual(removed, { summary: 'summary', comments: [{ ...before, text: 'edited' }] });
});

test('restores serialized drafts and reports corrupted or inaccessible data', () => {
  const draft = { summary: '保持される', comments: [] };
  assert.deepEqual(readDraft(() => JSON.stringify(draft)), { draft, error: false });
  assert.equal(readDraft(() => '{').error, true);
  assert.equal(readDraft(() => { throw new Error('denied'); }).error, true);
});
