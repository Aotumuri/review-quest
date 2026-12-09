import { test } from 'node:test';
import assert from 'node:assert/strict';
import { nearbyComments } from './answer-comparison.ts';
import type { Finding } from './exercises.ts';

const submitted = new Map([['order.ts', Array.from({ length: 20 }, (_, index) => index === 9 ? 'const total = price;' : '// line').join('\n')]]);
const finding: Finding = {
  title: '合計', priority: '高', location: { typescript: 'order.ts#const total' },
  requirement: '', impact: '', fix: '', cases: [],
};

test('comments on or near the finding line in the submitted file are shown beside it', () => {
  const comments = [
    { file: 'order.ts', side: 'submitted' as const, line: 10, text: '合計が違う' },
    { file: 'order.ts', side: 'submitted' as const, startLine: 12, line: 13, text: '近い' },
    { file: 'order.ts', side: 'submitted' as const, line: 2, text: '遠い' },
    { file: 'order.ts', side: 'before' as const, line: 10, text: '変更前' },
    { file: 'other.ts', side: 'submitted' as const, line: 10, text: '別ファイル' },
  ];
  const draft = { summary: '', comments };
  assert.deepEqual(nearbyComments(finding, 'typescript', draft, submitted).map(({ text }) => text), ['合計が違う', '近い']);
});
