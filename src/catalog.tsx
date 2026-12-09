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
      <h1>問題一覧</h1>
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
              return (
                <li key={item.id}>
                  <a className="exercise-row" href={exerciseHref(item.id, variant)}>
                    <div className="row-topic">
                      <h2>{item.title}</h2>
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
