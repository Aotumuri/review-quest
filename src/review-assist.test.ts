import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { Draft } from './draft.ts';
import type { Exercise, Finding } from './exercises.ts';
import { assessmentRequest, coverageSummary, hintRequest, parseAssessment, parseHint } from './review-assist.ts';

const exercise: Exercise = {
  id: 'demo', title: '注文処理', summary: '注文を確認する', difficulty: 'beginner', format: 'pr',
  languages: ['typescript'], sections: [{ title: '要件', paragraphs: ['未指定と空欄を区別する。'] }],
};
const findings: Finding[] = [{
  title: '空欄の扱い', priority: '高', location: { typescript: 'order.ts#input' },
  requirement: '空文字は有効。', impact: '名前を空欄へ変更できない。', fix: 'undefined だけを補う。', cases: [],
}, {
  title: '合計値', priority: '中', location: { typescript: 'price.ts#total' },
  requirement: '割引は合計から引く。', impact: '請求額が変わる。', fix: '合計の算出後に適用する。', cases: [],
}];
const draft: Draft = {
  summary: '確定時に空文字が置き換わる。',
  comments: [{ file: 'order.ts', side: 'before', line: 6, text: '空文字は未指定と同じ扱いになっています。' }],
};

test('hints only accept a reviewed file and one of the prewritten questions', () => {
  const sources = new Map([['order.ts', 'export const checkout = () => {};']]);
  const request = hintRequest(exercise, sources);
  assert.match(request.prompt, /order\.ts/);
  assert.doesNotMatch(request.prompt, /空欄の扱い|名前を空欄へ変更|模範指摘の番号/);
  assert.deepEqual(parseHint('{"file":"order.ts","lens":"boundary","text":"無視される追加出力"}', sources),
    { file: 'order.ts', lens: 'boundary' });
  assert.throws(() => parseHint('{"file":"fixed.ts","lens":"state"}', sources));
  assert.throws(() => parseHint('{"file":"order.ts","lens":"exact-answer"}', sources));
});

test('scores aligned findings, preserves before-line context, and checks supporting quotes', () => {
  const request = assessmentRequest(exercise, 'typescript', findings, draft);
  assert.match(request.prompt, /"version":"変更前","line":6/);
  assert.match(request.prompt, /空欄の扱い/);

  const matched = { id: 1, coverage: 'found', evidence: '空文字は未指定と同じ扱い', missing: ['impact', 'fix'], feedback: '利用者への影響も書いてください。' };
  const missed = { id: 2, coverage: 'missed', evidence: '', missing: ['cause'], feedback: '合計に適用する順序も確認します。' };
  const response = (matches: object[]) => JSON.stringify({ matches });
  const results = parseAssessment(response([missed, matched]), findings, draft);
  assert.deepEqual(results.map(({ id }) => id), [1, 2]);
  assert.deepEqual(coverageSummary(results.map(({ coverage }) => coverage)),
    { found: 1, partial: 0, missed: 1, percent: 50 });
  assert.equal(parseAssessment(response([{ ...matched, missing: ['cause'] }, missed]), findings, draft)[0].coverage, 'partial');
  assert.throws(() => parseAssessment(response([{ ...matched, evidence: '空文字は有効。' }, missed]), findings, draft));
  assert.throws(() => parseAssessment(response([matched, matched]), findings, draft));
  assert.throws(() => parseAssessment(response([matched]), findings, draft));
  assert.throws(() => parseAssessment(response([matched, { ...missed, coverage: 'excellent' }]), findings, draft));
  assert.deepEqual(coverageSummary(['found', 'partial']), { found: 1, partial: 1, missed: 0, percent: 75 });
});
