import { test } from 'node:test';
import assert from 'node:assert/strict';
import { diffRows, fullRows } from './code-lines.ts';

test('shows edited lines and preserves distinct old and new anchors', () => {
  assert.deepEqual(diffRows('header\nold\nend\n', 'header\nnew\nextra\nend\n'), [
    { kind: 'context', text: 'header', oldLine: 1, newLine: 1 },
    { kind: 'deletion', text: 'old', oldLine: 2 },
    { kind: 'addition', text: 'new', newLine: 2 },
    { kind: 'addition', text: 'extra', newLine: 3 },
    { kind: 'context', text: 'end', oldLine: 3, newLine: 4 },
  ]);
});

test('supports added and removed files, blank rows, and collapsed context', () => {
  assert.deepEqual(diffRows('', 'new\n'), [{ kind: 'addition', text: 'new', newLine: 1 }]);
  assert.deepEqual(diffRows('old\n', ''), [{ kind: 'deletion', text: 'old', oldLine: 1 }]);
  assert.deepEqual(fullRows(''), []);
  assert.deepEqual(fullRows('\n'), [{ kind: 'context', text: '', newLine: 1 }]);
  assert.deepEqual(diffRows('a\nb\nc\nx\n', 'a\nb\nc\ny\n', 1), [
    2,
    { kind: 'context', text: 'c', oldLine: 3, newLine: 3 },
    { kind: 'deletion', text: 'x', oldLine: 4 },
    { kind: 'addition', text: 'y', newLine: 4 },
  ]);
});
