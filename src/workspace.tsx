import { useEffect, useRef, useState } from 'react';
import { codeThemes, type CodeTheme } from './code-theme.ts';
import { locateFinding } from './finding-location.ts';
import { CodePanel } from './code-panel.tsx';
import { nearbyComments } from './answer-comparison.ts';
import { commentKey, matchesComment, readDraft, updateComment, type Draft, type LineComment } from './draft.ts';
import {
  difficulties, exerciseHref, exercises, formats, languages, loadAnswer, loadChecks, loadSources,
  type Exercise, type Finding, type Language, type SourceFiles,
} from './exercises.ts';
import { draftKey, loadProgress, nextExercise, saveMarks, saveReviewed, storedResumeLanguage, storedStatus } from './progress.ts';
import { anchorLabel, CommentEditor, ReviewDraft, type CommentEditorState } from './review-draft.tsx';
import type { Coverage } from './review-assist.ts';
import { ReviewAssessment, ReviewHint } from './review-assist-panel.tsx';
import { useOnDeviceAI } from './use-on-device-ai.ts';

interface SourceState {
  before?: SourceFiles;
  submitted: SourceFiles;
}

export function Workspace({ exercise, language, theme, onTheme }: {
  exercise: Exercise;
  language: Language;
  theme: CodeTheme;
  onTheme: (theme: CodeTheme) => void;
}) {
  const storageKey = draftKey(exercise.id, language);
  const [saved, setSaved] = useState(() => readDraft(() => localStorage.getItem(storageKey)));
  const [editor, setEditor] = useState<CommentEditorState>();
  const [sources, setSources] = useState<SourceState>();
  const [sourceError, setSourceError] = useState(false);
  const [answerOpen, setAnswerOpen] = useState(false);
  const [reviewed, setReviewed] = useState(() => Boolean(loadProgress()[exercise.id]));
  const [confirming, setConfirming] = useState(false);
  const confirmReturn = useRef<HTMLButtonElement>(null);
  useEffect(() => { if (confirming) confirmReturn.current?.focus(); }, [confirming]);
  const hasReview = saved.draft.comments.length > 0 || saved.draft.summary.trim() !== '';
  const ai = useOnDeviceAI();

  useEffect(() => {
    let current = true;
    const before = exercise.format === 'pr' ? loadSources(exercise.id, language, 'before') : undefined;
    Promise.all([before, loadSources(exercise.id, language, 'submitted')]).then(
      ([original, submitted]) => { if (current) setSources({ before: original, submitted }); },
      () => { if (current) setSourceError(true); },
    );
    return () => { current = false; };
  }, [exercise, language]);

  function openComment(comment: LineComment, place: CommentEditorState['place']) {
    setEditor({ original: comment, value: comment, place });
  }

  function saveEditor() {
    if (!editor?.value.text.trim()) return;
    const { text } = editor.value;
    const withoutOriginal = editor.original ? updateComment(saved.draft, { ...editor.original, text: '' }) : saved.draft;
    // A comment saved on exactly the same lines as another one is added to it instead of replacing it.
    const other = withoutOriginal.comments.find((comment) => matchesComment(comment, editor.value));
    save(updateComment(withoutOriginal, { ...editor.value, text: other ? other.text + '\n\n' + text : text }));
    setEditor(undefined);
  }

  function deleteEditing() {
    // Only the comment that was opened is removed, even if its range was changed to match another comment.
    if (editor?.original) save(updateComment(saved.draft, { ...editor.original, text: '' }));
    setEditor(undefined);
  }

  const editorView = editor && (
    <CommentEditor target={editor.value} close={() => setEditor(undefined)} save={() => saveEditor()}
      onText={(text) => setEditor({ ...editor, value: { ...editor.value, text } })}
      remove={editor.original ? deleteEditing : undefined} />
  );

  function save(draft: Draft) {
    try {
      localStorage.setItem(storageKey, JSON.stringify(draft));
      setSaved({ draft, error: false });
    } catch {
      setSaved({ draft, error: true });
    }
  }

  return (
    <>
      <div className="exercise-header">
        <h1>{exercise.title}</h1>
        <div className="exercise-meta">
          <p>{formats[exercise.format]}<span className="meta-divider">・</span>{difficulties[exercise.difficulty]}</p>
          <div className="language-picker" aria-label="言語">
            {exercise.languages.length === 1
              ? <span className="single-language">{languages[language]}</span>
              : exercise.languages.map((variant) => (
                <a key={variant} aria-current={variant === language ? 'true' : undefined} href={exerciseHref(exercise.id, variant)}>
                  {languages[variant]}
                </a>
              ))}
          </div>
        </div>
      </div>
      <ReviewSteps steps={[
        { label: '気になる行にコメント', detail: '行にカーソルを合わせると左端に出る青い「＋」を押して指摘を書く（ドラッグや Shift+クリックで複数行）', done: saved.draft.comments.length > 0 },
        { label: '総評を書く', detail: '全体の意見をまとめる', done: saved.draft.summary.trim() !== '' },
        { label: '答え合わせ', detail: 'ページ下部で模範レビューと比べる', done: reviewed },
      ]} />
      <section className="brief" aria-label="課題文">
        {exercise.sections.map((section) => (
          <div key={section.title}>
            <h2>{section.title}</h2>
            {section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          </div>
        ))}
      </section>
      {sources && <ReviewHint exercise={exercise} sources={sources.submitted} ai={ai} />}
      <div className="code-heading">
        <h2>レビュー対象のコード</h2>
        <label className="theme-picker">コードの配色
          <select value={theme} onChange={(event) => onTheme(event.target.value as CodeTheme)}>
            {Object.entries(codeThemes).map(([id, name]) => <option key={id} value={id}>{name}</option>)}
          </select>
        </label>
      </div>
      {sources
        ? <CodePanel files={sources.submitted} before={sources.before} comments={saved.draft.comments} theme={theme}
            label="レビュー対象のコード" editing={editor?.place === 'code' ? editor.value : undefined} editor={editorView}
            onOpen={(comment) => openComment(comment, 'code')}
            onSelect={(range, extend) => setEditor((previous) => {
              // Resizing keeps the comment being edited; picking new lines keeps only text typed for a new comment.
              const keep = previous?.place === 'code' && (extend || !previous.original) ? previous : undefined;
              return { original: extend ? keep?.original : undefined, value: { ...range, text: keep?.value.text ?? '' }, place: 'code' };
            })} />
        : <p role="status">{sourceError ? 'コードを読み込めませんでした。ページを再読み込みしてください。' : 'コードを読み込み中…'}</p>}
      <ReviewDraft draft={saved.draft} error={saved.error} onSummary={(summary) => save({ ...saved.draft, summary })}
        editing={editor?.place === 'list' ? editor.original : undefined} editor={editorView}
        onEdit={(comment) => openComment(comment, 'list')}
        onDelete={(comment) => save(updateComment(saved.draft, { ...comment, text: '' }))} />
      <ReviewAssessment exercise={exercise} language={language} draft={saved.draft} ai={ai} submitted={sources?.submitted} />
      <div className="answer-toggle">
        {confirming
          ? <div className="answer-confirm" role="group" aria-labelledby="answer-confirm-text">
              <p id="answer-confirm-text">まだ行コメントも総評も書いていません。先に答えを見ると、自分で見つける練習になりにくくなります。答えを見ますか？</p>
              <div className="button-row">
                <button type="button" ref={confirmReturn} onClick={() => setConfirming(false)}>レビューに戻る</button>
                <button type="button" onClick={() => { setConfirming(false); setAnswerOpen(true); }}>答えを見る</button>
              </div>
            </div>
          : <button type="button" className="primary" aria-expanded={answerOpen} aria-controls="answer"
              onClick={() => {
                if (!answerOpen && !hasReview && !reviewed) setConfirming(true);
                else setAnswerOpen(!answerOpen);
              }}>{answerOpen ? '答え合わせを閉じる' : '答え合わせ'}</button>}
      </div>
      <div id="answer">
        {answerOpen && sources && <Answer exercise={exercise} language={language} submitted={sources.submitted} theme={theme}
          draft={saved.draft}
          onLoaded={() => {
            saveReviewed(exercise.id);
            setReviewed(true);
          }} />}
      </div>
    </>
  );
}

function ReviewSteps({ steps }: { steps: { label: string; detail: string; done: boolean }[] }) {
  const current = steps.findIndex((step) => !step.done);
  return (
    <ol className="review-steps" aria-label="レビューの進め方">
      {steps.map((step, index) => (
        <li key={step.label} className={step.done ? 'done' : index === current ? 'current' : undefined}
          aria-current={index === current ? 'step' : undefined}>
          <span className="step-marker" aria-hidden="true">{step.done ? '✓' : index + 1}</span>
          <span><strong>{step.label}</strong><small>{step.detail}</small></span>
          {step.done && <span className="visually-hidden">（完了）</span>}
        </li>
      ))}
    </ol>
  );
}

function findingLocation(location: string, submitted: SourceFiles) {
  const { file, line } = locateFinding(location, submitted);
  return line === undefined ? file : file + ' ・ ' + line + ' 行';
}

function Answer({ exercise, language, submitted, theme, draft, onLoaded }: {
  exercise: Exercise;
  language: Language;
  submitted: SourceFiles;
  theme: CodeTheme;
  draft: Draft;
  onLoaded: () => void;
}) {
  const [marks, setMarks] = useState<Record<string, Coverage>>({});
  const [answer, setAnswer] = useState<{ findings: Finding[]; fixed: SourceFiles; checks: SourceFiles }>();
  const [error, setError] = useState(false);
  useEffect(() => {
    let current = true;
    Promise.all([loadAnswer(exercise.id), loadSources(exercise.id, language, 'fixed'), loadChecks(exercise.id, language)]).then(
      ([findings, fixed, checks]) => {
        if (!current) return;
        setAnswer({ findings, fixed, checks });
        onLoaded();
        // Marks saved for findings that no longer exist are dropped.
        const stored = loadProgress()[exercise.id]?.marks ?? {};
        setMarks(Object.fromEntries(findings.flatMap(({ title }) => stored[title] ? [[title, stored[title]]] : [])));
      },
      () => { if (current) setError(true); },
    );
    return () => { current = false; };
  }, [exercise, language]);
  if (!answer) return <p role="status">{error ? '模範レビューを読み込めませんでした。' : '模範レビューを読み込み中…'}</p>;

  return (
    <section className="answer" aria-label="模範レビューと修正版">
      <h2>模範レビュー</h2>
      <p className="muted">各指摘の下に、同じ箇所の近くに書いたあなたのコメントを並べています。見比べて、見つけられたかを選んでください。選んだ結果は問題一覧の進み具合に記録されます。</p>
      <MarkSummary findings={answer.findings} marks={marks} />
      <ul className="findings">
        {answer.findings.map((finding) => {
          const mine = nearbyComments(finding, language, draft, submitted);
          const mark = marks[finding.title];
          return (
            <li key={finding.title}>
              <p className="anchor-label">{findingLocation(finding.location[language], submitted)}</p>
              <h3><span className="priority">優先度 {finding.priority}</span> {finding.title}</h3>
              <dl>
                <dt>要件・根拠</dt><dd>{finding.requirement}</dd>
                <dt>影響</dt><dd>{finding.impact}</dd>
                <dt>修正方針</dt><dd>{finding.fix}</dd>
              </dl>
              <div className={'my-comments' + (mine.length ? '' : ' empty')}>
                <h4>この箇所へのあなたのコメント</h4>
                {mine.length
                  ? <ul>{mine.map((comment) => (
                      <li key={commentKey(comment)}><span className="anchor-label">{anchorLabel(comment)}</span><p>{comment.text}</p></li>
                    ))}</ul>
                  : <p className="muted">近くの行にコメントはありません。総評で触れていれば、その内容で判断してください。</p>}
              </div>
              <fieldset className="finding-mark">
                <legend>この指摘を見つけられた？</legend>
                {Object.entries(markLabels).map(([value, label]) => (
                  <label key={value} className={mark === value ? 'checked' : undefined}>
                    <input type="radio" name={'mark-' + finding.title} value={value} checked={mark === value}
                      onChange={() => {
                        const next = { ...marks, [finding.title]: value as Coverage };
                        setMarks(next);
                        saveMarks(exercise.id, next, answer.findings.length);
                      }} />
                    {label}
                  </label>
                ))}
              </fieldset>
            </li>
          );
        })}
      </ul>
      <h2>修正版</h2>
      <CodePanel files={answer.fixed} before={submitted} label="修正版のコード" theme={theme} />
      <details className="answer-checks">
        <summary>検証テスト</summary>
        <CodePanel files={answer.checks} label="検証テストのコード" theme={theme} />
      </details>
      <NextExercise current={exercise.id} />
    </section>
  );
}

const markLabels: Record<Coverage, string> = {
  found: '見つけた',
  partial: '一部だけ',
  missed: '見落とした',
};

function MarkSummary({ findings, marks }: { findings: Finding[]; marks: Record<string, Coverage> }) {
  const marked = findings.map(({ title }) => marks[title]).filter((mark): mark is Coverage => Boolean(mark));
  const count = (kind: Coverage) => marked.filter((mark) => mark === kind).length;
  return (
    <p className="mark-summary" role="status">
      模範指摘 {findings.length} 件のうち、<strong>見つけた {count('found')} 件</strong>・一部だけ {count('partial')} 件・見落とした {count('missed')} 件
      {marked.length < findings.length && <span className="muted">（未選択 {findings.length - marked.length} 件）</span>}
    </p>
  );
}

function NextExercise({ current }: { current: string }) {
  const [next] = useState(() => {
    const others = exercises.filter((item) => item.id !== current);
    return nextExercise(others, new Map(others.map((item) => [item.id, storedStatus(item)])));
  });
  return (
    <nav className="next-step" aria-label="次の問題">
      {next
        ? <>
            <p>{storedStatus(next) === 'drafting' ? '下書き中の問題があります' : '次のおすすめ'}：<strong>{next.title}</strong>
              <span className="muted">（{formats[next.format]}・{difficulties[next.difficulty]}）</span></p>
            <div className="button-row">
              <a className="button primary" href={exerciseHref(next.id, storedResumeLanguage(next))}>次の問題へ</a>
              <a className="button" href="#/">問題一覧に戻る</a>
            </div>
          </>
        : <>
            <p>すべての問題を答え合わせしました。おつかれさまでした。</p>
            <a className="button" href="#/">問題一覧に戻る</a>
          </>}
    </nav>
  );
}
