import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { CodeTheme } from './code-theme.ts';
import { useCodeTokens } from './use-code-tokens.ts';
import { diffRows, fullRows } from './code-lines.ts';
import { commentKey, coversLine, lineRange, startLine, type CommentRange, type LineComment } from './draft.ts';
import type { SourceFiles } from './exercises.ts';

interface Props {
  files: SourceFiles;
  before?: SourceFiles;
  comments?: LineComment[];
  /** Picks lines for a new comment; `extend` is true when the current selection is being resized. */
  onSelect?: (range: CommentRange, extend: boolean) => void;
  onOpen?: (comment: LineComment) => void;
  /** The lines the inline comment editor is attached to. */
  editing?: CommentRange;
  editor?: ReactNode;
  label: string;
  theme: CodeTheme;
}

export function CodePanel({ files, before, comments = [], onSelect, onOpen, editing, editor, label, theme }: Props) {
  const [mode, setMode] = useState<'diff' | 'full'>(before ? 'diff' : 'full');
  const names = useMemo(() => {
    const paths = [...new Set([...(before?.keys() ?? []), ...files.keys()])];
    return paths.sort((a, b) => Number(before?.get(a) === files.get(a)) - Number(before?.get(b) === files.get(b))
      || a.localeCompare(b));
  }, [before, files]);
  const [selected, setSelected] = useState('');
  const path = selected || names[0] || '';
  const previous = before?.get(path);
  const current = files.get(path);
  const tokens = useCodeTokens(path, theme, previous, current);
  const changed = !!before && current !== previous;
  const showDiff = mode === 'diff' && changed;
  const rows = useMemo(() => (
    showDiff ? diffRows(previous ?? '', current ?? '') : fullRows(current ?? '')
  ), [showDiff, previous, current]);

  // The line the user first picked; Shift+click and dragging extend the selection from here.
  const selectionAnchor = useRef<CommentRange>(undefined);
  const dragging = useRef(false);
  const pointerHandled = useRef(false);
  const [isDragging, setIsDragging] = useState(false);
  useEffect(() => {
    if (!isDragging) return;
    const stop = () => {
      dragging.current = false;
      setIsDragging(false);
    };
    window.addEventListener('pointerup', stop);
    window.addEventListener('pointercancel', stop);
    return () => {
      window.removeEventListener('pointerup', stop);
      window.removeEventListener('pointercancel', stop);
    };
  }, [isDragging]);

  function anchorLine(file: string, side: LineComment['side']) {
    if (!editing || editing.file !== file || editing.side !== side) return undefined;
    const anchor = selectionAnchor.current;
    return anchor && anchor.file === file && anchor.side === side && (anchor.line === startLine(editing) || anchor.line === editing.line)
      ? anchor.line : startLine(editing);
  }

  function extendTo(target: CommentRange) {
    const from = anchorLine(target.file, target.side);
    if (from === undefined) return false;
    onSelect?.(lineRange(target.file, target.side, from, target.line), true);
    return true;
  }

  function startAt(target: CommentRange) {
    selectionAnchor.current = target;
    onSelect?.(target, false);
  }

  return (
    <section className="code-panel" aria-label={label}>
      <div className="file-sidebar">
        <h3>ファイル</h3>
        <ul>
          {names.map((name) => (
            <li key={name}>
              <button type="button" aria-current={name === path ? 'true' : undefined} onClick={() => setSelected(name)}>
                <span>{name}</span>
                {before && before.get(name) !== files.get(name)
                  && <span className="file-change">{before.has(name) ? (files.has(name) ? '変更' : '削除') : '追加'}</span>}
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div className="code-body">
        <div className="code-toolbar">
          <strong>{path || 'ファイルがありません'}</strong>
          {before && (
            <div className="segmented" aria-label="コード表示">
              <button type="button" aria-pressed={mode === 'diff'} onClick={() => setMode('diff')}>差分</button>
              <button type="button" aria-pressed={mode === 'full'} onClick={() => setMode('full')}>変更後の全文</button>
            </div>
          )}
        </div>
        {mode === 'diff' && !changed && <p className="panel-note">変更のない関連ファイルです。</p>}
        {current === undefined && !showDiff && <p className="panel-note">変更後のコードには含まれないファイルです。</p>}
        <div className="code-scroll" data-theme={theme} tabIndex={0} role="region" aria-label={path ? path + ' のコード' : 'コード'}>
          <table className={'code-table' + (isDragging ? ' selecting' : '')}>
            <tbody>
              {rows.flatMap((row, index) => {
                if (typeof row === 'number') {
                  return [<tr key={'gap-' + index} className="gap"><td colSpan={5}>… {row} 行の変更なし</td></tr>];
                }
                const side = row.kind === 'deletion' ? 'before' : 'submitted';
                const line = (side === 'before' ? row.oldLine : row.newLine)!;
                const lineTokens = tokens?.[side][line - 1];
                const anchor = { file: path, side, line } as const;
                const existing = comments.find((comment) => comment.file === path && comment.side === side && comment.line === line);
                const commented = comments.some((comment) => coversLine(comment, path, side, line));
                const isSelected = !!editing && coversLine(editing, path, side, line);
                const isEditorLine = !!editing && editing.file === path && editing.side === side && editing.line === line;
                const lineRow = (
                  <tr key={commentKey(anchor)} className={row.kind + (isSelected ? ' selected' : '')}
                    onPointerEnter={() => { if (dragging.current) extendTo(anchor); }}>
                    <td className={'comment-cell' + (commented ? ' commented' : '')}>
                      {onSelect && (
                        <button type="button" className={existing ? 'has-comment' : ''}
                          onPointerDown={(event) => {
                            pointerHandled.current = false;
                            if (event.button !== 0 || event.pointerType !== 'mouse') return;
                            if (event.shiftKey) {
                              if (!extendTo(anchor)) return;
                            } else if (existing) {
                              return; // the click opens the saved comment
                            } else {
                              startAt(anchor);
                              dragging.current = true;
                              setIsDragging(true);
                            }
                            // Keep the browser from selecting code text while lines are picked.
                            event.preventDefault();
                            pointerHandled.current = true;
                          }}
                          onClick={(event) => {
                            const handled = pointerHandled.current && event.detail > 0;
                            pointerHandled.current = false;
                            if (handled) return;
                            if (event.shiftKey && extendTo(anchor)) return;
                            if (existing) onOpen?.(existing);
                            else startAt(anchor);
                          }}
                          aria-label={(side === 'before' ? '変更前' : '変更後') + ' ' + line + ' 行のコメント'
                            + (existing ? 'を編集' : 'を追加（Shift で範囲を選択）')}>
                          {existing ? '●' : '+'}
                        </button>
                      )}
                    </td>
                    {showDiff && <td className="line-number">{row.oldLine ?? ''}</td>}
                    <td className="line-number">{row.newLine ?? ''}</td>
                    {showDiff && <td className="diff-mark">{row.kind === 'addition' ? '+' : row.kind === 'deletion' ? '−' : ' '}</td>}
                    <td className="source-line">
                      <code>{lineTokens?.length
                        ? lineTokens.map((token) => <span key={token.offset} style={{ color: token.color }}>{token.content}</span>)
                        : row.text || ' '}</code>
                    </td>
                  </tr>
                );
                return isEditorLine && editor && !isDragging
                  // A stable key lets the editor keep its focus and text when it moves to another line.
                  ? [lineRow, <tr key="comment-editor" className="editor-row"><td colSpan={5}><div className="inline-editor">{editor}</div></td></tr>]
                  : [lineRow];
              })}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
