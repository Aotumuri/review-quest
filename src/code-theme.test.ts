import { test } from 'node:test';
import assert from 'node:assert/strict';
import { codeThemes, readCodeTheme } from './code-theme.ts';
import { highlightSource } from './highlight.ts';

test('restores supported themes and falls back when storage or its value is invalid', () => {
  for (const theme of Object.keys(codeThemes)) assert.equal(readCodeTheme(() => theme), theme);
  assert.equal(readCodeTheme(() => 'constructor'), 'dark-plus');
  assert.equal(readCodeTheme(() => null), 'dark-plus');
  assert.equal(readCodeTheme(() => { throw new Error('storage disabled'); }), 'dark-plus');
});

test('uses distinct syntax colors and preserves source and line boundaries across themes', async () => {
  const typescript = 'const message = "hello";\n// note\nconsole.log(message);\n';
  const python = 'def greet(name):\r\n    """Return a message."""\r\n    return f"Hi {name}"\r\n';
  for (const [text, path] of [[typescript, 'review.ts'], [python, 'review.py']]) {
    const dark = await highlightSource(text, path, 'dark-plus');
    const light = await highlightSource(text, path, 'light-plus');
    const highContrast = await highlightSource(text, path, 'github-dark-high-contrast');
    const colors = (lines: typeof dark) => lines.flat().map((token) => token.color);
    for (const lines of [dark, light, highContrast]) {
      const lineText = lines.map((tokens) => tokens.map((token) => token.content).join('')).join('\n');
      assert.equal(lineText.trimEnd(), text.replace(/\r\n/g, '\n').trimEnd());
      assert.ok(new Set(colors(lines)).size >= 3);
    }
    assert.notDeepEqual(colors(dark), colors(light));
    assert.notDeepEqual(colors(dark), colors(highContrast));
  }
});
