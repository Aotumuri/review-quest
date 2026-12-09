import { diffLines } from 'diff';

export interface CodeLine {
  kind: 'context' | 'addition' | 'deletion';
  text: string;
  oldLine?: number;
  newLine?: number;
}

export function sourceLines(source: string): string[] {
  return source.replace(/\r\n/g, '\n').replace(/\n$/, '').split('\n').filter((_, index) => source !== '' || index > 0);
}

export function fullRows(source: string): CodeLine[] {
  return sourceLines(source).map((text, index) => ({ kind: 'context', text, newLine: index + 1 }));
}

export function diffRows(before: string, after: string, context = 3): (CodeLine | number)[] {
  let oldLine = 1;
  let newLine = 1;
  const rows: CodeLine[] = [];
  const changed: number[] = [];
  for (const part of diffLines(before, after, { stripTrailingCr: true })) {
    for (const text of sourceLines(part.value)) {
      if (part.added) {
        changed.push(rows.length);
        rows.push({ kind: 'addition', text, newLine: newLine++ });
      } else if (part.removed) {
        changed.push(rows.length);
        rows.push({ kind: 'deletion', text, oldLine: oldLine++ });
      } else {
        rows.push({ kind: 'context', text, oldLine: oldLine++, newLine: newLine++ });
      }
    }
  }
  const visible = new Set<number>();
  for (const index of changed) {
    for (let nearby = Math.max(0, index - context); nearby <= Math.min(rows.length - 1, index + context); nearby++) {
      visible.add(nearby);
    }
  }
  const result: (CodeLine | number)[] = [];
  let skipped = 0;
  for (const [index, row] of rows.entries()) {
    if (!visible.has(index)) {
      skipped++;
      continue;
    }
    if (skipped) result.push(skipped);
    skipped = 0;
    result.push(row);
  }
  if (skipped) result.push(skipped);
  return result;
}
