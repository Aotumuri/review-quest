import { sourceLines } from './code-lines.ts';
import type { SourceFiles } from './exercises.ts';

export function locateFinding(location: string, submitted?: SourceFiles) {
  const [file, symbol] = location.split('#', 2);
  if (!symbol || !submitted) return { file, symbol };
  const lines = sourceLines(submitted.get(file) ?? '');
  const index = lines.findIndex((line) => line.includes(symbol));
  return index < 0 ? { file, symbol } : { file, symbol, line: index + 1, code: lines[index].trim() };
}
