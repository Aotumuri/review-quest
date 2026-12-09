import { useEffect, useState } from 'react';
import type { CodeTheme } from './code-theme.ts';
import type { highlightSource } from './highlight.ts';

type Lines = Awaited<ReturnType<typeof highlightSource>>;

interface PanelTokens {
  path: string;
  theme: CodeTheme;
  before: Lines;
  submitted: Lines;
}

export function useCodeTokens(path: string, theme: CodeTheme, before: string | undefined, submitted: string | undefined) {
  const [tokens, setTokens] = useState<PanelTokens>();

  useEffect(() => {
    if (!path) return;
    let active = true;

    import('./highlight.ts').then(({ highlightSource }) => Promise.all([
      before ? highlightSource(before, path, theme) : [],
      submitted ? highlightSource(submitted, path, theme) : [],
    ])).then(([previousLines, currentLines]) => {
      if (active) setTokens({ path, theme, before: previousLines, submitted: currentLines });
    }).catch(() => {
      if (active) setTokens(undefined);
    });

    return () => { active = false; };
  }, [path, theme, before, submitted]);

  return tokens?.path === path && tokens.theme === theme ? tokens : undefined;
}
