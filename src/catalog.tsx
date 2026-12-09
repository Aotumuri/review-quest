import { useRef, useState } from 'react';
import { downloadBackup, parseBackup, restoreBackup } from './backup.ts';
import { difficulties, exerciseHref, exercises, formats, languages } from './exercises.ts';
import {
  loadProgress, markTotals, nextExercise, progressLabels, storedResumeLanguage, storedStatus, type Progress, type ProgressStatus,
} from './progress.ts';

const welcomeKey = 'review-quest:v1:welcome-dismissed';

export function Catalog() {
  const [difficulty, setDifficulty] = useState('');
  const [language, setLanguage] = useState('');
  const [format, setFormat] = useState('');
  const [status, setStatus] = useState('');
  const [statuses] = useState(() => new Map(exercises.map((item) => [item.id, storedStatus(item)])));
  const [progress] = useState(loadProgress);
  const [welcome, setWelcome] = useState(() => {
    try {
      return localStorage.getItem(welcomeKey) === null;
    } catch {
      return true;
    }
  });
  const next = nextExercise(exercises, statuses);
  function dismissWelcome() {
    setWelcome(false);
    try {
      localStorage.setItem(welcomeKey, '1');
    } catch {
      return;
    }
  }
  const options = [
    { label: '難易度', value: difficulty, update: setDifficulty, values: difficulties },
    { label: '言語', value: language, update: setLanguage, values: languages },
    { label: '出題形式', value: format, update: setFormat, values: formats },
    { label: '進み具合', value: status, update: setStatus, values: progressLabels },
  ];
  const result = exercises.filter((item) => (
    (!difficulty || item.difficulty === difficulty)
    && (!format || item.format === format)
    && (!language || item.languages.some((variant) => variant === language))
    && (!status || statuses.get(item.id) === status)
  ));

  return (
    <>
      <h1>問題一覧</h1>
      {welcome && <Welcome first={next} onDismiss={dismissWelcome} />}
      <ProgressSummary statuses={statuses} progress={progress} next={next} showNext={!welcome} />
      <div className="filter-bar">
        {options.map((option) => (
          <label key={option.label}>{option.label}
            <select value={option.value} onChange={(event) => option.update(event.target.value)}>
              <option value="">すべて</option>
              {Object.entries(option.values).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>
        ))}
        <span className="result-count" role="status">{result.length} 件</span>
      </div>
      {result.length > 0 && (
        <div className="catalog-list">
          <div className="catalog-columns" aria-hidden="true">
            <span>問題</span><span>言語</span><span>出題形式</span><span>難易度</span>
          </div>
          <ul className="exercise-list" aria-label="問題">
            {result.map((item) => {
              const variant = item.languages.find((entry) => entry === language) ?? storedResumeLanguage(item);
              const state = statuses.get(item.id) ?? 'new';
              return (
                <li key={item.id}>
                  <a className="exercise-row" href={exerciseHref(item.id, variant)}>
                    <div className="row-topic">
                      <div className="row-title">
                        <h2>{item.title}</h2>
                        <StatusBadge status={state} />
                        <FoundCount entry={progress[item.id]} />
                      </div>
                      <p>{item.summary}</p>
                    </div>
                    <span className="row-language">{item.languages.map((entry) => languages[entry]).join(' / ')}</span>
                    <span className="row-format">{formats[item.format]}</span>
                    <span className="row-difficulty">{difficulties[item.difficulty]}</span>
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      )}
      {result.length === 0 && <p className="empty-results">条件に合う問題がありません。</p>}
      <BackupPanel />
    </>
  );
}

export function StatusBadge({ status }: { status: ProgressStatus }) {
  return <span className={'status-badge status-' + status}>{progressLabels[status]}</span>;
}

function Welcome({ first, onDismiss }: { first?: (typeof exercises)[number]; onDismiss: () => void }) {
  return (
    <section className="welcome" aria-labelledby="welcome-heading">
      <h2 id="welcome-heading">Review Quest へようこそ</h2>
      <p>実務に近いTypeScript・Pythonのコードを読んで、コードレビューを練習するサイトです。登録は不要で、書いたレビューと進み具合はこのブラウザーに保存されます。</p>
      <ol className="welcome-steps">
        <li><strong>コードを読んで指摘する</strong><span>課題文を読み、気になる行にカーソルを合わせ、左端に出る青い「＋」を押して行コメントを書きます。</span></li>
        <li><strong>総評をまとめる</strong><span>変更全体についての意見や、いちばん大事な指摘を総評に書きます。</span></li>
        <li><strong>答え合わせをする</strong><span>模範レビュー・修正版・検証テストと見比べて、見落としを確認します。</span></li>
      </ol>
      <div className="button-row">
        {first && <a className="button primary" href={exerciseHref(first.id, storedResumeLanguage(first))}>「{first.title}」から始める</a>}
        <a className="button" href="#/guide">コメントの書き方を読む</a>
        <button type="button" onClick={onDismiss}>閉じて一覧を見る</button>
      </div>
    </section>
  );
}

function FoundCount({ entry }: { entry?: Progress[string] }) {
  if (!entry?.marks || !entry.findings) return null;
  const marks = Object.values(entry.marks);
  const found = marks.filter((mark) => mark === 'found').length;
  const partial = marks.filter((mark) => mark === 'partial').length;
  return (
    <span className="found-count">見つけた指摘 {found} / {entry.findings}{partial > 0 && <>（一部 {partial}）</>}</span>
  );
}

function ProgressSummary({ statuses, progress, next, showNext }: {
  statuses: Map<string, ProgressStatus>;
  progress: Progress;
  next?: (typeof exercises)[number];
  showNext: boolean;
}) {
  const reviewed = exercises.filter((item) => statuses.get(item.id) === 'reviewed').length;
  const totals = markTotals(Object.fromEntries(exercises.flatMap((item) => progress[item.id] ? [[item.id, progress[item.id]]] : [])));
  const drafting = exercises.filter((item) => statuses.get(item.id) === 'drafting').length;
  const groups = Object.entries(difficulties).map(([key, label]) => {
    const items = exercises.filter((item) => item.difficulty === key);
    return { label, total: items.length, done: items.filter((item) => statuses.get(item.id) === 'reviewed').length };
  });
  const formatGroups = Object.entries(formats).map(([key, label]) => {
    const items = exercises.filter((item) => item.format === key);
    return { label, total: items.length, done: items.filter((item) => statuses.get(item.id) === 'reviewed').length };
  });
  return (
    <section className="progress-summary" aria-labelledby="progress-heading">
      <div className="progress-total">
        <h2 id="progress-heading">進み具合</h2>
        <p><strong>{reviewed}</strong> / {exercises.length} 問 答え合わせ済み
          {drafting > 0 && <span className="muted">（下書き中 {drafting} 問）</span>}</p>
        <progress max={exercises.length} value={reviewed} aria-label="答え合わせ済みの割合" />
        {totals.findings > 0 && (
          <p className="found-total">模範指摘 {totals.findings} 件のうち <strong>{totals.found}</strong> 件を見つけました
            {totals.partial > 0 && <span className="muted">（一部だけ {totals.partial} 件）</span>}</p>
        )}
        {showNext && next && (
          <p className="next-exercise">{statuses.get(next.id) === 'drafting' ? '続きから' : '次のおすすめ'}：
            <a href={exerciseHref(next.id, storedResumeLanguage(next))}>{next.title}</a></p>
        )}
        {showNext && !next && <p className="next-exercise">すべての問題を答え合わせしました。</p>}
      </div>
      <dl className="progress-groups">
        {[...groups, ...formatGroups].map((group) => (
          <div key={group.label}>
            <dt>{group.label}</dt>
            <dd>{group.done} / {group.total}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function BackupPanel() {
  const input = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<{ name: string; data: Record<string, string> }>();
  const [message, setMessage] = useState<{ text: string; error?: boolean }>();

  async function readFile(file: File) {
    try {
      setPending({ name: file.name, data: parseBackup(await file.text()) });
      setMessage(undefined);
    } catch {
      setPending(undefined);
      setMessage({ text: 'Review Quest の記録ファイルとして読み込めませんでした。', error: true });
    }
  }

  function restore() {
    if (!pending) return;
    try {
      restoreBackup(pending.data);
      window.location.reload();
    } catch {
      setMessage({ text: 'このブラウザーに保存できませんでした。記録は読み込む前の状態のままです。', error: true });
    }
    setPending(undefined);
  }

  return (
    <details className="backup">
      <summary>記録のバックアップ</summary>
      <p className="muted">レビューの下書き、進み具合、設定はこのブラウザーだけに保存されています。別のブラウザーやPCに移すときや、閲覧データを消す前に、ファイルに書き出しておけます。</p>
      <div className="button-row">
        <button type="button" onClick={() => {
          try {
            downloadBackup();
            setMessage({ text: '記録をファイルに書き出しました。' });
          } catch {
            setMessage({ text: '記録を書き出せませんでした。', error: true });
          }
        }}>ファイルに書き出す</button>
        <button type="button" onClick={() => input.current?.click()}>ファイルから読み込む</button>
        <input ref={input} type="file" accept="application/json,.json" hidden onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = '';
          if (file) void readFile(file);
        }} />
      </div>
      {pending && (
        <div className="answer-confirm backup-confirm" role="group" aria-labelledby="backup-confirm-text">
          <p id="backup-confirm-text">「{pending.name}」の内容で、このブラウザーの記録をすべて置き換えます。今の下書きと進み具合は消えます。よろしいですか？</p>
          <div className="button-row">
            <button type="button" onClick={() => setPending(undefined)}>やめる</button>
            <button type="button" className="primary" onClick={restore}>置き換える</button>
          </div>
        </div>
      )}
      {message && <p role="status" className={message.error ? 'save-error' : 'muted'}>{message.text}</p>}
    </details>
  );
}
