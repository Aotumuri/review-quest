export const codeThemes = {
  'dark-plus': 'VS Code Dark+',
  'light-plus': 'VS Code Light+',
  'github-dark-high-contrast': 'GitHub Dark High Contrast',
} as const;

export type CodeTheme = keyof typeof codeThemes;
export const codeThemeKey = 'review-quest:code-theme';

export function readCodeTheme(read: () => string | null): CodeTheme {
  try {
    const saved = read();
    if (saved && Object.hasOwn(codeThemes, saved)) return saved as CodeTheme;
  } catch {
    // A browser can disable storage while still allowing the viewer to be used.
  }
  return 'dark-plus';
}
