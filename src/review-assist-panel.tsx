import { useEffect, useState } from 'react';
import type { Draft } from './draft.ts';
import { loadAnswer, type Exercise, type Finding, type Language, type SourceFiles } from './exercises.ts';
import {
  assessmentContext, assessmentRequest, assessmentSelectionRequest, coverageLabels, coverageSummary, criterionLabels, hintQuestions,
  hintRequest, missedMatch, parseAssessmentSelection, parseHint, parseMatch, reviewText, type Coverage, type Hint, type Match,
} from './review-assist.ts';
import { promptModel, type AiTask, type DeviceAI } from './use-on-device-ai.ts';

function TaskStatus({ ai, task }: { ai: DeviceAI; task: AiTask }) {
  const pending = ai.pending?.task === task ? ai.pending : undefined;
  const failure = ai.failure?.task === task ? ai.failure.message : undefined;
  return (
    <>
      <div className="coach-status" role="status">
        {pending?.preparing
          ? <>
              <span>{pending.progress === undefined ? '端末内AIを準備しています…' : 'モデルをダウンロードしています…'}</span>
              {pending.progress !== undefined && <progress value={pending.progress} max={1} aria-label="モデルのダウンロード" />}
            </>
          : pending && '端末内AIが考えています…'}
        {failure && <span className="save-error">{failure}</span>}
      </div>
      {pending && <button type="button" onClick={ai.stop}>中止</button>}
    </>
  );
}

const defaultQuestions = {
  pr: '変更前と提出版を比べ、更新していない呼び出し元でも同じ契約が成り立つか確認してみましょう。',
  spec: '要件を一つ選び、入力から結果までの経路を追ってみましょう。境界にある入力も一つ考えてみてください。',
  report: '報告にある操作と期待された挙動を分けて書き出し、同じ入力がコードのどこへ渡るか追ってみましょう。',
};

export function ReviewHint({ exercise, sources, ai }: { exercise: Exercise; sources: SourceFiles; ai: DeviceAI }) {
  const [hint, setHint] = useState<Hint>();
  const [generic, setGeneric] = useState(false);

  function showHint() {
    if (hint || generic) {
      setHint(undefined);
      setGeneric(false);
      return;
    }
    if (!ai.supported || ai.failure?.task === 'hint') {
      setGeneric(true);
      return;
    }
    void ai.start('hint', async (session, signal) => {
      const output = await promptModel(session, hintRequest(exercise, sources), signal);
      return parseHint(output, sources);
    }, setHint);
  }

  const visible = Boolean(hint || generic);
  return (
    <div className="review-hint">
      <div className="button-row">
        <button type="button" onClick={showHint} disabled={Boolean(ai.pending) || ai.availability === 'checking'}
          aria-expanded={visible} aria-controls="review-hint-content">
          {visible ? 'ヒントを閉じる' : ai.supported && ai.failure?.task !== 'hint' ? 'AIヒント' : 'ヒント'}
        </button>
        <TaskStatus ai={ai} task="hint" />
      </div>
      <div id="review-hint-content" className={visible ? 'coach-content' : undefined} role="status">
        {hint && <p><strong>{hint.file}</strong>を読むときの観点です。{hintQuestions[hint.lens]}</p>}
        {generic && <p>{defaultQuestions[exercise.format]}</p>}
      </div>
    </div>
  );
}

interface ReviewInput {
  exercise: Exercise;
  language: Language;
  draft: Draft;
}

