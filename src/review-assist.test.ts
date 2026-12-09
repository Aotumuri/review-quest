import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import type { Draft } from './draft.ts';
import type { Exercise, Finding } from './exercises.ts';
import { acceptedLineMatch, assessmentRequest, coverageSummary, hintRequest, parseHint, parseMatch } from './review-assist.ts';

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
  comments: [
    { file: 'order.ts', side: 'before', line: 6, text: '空文字は未指定と同じ扱いになっています。' },
    { file: 'order.ts', side: 'submitted', startLine: 8, line: 10, text: '確定処理でも同じ置き換えが起きます。' },
  ],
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

test('scores aligned findings, preserves before-line context, and checks supporting references', () => {
  const request = assessmentRequest(findings[0], 'typescript', draft);
  assert.match(request.prompt, /order\.ts 変更前 6行/);
  assert.match(request.prompt, /order\.ts 提出版 8〜10行/);
  assert.match(request.prompt, /空欄の扱い/);
  assert.doesNotMatch(request.prompt, /合計値/);

  const matched = { evidenceId: 'R2', cause: true, impact: false, fix: false };
  const missed = { evidenceId: 'none', cause: false, impact: false, fix: false };
  const results = [parseMatch(JSON.stringify(matched), 1, draft), parseMatch(JSON.stringify(missed), 2, draft)];
  assert.deepEqual(results.map(({ id }) => id), [1, 2]);
  assert.equal(results[0].evidence, '空文字は未指定と同じ扱いになっています。');
  assert.deepEqual(results[0].missing, ['impact', 'fix']);
  assert.deepEqual(coverageSummary(results.map(({ coverage }) => coverage)),
    { found: 1, partial: 0, missed: 1, percent: 50 });
  assert.equal(parseMatch(JSON.stringify({ ...matched, cause: false }), 1, draft).coverage, 'partial');
  assert.throws(() => parseMatch(JSON.stringify({ ...matched, evidenceId: 'R9' }), 1, draft));
  assert.throws(() => parseMatch(JSON.stringify({ ...matched, impact: 'yes' }), 1, draft));
  assert.deepEqual(coverageSummary(['found', 'partial']), { found: 1, partial: 1, missed: 0, percent: 75 });
});

test('identifies the reported missing remote surcharge while requiring an actual finding', () => {
  const exerciseRoot = new URL('../exercises/01-shipping-quote/', import.meta.url);
  const [threshold, remote]: Finding[] = JSON.parse(readFileSync(new URL('answer.json', exerciseRoot), 'utf8'));
  const code = readFileSync(new URL('typescript/submitted/quote.ts', exerciseRoot), 'utf8');
  const submitted = new Map([['quote.ts', code]]);
  const comment = {
    file: 'quote.ts',
    side: 'submitted',
    line: 6,
    text: '送料が0の時に遠方でも追加料金が0になってしまっている。',
  } as const;
  const review = { summary: '', comments: [comment] };

  const remoteMatch = acceptedLineMatch(remote, 2, 'typescript', review, submitted);
  assert.ok(remoteMatch);
  assert.equal(remoteMatch.evidence, comment.text);
  const thresholdMatch = parseMatch('{"evidenceId":"none","cause":false,"impact":false,"fix":false}', 1, review);
  assert.deepEqual(coverageSummary([thresholdMatch.coverage, remoteMatch.coverage]),
    { found: 1, partial: 0, missed: 1, percent: 50 });
  assert.equal(acceptedLineMatch(threshold, 1, 'typescript', review, submitted), undefined);
  assert.match(assessmentRequest(remote, 'typescript', review, submitted).prompt, /"line":6,"code":"const surcharge/);

  const unconfirmed = [
    { ...comment, line: 5 },
    { ...comment, side: 'before' as const },
    { ...comment, text: '地域加算は仕様どおりです。' },
    { ...comment, text: '送料が0の時に遠方でも追加料金が0になるわけではない。' },
  ];
  assert.equal(acceptedLineMatch(remote, 2, 'typescript', {
    summary: '', comments: [{ ...comment, startLine: 4, line: 7 }],
  }, submitted)?.coverage, 'found', 'a range that covers the line counts');
  unconfirmed.push({ ...comment, startLine: 3, line: 5 });
  for (const candidate of unconfirmed) {
    assert.equal(acceptedLineMatch(remote, 2, 'typescript', { summary: '', comments: [candidate] }, submitted), undefined);
  }

  const python = readFileSync(new URL('python/submitted/quote.py', exerciseRoot), 'utf8');
  const pythonLine = python.split('\n').findIndex((line) => line.includes('surcharge =')) + 1;
  assert.equal(acceptedLineMatch(remote, 2, 'python', {
    summary: '',
    comments: [{ file: 'quote.py', side: 'submitted', line: pythonLine, text: '基本送料が無料の場合、遠隔地の加算送料が０円になる。' }],
  }, new Map([['quote.py', python]]))?.coverage, 'found');
});
