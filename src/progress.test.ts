import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { Language } from './exercises.ts';
import { draftKey, exerciseStatus, markReviewed, markTotals, nextExercise, readProgress, resumeLanguage, withMarks } from './progress.ts';

const exercise: { id: string; languages: Language[] } = { id: '01-shipping-quote', languages: ['typescript', 'python'] };

test('derives not started, drafting and reviewed states', () => {
  const store = new Map<string, string>();
  const read = (key: string) => store.get(key) ?? null;
  assert.equal(exerciseStatus(exercise, {}, read), 'new');
  store.set(draftKey(exercise.id, 'python'), JSON.stringify({ summary: '', comments: [] }));
  assert.equal(exerciseStatus(exercise, {}, read), 'new');
  store.set(draftKey(exercise.id, 'python'), JSON.stringify({ summary: '気になる点', comments: [] }));
  assert.equal(exerciseStatus(exercise, {}, read), 'drafting');
  const progress = markReviewed({}, exercise.id, new Date('2026-12-09T00:00:00Z'));
  assert.equal(exerciseStatus(exercise, progress, read), 'reviewed');
});

test('keeps the first review time and ignores corrupted progress', () => {
  const first = markReviewed({}, 'a', new Date('2026-01-01T00:00:00Z'));
  assert.equal(markReviewed(first, 'a', new Date('2026-02-01T00:00:00Z')), first);
  assert.deepEqual(readProgress(() => JSON.stringify(first)), first);
  assert.deepEqual(readProgress(() => '{'), {});
  assert.deepEqual(readProgress(() => JSON.stringify({ a: { reviewedAt: 1 }, b: null })), {});
  assert.deepEqual(readProgress(() => { throw new Error('denied'); }), {});
});

test('recommends unfinished drafts first, then the next unreviewed exercise', () => {
  const items = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];
  assert.equal(nextExercise(items, new Map()), items[0]);
  assert.equal(nextExercise(items, new Map([['a', 'reviewed']])), items[1]);
  assert.equal(nextExercise(items, new Map([['a', 'reviewed'], ['c', 'drafting']])), items[2]);
  assert.equal(nextExercise(items, new Map(items.map((item) => [item.id, 'reviewed']))), undefined);
});

test('resumes the language that holds the saved draft', () => {
  const store = new Map<string, string>();
  const read = (key: string) => store.get(key) ?? null;
  assert.equal(resumeLanguage(exercise, read), 'typescript');
  store.set(draftKey(exercise.id, 'python'), JSON.stringify({ summary: '途中', comments: [] }));
  assert.equal(resumeLanguage(exercise, read), 'python');
});

test('keeps how each finding was judged and totals the found ones', () => {
  const reviewed = markReviewed({}, 'a', new Date('2026-01-01T00:00:00Z'));
  const progress = withMarks(reviewed, 'a', { 送料: 'found', 加算: 'partial' }, 3, new Date('2026-02-01T00:00:00Z'));
  assert.equal(progress.a.reviewedAt, '2026-01-01T00:00:00.000Z');
  const withB = withMarks(progress, 'b', { 順序: 'missed' }, 1, new Date('2026-02-01T00:00:00Z'));
  assert.deepEqual(readProgress(() => JSON.stringify(withB)), withB);
  assert.deepEqual(markTotals(withB), { found: 1, partial: 1, findings: 4 });
  assert.deepEqual(readProgress(() => JSON.stringify({ a: { reviewedAt: 'x', marks: { 送料: 'maybe' }, findings: 2 } })), { a: { reviewedAt: 'x' } });
});
