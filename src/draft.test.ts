import { test } from 'node:test';
import assert from 'node:assert/strict';
import { coversLine, lineRange, readDraft, updateComment } from './draft.ts';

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

test('keeps multi-line comments separate from single lines and validates saved ranges', () => {
  const range = lineRange('quote.ts', 'submitted', 7, 4);
  assert.deepEqual(range, { file: 'quote.ts', side: 'submitted', startLine: 4, line: 7 });
  assert.deepEqual(lineRange('quote.ts', 'submitted', 3, 3), { file: 'quote.ts', side: 'submitted', line: 3 });
  assert.ok(coversLine(range, 'quote.ts', 'submitted', 5));
  assert.ok(!coversLine(range, 'quote.ts', 'before', 5));
  assert.ok(!coversLine(range, 'quote.ts', 'submitted', 8));

  const single = { file: 'quote.ts', side: 'submitted', line: 7, text: 'single' } as const;
  const both = updateComment(updateComment({ summary: '', comments: [] }, single), { ...range, text: 'range' });
  assert.equal(both.comments.length, 2);
  assert.deepEqual(updateComment(both, { ...range, text: '' }).comments, [single]);

  const saved = (comments: unknown[]) => readDraft(() => JSON.stringify({ summary: '', comments }));
  assert.equal(saved([{ ...range, text: 'ok' }]).error, false);
  assert.equal(saved([{ ...range, startLine: 7, text: 'empty range' }]).error, true);
  assert.equal(saved([{ ...range, startLine: 0, text: 'bad' }]).error, true);
});
