import { useState } from 'react';
import { difficulties, exerciseHref, exercises, formats, languages } from './exercises.ts';
import { progressLabels, storedStatus, type ProgressStatus } from './progress.ts';

export function Catalog() {
  const [difficulty, setDifficulty] = useState('');
  const [language, setLanguage] = useState('');
  const [format, setFormat] = useState('');
  const [status, setStatus] = useState('');
  const [statuses] = useState(() => new Map(exercises.map((item) => [item.id, storedStatus(item)])));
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
      <ProgressSummary statuses={statuses} />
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
              const variant = item.languages.find((entry) => entry === language) ?? item.languages[0];
              const state = statuses.get(item.id) ?? 'new';
              return (
                <li key={item.id}>
                  <a className="exercise-row" href={exerciseHref(item.id, variant)}>
                    <div className="row-topic">
                      <div className="row-title">
                        <h2>{item.title}</h2>
                        <StatusBadge status={state} />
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
    </>
  );
}

export function StatusBadge({ status }: { status: ProgressStatus }) {
  return <span className={'status-badge status-' + status}>{progressLabels[status]}</span>;
}

function ProgressSummary({ statuses }: { statuses: Map<string, ProgressStatus> }) {
  const reviewed = exercises.filter((item) => statuses.get(item.id) === 'reviewed').length;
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
