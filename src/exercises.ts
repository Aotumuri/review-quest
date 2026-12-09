export type Language = 'typescript' | 'python';
export type Format = 'pr' | 'spec' | 'report';
export type Difficulty = 'beginner' | 'intermediate' | 'advanced';
export type Snapshot = 'before' | 'submitted' | 'fixed';

export interface Section {
  title: string;
  paragraphs: string[];
}

export interface Exercise {
  id: string;
  title: string;
  summary: string;
  difficulty: Difficulty;
  format: Format;
  languages: Language[];
  sections: Section[];
}

export interface Finding {
  title: string;
  priority: '高' | '中' | '低';
  location: Record<string, string>;
  requirement: string;
  impact: string;
  fix: string;
  cases: string[];
  acceptedCommentPatterns?: string[];
}

export type SourceFiles = Map<string, string>;

export const languages = { typescript: 'TypeScript', python: 'Python' };
export const formats = { pr: 'PR差分', spec: '要件レビュー', report: 'バグ報告' };
export const difficulties = { beginner: '初級', intermediate: '中級', advanced: '上級' };

const briefs = import.meta.glob<Exercise>('../exercises/*/brief.json', {
  eager: true,
  import: 'default',
});
const answers = import.meta.glob<Finding[]>('../exercises/*/answer.json', { import: 'default' });
const checks = import.meta.glob<string>('../exercises/*/*/checks.{ts,py}', {
  query: '?raw',
  import: 'default',
});
const files = import.meta.glob<string>('../exercises/*/*/{before,submitted,fixed}/**/*.{ts,py}', {
  query: '?raw',
  import: 'default',
});

export const exercises = Object.values(briefs).sort((a, b) =>
  Object.keys(difficulties).indexOf(a.difficulty) - Object.keys(difficulties).indexOf(b.difficulty)
  || a.id.localeCompare(b.id),
);

export function exerciseHref(id: string, language: Language) {
  return '#/exercise/' + id + '/' + language;
}

export async function loadSources(id: string, language: Language, snapshot: Snapshot): Promise<SourceFiles> {
  const prefix = '../exercises/' + id + '/' + language + '/' + snapshot + '/';
  const entries = Object.entries(files)
    .filter(([path]) => path.startsWith(prefix))
    .map(async ([path, load]) => [path.slice(prefix.length), await load()] as const);
  return new Map(await Promise.all(entries));
}

export function loadAnswer(id: string): Promise<Finding[]> {
  return answers['../exercises/' + id + '/answer.json']();
}

export async function loadChecks(id: string, language: Language): Promise<SourceFiles> {
  const file = language === 'typescript' ? 'checks.ts' : 'checks.py';
  const loader = checks['../exercises/' + id + '/' + language + '/' + file];
  return new Map([[file, await loader()]]);
}
