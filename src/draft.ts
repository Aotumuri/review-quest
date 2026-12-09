export interface LineComment {
  file: string;
  side: 'before' | 'submitted';
  line: number;
  text: string;
}

export interface Draft {
  summary: string;
  comments: LineComment[];
}

const emptyDraft: Draft = { summary: '', comments: [] };

export function commentKey({ file, side, line }: Omit<LineComment, 'text'>): string {
  return JSON.stringify([file, side, line]);
}

export function matchesComment(a: Omit<LineComment, 'text'>, b: Omit<LineComment, 'text'>): boolean {
  return a.file === b.file && a.side === b.side && a.line === b.line;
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
        || (entry.side !== 'before' && entry.side !== 'submitted')
      ))) {
      return { draft: emptyDraft, error: true };
    }
    return { draft: item, error: false };
  } catch {
    return { draft: emptyDraft, error: true };
  }
}
