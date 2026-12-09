import { useEffect, useRef, useState } from 'react';
import { commentKey, type Draft, type LineComment } from './draft.ts';

export function anchorLabel({ file, side, line }: Omit<LineComment, 'text'>) {
  return file + ' ・ ' + (side === 'before' ? '変更前' : '変更後') + ' ' + line + ' 行';
}

export function CommentEditor({ target, save, close }: {
  target: LineComment;
  save: (comment: LineComment) => void;
  close: () => void;
}) {
  const [text, setText] = useState(target.text);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const element = dialog.current!;
    if (!element.open) element.showModal();
    return () => element.close();
  }, []);
  return (
    <dialog ref={dialog} onCancel={(event) => { event.preventDefault(); close(); }} aria-labelledby="comment-heading">
      <form className="comment-form" onSubmit={(event) => { event.preventDefault(); save({ ...target, text }); }}>
        <h2 id="comment-heading">行コメント</h2>
        <p className="anchor-label">{anchorLabel(target)}</p>
        <label htmlFor="line-comment">指摘</label>
        <textarea id="line-comment" rows={5} value={text} onChange={(event) => setText(event.target.value)} />
        <div className="button-row">
          <button type="submit" className="primary" disabled={!text.trim()}>保存</button>
          <button type="button" onClick={close}>キャンセル</button>
          {target.text && <button type="button" onClick={() => save({ ...target, text: '' })}>削除</button>}
        </div>
      </form>
    </dialog>
  );
}

export function ReviewDraft({ draft, error, onSummary, onEdit, onDelete }: {
  draft: Draft;
  error: boolean;
  onSummary: (summary: string) => void;
  onEdit: (comment: LineComment) => void;
  onDelete: (comment: LineComment) => void;
}) {
  const comments = [...draft.comments].sort((a, b) => a.file.localeCompare(b.file) || a.line - b.line || a.side.localeCompare(b.side));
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
              <span className="anchor-label">{anchorLabel(comment)}</span>
              <p>{comment.text}</p>
              <div className="button-row">
                <button type="button" onClick={() => onEdit(comment)}>編集</button>
                <button type="button" onClick={() => onDelete(comment)}>削除</button>
              </div>
            </li>
          ))}
        </ul>
      )}
      <label htmlFor="review-summary">総評</label>
      <textarea id="review-summary" rows={5} value={draft.summary} onChange={(event) => onSummary(event.target.value)} />
    </section>
  );
}
