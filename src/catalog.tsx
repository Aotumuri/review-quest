import { useState } from 'react';
import { difficulties, exerciseHref, exercises, formats, languages } from './exercises.ts';

export function Catalog() {
  const [difficulty, setDifficulty] = useState('');
  const [language, setLanguage] = useState('');
  const [format, setFormat] = useState('');
  const options = [
    { label: '難易度', value: difficulty, update: setDifficulty, values: difficulties },
    { label: '言語', value: language, update: setLanguage, values: languages },
    { label: '出題形式', value: format, update: setFormat, values: formats },
  ];
  const result = exercises.filter((item) => (
    (!difficulty || item.difficulty === difficulty)
    && (!format || item.format === format)
    && (!language || item.languages.some((variant) => variant === language))
  ));

  return (
    <>
      <div className="catalog-intro">
        <h1>コードレビューを練習する</h1>
        <p>要件や変更差分、利用者からの報告をもとにコードを読み、指摘を書いて答え合わせできます。</p>
      </div>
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
      <ul className="exercise-list" aria-label="問題">
        {result.map((item) => {
          const variant = item.languages.find((entry) => entry === language) ?? item.languages[0];
          return (
            <li key={item.id}>
              <a className="exercise-card" href={exerciseHref(item.id, variant)}>
                <span className="card-meta">
                  <span className={'difficulty ' + item.difficulty}>{difficulties[item.difficulty]}</span>
                  <span>{formats[item.format]}</span>
                </span>
                <h2>{item.title}</h2>
                <p>{item.summary}</p>
                <span className="card-languages">{item.languages.map((entry) => languages[entry]).join(' / ')}</span>
              </a>
            </li>
          );
        })}
      </ul>
      {result.length === 0 && <p>条件に合う問題がありません。</p>}
    </>
  );
}
