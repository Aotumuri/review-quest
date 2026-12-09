import { useEffect, useRef, type ReactNode } from 'react';
import { commentKey, matchesComment, startLine, type CommentRange, type Draft, type LineComment } from './draft.ts';

export function anchorLabel(range: CommentRange) {
  const lines = range.startLine ? range.startLine + '〜' + range.line : String(range.line);
  return range.file + ' ・ ' + (range.side === 'before' ? '変更前' : '変更後') + ' ' + lines + ' 行';
}

export interface CommentEditorState {
  original?: LineComment;
  value: LineComment;
  place: 'code' | 'list';
}

export function CommentEditor({ target, onText, save, close, remove }: {
  target: LineComment;
  onText: (text: string) => void;
  save: () => void;
  close: () => void;
  remove?: () => void;
}) {
  const textarea = useRef<HTMLTextAreaElement>(null);
  useEffect(() => { textarea.current?.focus({ preventScroll: true }); }, []);
  return (
    <form className="comment-form" aria-label="行コメント" onSubmit={(event) => { event.preventDefault(); save(); }}
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          event.preventDefault();
          close();
        } else if (event.key === 'Enter' && (event.metaKey || event.ctrlKey) && target.text.trim()) {
          event.preventDefault();
          save();
        }
      }}>
      <label htmlFor="line-comment" className="anchor-label">{anchorLabel(target)} へのコメント</label>
      <textarea id="line-comment" ref={textarea} rows={4} value={target.text} onChange={(event) => onText(event.target.value)}
        placeholder="気になる点、起きうる問題、直し方を書く" />
      <div className="button-row">
        <button type="submit" className="primary" disabled={!target.text.trim()}>保存</button>
        <button type="button" onClick={close}>キャンセル</button>
        {remove && <button type="button" onClick={remove}>削除</button>}
        <span className="muted shortcut-hint">Ctrl/⌘ + Enter で保存、Esc で閉じる ・ <a href="#/guide" target="_blank" rel="noopener">書き方のコツ</a></span>
      </div>
    </form>
  );
}

export function ReviewDraft({ draft, error, onSummary, onEdit, onDelete, editing, editor }: {
  draft: Draft;
  error: boolean;
  editing?: LineComment;
  editor?: ReactNode;
  onSummary: (summary: string) => void;
  onEdit: (comment: LineComment) => void;
  onDelete: (comment: LineComment) => void;
}) {
  const comments = [...draft.comments].sort((a, b) => a.file.localeCompare(b.file) || startLine(a) - startLine(b) || a.line - b.line || a.side.localeCompare(b.side));
  return (
    <section className="review-draft" aria-labelledby="draft-heading">
      <div className="section-heading">
        <h2 id="draft-heading">自分のレビュー</h2>
        <span className={error ? 'save-error' : 'muted'} role="status">
          {error ? 'ブラウザーに保存できません。このタブでは編集できます。' : 'このブラウザーに自動保存'}
        </span>
      </div>
      {comments.length > 0 && (
        <ul className="saved-comments">
          {comments.map((comment) => (
            <li key={commentKey(comment)}>
              {editing && matchesComment(editing, comment) ? editor : (
                <>
                  <span className="anchor-label">{anchorLabel(comment)}</span>
                  <p>{comment.text}</p>
                  <div className="button-row">
                    <button type="button" onClick={() => onEdit(comment)}>編集</button>
                    <button type="button" onClick={() => onDelete(comment)}>削除</button>
                  </div>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
      <label htmlFor="review-summary">総評</label>
      <textarea id="review-summary" rows={5} value={draft.summary} onChange={(event) => onSummary(event.target.value)} />
    </section>
  );
}
