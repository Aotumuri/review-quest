import { createBundledHighlighter, createSingletonShorthands } from '@shikijs/core';
import { createJavaScriptRegexEngine } from '@shikijs/engine-javascript';
import type { CodeTheme } from './code-theme.ts';

const createHighlighter = createBundledHighlighter({
  langs: {
    typescript: () => import('@shikijs/langs/typescript'),
    python: () => import('@shikijs/langs/python'),
  },
  themes: {
    'dark-plus': () => import('@shikijs/themes/dark-plus'),
    'light-plus': () => import('@shikijs/themes/light-plus'),
    'github-dark-high-contrast': () => import('@shikijs/themes/github-dark-high-contrast'),
  },
  engine: () => createJavaScriptRegexEngine(),
});

const { codeToTokensBase } = createSingletonShorthands(createHighlighter);

export function highlightSource(source: string, path: string, theme: CodeTheme) {
  return codeToTokensBase(source.replace(/\r\n/g, '\n'), {
    lang: path.endsWith('.py') ? 'python' : 'typescript',
    theme,
  });
}