export function ReviewAssessment({ exercise, language, draft, ai, submitted }: ReviewInput & { ai: DeviceAI; submitted?: SourceFiles }) {
  const [assessment, setAssessment] = useState<{ snapshot: Draft; findings: Finding[]; matches: Match[] }>();
  const [selfOpen, setSelfOpen] = useState(false);
  const review = reviewText(draft);
  const hasReview = Boolean(review.summary || review.comments.length);

  function evaluate() {
    if (!submitted) return;
    const snapshot = draft;
    void ai.start('assessment', async (session, signal) => {
      const findings = await loadAnswer(exercise.id);
      signal.throwIfAborted();
      const selector = await session.clone({ signal });
      let selected: Set<number>;
      try {
        const output = await promptModel(selector, assessmentSelectionRequest(findings, language, snapshot, submitted), signal);
        selected = parseAssessmentSelection(output, findings.length);
      } finally {
        selector.destroy();
      }
      const matches: Match[] = [];
      for (const [index, finding] of findings.entries()) {
        signal.throwIfAborted();
        const findingId = index + 1;
        if (!selected.has(findingId)) {
          matches.push(missedMatch(findingId));
          continue;
        }
        const comparison = await session.clone({ signal });
        try {
          const output = await promptModel(comparison, assessmentRequest(finding, language, snapshot, submitted), signal);
          matches.push(parseMatch(output, findingId, snapshot));
        } finally {
          comparison.destroy();
        }
      }
      return { snapshot, findings, matches };
    }, setAssessment);
  }

  return (
    <section className="review-assessment" aria-labelledby="assessment-heading">
      <h2 id="assessment-heading">レビュー評価</h2>
      {ai.availability === 'checking' && <p role="status" className="muted">端末内AIの利用可否を確認しています…</p>}
      {!hasReview && <p className="muted">行コメントか総評を書くと、模範レビューと照合できます。</p>}
      {ai.availability === 'unavailable' && (
        <p className="muted">
          この環境ではAI評価を使えません。対応するPC版Chromeでこのページを開くと、Gemini Nanoで評価できます。
          {' '}<a href="https://developer.chrome.com/docs/ai/get-started?hl=ja">対応環境を確認</a>
        </p>
      )}
      {ai.supported && (ai.availability === 'downloadable' || ai.availability === 'downloading') && (
        <p className="muted">AI評価の初回利用時に、ブラウザーがモデルをダウンロードします。</p>
      )}
      <div className="button-row">
        {ai.supported && (
          <button type="button" className="primary" onClick={evaluate} disabled={!hasReview || !submitted || Boolean(ai.pending)}>
            {assessment ? 'AIで再評価' : 'AIで評価'}
          </button>
        )}
        <button type="button" onClick={() => setSelfOpen(!selfOpen)} disabled={!hasReview && !selfOpen}
          aria-expanded={selfOpen} aria-controls="self-assessment">
          {selfOpen ? '自己採点を閉じる' : '自己採点'}
        </button>
        <TaskStatus ai={ai} task="assessment" />
      </div>
      <div aria-live="polite" aria-busy={ai.pending?.task === 'assessment'}>
        {assessment && (
          <div className="coach-content">
            <h3>模範指摘との一致度（AIの目安）</h3>
            <CoverageSummary marks={assessment.matches.map(({ coverage }) => coverage)} />
            <p className="muted">一致を1点、一部一致を0.5点として集計しています。</p>
            {assessment.snapshot !== draft && <p className="muted">この結果は評価時点の下書きに基づきます。</p>}
            <ul className="findings assessment-findings">
              {assessment.matches.map((match) => (
                <AssessmentFinding key={match.id} finding={assessment.findings[match.id - 1]} match={match} />
              ))}
            </ul>
          </div>
        )}
      </div>
      <div id="self-assessment">
        {selfOpen && <SelfAssessment exercise={exercise} language={language} draft={draft} />}
      </div>
    </section>
  );
}

