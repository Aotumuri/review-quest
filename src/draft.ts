export interface LineComment {
  file: string;
  side: 'before' | 'submitted';
  /** First line of a multi-line comment. Omitted for a single line. */
  startLine?: number;
  /** Last (or only) line the comment refers to. */
  line: number;
  text: string;
}

export type CommentRange = Omit<LineComment, 'text'>;

export interface Draft {
  summary: string;
  comments: LineComment[];
}

const emptyDraft: Draft = { summary: '', comments: [] };

export function startLine(range: CommentRange): number {
  return range.startLine ?? range.line;
}

/** Builds a range between two lines picked in either order. */
export function lineRange(file: string, side: LineComment['side'], from: number, to: number): CommentRange {
  const [first, last] = from <= to ? [from, to] : [to, from];
  return first === last ? { file, side, line: last } : { file, side, startLine: first, line: last };
}

export function commentKey(range: CommentRange): string {
  return JSON.stringify([range.file, range.side, startLine(range), range.line]);
}

export function matchesComment(a: CommentRange, b: CommentRange): boolean {
  return a.file === b.file && a.side === b.side && a.line === b.line && startLine(a) === startLine(b);
}

export function coversLine(range: CommentRange, file: string, side: LineComment['side'], line: number): boolean {
  return range.file === file && range.side === side && startLine(range) <= line && line <= range.line;
}

export function updateComment(draft: Draft, comment: LineComment): Draft {
  const comments = draft.comments.filter((entry) => !matchesComment(entry, comment));
  if (comment.text.trim()) comments.push(comment);
  return { ...draft, comments };
}

export function readDraft(read: () => string | null): { draft: Draft; error: boolean } {
  try {
    const saved = read();
    if (!saved) return { draft: emptyDraft, error: false };
    const item = JSON.parse(saved);
    if (typeof item?.summary !== 'string' || !Array.isArray(item.comments)
      || item.comments.some((entry: LineComment) => (
        !entry || typeof entry.file !== 'string' || typeof entry.text !== 'string'
        || !Number.isSafeInteger(entry.line) || entry.line < 1
        || (entry.startLine !== undefined && (!Number.isSafeInteger(entry.startLine) || entry.startLine < 1 || entry.startLine >= entry.line))
        || (entry.side !== 'before' && entry.side !== 'submitted')
      ))) {
      return { draft: emptyDraft, error: true };
    }
    return { draft: item, error: false };
  } catch {
    return { draft: emptyDraft, error: true };
  }
}