function AssessmentFinding({ finding, match }: { finding: Finding; match: Match }) {
  const reference = { cause: finding.requirement, impact: finding.impact, fix: finding.fix };
  const criteria = Object.keys(reference) as (keyof typeof reference)[];
  return (
    <li>
      <h3>{finding.title} <small>・ {coverageLabels[match.coverage]}</small></h3>
      {match.evidence && <p className="assessment-evidence">レビュー内の根拠「{match.evidence}」</p>}
      {match.missing.length > 0 && (
        <p className="muted">AIが示した補足候補 · {match.missing.map((criterion) => criterionLabels[criterion]).join('、')}</p>
      )}
      <dl aria-label="模範指摘の観点">
        {criteria.map((criterion) => (
          <div className="assessment-criterion" key={criterion}>
            <dt>{criterionLabels[criterion]}</dt><dd>{reference[criterion]}</dd>
          </div>
        ))}
      </dl>
    </li>
  );
}

function CoverageSummary({ marks }: { marks: Coverage[] }) {
  const { percent, found, partial, missed } = coverageSummary(marks);
  return <p className="coverage-summary"><strong>{percent}%</strong>　{found}件一致 ・ {partial}件一部一致 ・ {missed}件記述なし</p>;
}

function SelfAssessment({ exercise, language, draft }: ReviewInput) {
  const [findings, setFindings] = useState<Finding[]>();
  const [error, setError] = useState(false);
  const [marks, setMarks] = useState<Record<string, Coverage>>({});
  const [copied, setCopied] = useState(false);
  const [showText, setShowText] = useState(false);

  useEffect(() => {
    let active = true;
    loadAnswer(exercise.id).then(
      (items) => { if (active) setFindings(items); },
      () => { if (active) setError(true); },
    );
    return () => { active = false; };
  }, [exercise.id]);

  if (!findings) return <p role="status">{error ? '模範指摘を読み込めませんでした。' : '模範指摘を読み込み中…'}</p>;
  const selected = findings.map(({ title }) => marks[title]).filter(Boolean);
  const evaluationText = [
    '以下の日本語コードレビューを模範指摘と照合してください。各項目の一致・一部一致・記述なしを示し、要件と原因、具体的な影響、修正方針のうち何を書き足すとよいかを説明してください。根拠はレビューテキストから引用してください。',
    JSON.stringify(assessmentContext(exercise, language, findings, draft), null, 2),
  ].join('\n\n');

  return (
    <div className="coach-content">
      <h3>模範指摘との照合</h3>
      <p className="muted">ご自身の記述と各指摘を比べて選びます。一致は1点、一部一致は0.5点です。</p>
      <ul className="findings assessment-findings">
        {findings.map((finding) => (
          <li key={finding.title}>
            <h3>{finding.title}</h3>
            <dl>
              <dt>要件と原因</dt><dd>{finding.requirement}</dd>
              <dt>具体的な影響</dt><dd>{finding.impact}</dd>
              <dt>修正方針</dt><dd>{finding.fix}</dd>
            </dl>
            <label className="self-mark">自分の指摘
              <select value={marks[finding.title] ?? ''} aria-label={finding.title + 'の自己採点'}
                onChange={(event) => {
                  const value = event.target.value as Coverage | '';
                  setMarks((current) => {
                    const next = { ...current };
                    if (value) next[finding.title] = value;
                    else delete next[finding.title];
                    return next;
                  });
                }}>
                <option value="">選択してください</option>
                {Object.entries(coverageLabels).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
              </select>
            </label>
          </li>
        ))}
      </ul>
      <div role="status">
        {selected.length === findings.length
          ? <CoverageSummary marks={selected} />
          : <p className="muted">{selected.length} / {findings.length} 件を確認済み</p>}
      </div>
      <details className="assessment-copy">
        <summary>別の環境で評価する</summary>
        <p className="muted">課題、模範指摘、ご自身のレビューをまとめて、Codexなどに貼り付けて評価できます。</p>
        <button type="button" onClick={async () => {
          try {
            await navigator.clipboard.writeText(evaluationText);
            setCopied(true);
          } catch {
            setShowText(true);
          }
        }}>評価用テキストをコピー</button>
        {copied && <p role="status">コピーしました。</p>}
        {showText && <textarea rows={5} readOnly value={evaluationText} aria-label="評価用テキスト" />}
      </details>
    </div>
  );
}
