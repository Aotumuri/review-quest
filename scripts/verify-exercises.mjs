import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

const scripts = dirname(fileURLToPath(import.meta.url));
const root = join(scripts, '../exercises');
const exerciseIds = readdirSync(root, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name);
const selected = process.argv.slice(2);
const ids = selected.length ? selected : exerciseIds;
const readJson = (path) => JSON.parse(readFileSync(path, 'utf8'));

function inspectSource(directory, variant, extension) {
  const path = join(directory, variant);
  const files = readdirSync(path, { recursive: true }).filter((file) => file.endsWith(extension));
  assert.ok(files.length >= 2, path + ' needs at least two source files');
  return new Map(files.map((file) => [file, readFileSync(join(path, file), 'utf8')]));
}

function run(language, directory, variant) {
  const report = language === 'typescript'
    ? execFileSync(process.execPath, [join(scripts, 'run-ts-cases.mjs'), directory, variant], { encoding: 'utf8' })
    : execFileSync('python3', ['-B', join(scripts, 'run-python-cases.py'), directory, variant], { encoding: 'utf8' });
  return JSON.parse(report);
}

function verifyVariant(brief, language, directory, findings) {
  const extension = language === 'typescript' ? '.ts' : '.py';
  const submitted = inspectSource(directory, 'submitted', extension);
  const fixed = inspectSource(directory, 'fixed', extension);
  assert.notDeepEqual(fixed, submitted, 'fixed code must differ');
  if (brief.format === 'pr') {
    assert.notDeepEqual(inspectSource(directory, 'before', extension), submitted, 'PR must change source');
  } else {
    assert.ok(!existsSync(join(directory, 'before')), 'before is reserved for PRs');
  }
  for (const finding of findings) {
    const [file, symbol] = finding.location[language].split('#');
    assert.ok(submitted.get(file)?.includes(symbol) && symbol, 'Invalid finding location: ' + finding.location[language]);
  }
  const knownFailures = [...new Set(findings.flatMap((finding) => finding.cases))].sort();
  const solution = run(language, directory, 'fixed');
  const start = run(language, directory, 'submitted');
  assert.deepEqual(start.map((check) => check.id), solution.map((check) => check.id));
  assert.ok(start.some((check) => check.passed), 'Need at least one passing normal case');
  assert.deepEqual(start.filter((check) => !check.passed).map((check) => check.id).sort(), knownFailures, 'Unexpected submitted behavior');
  assert.deepEqual(solution.filter((check) => !check.passed), [], 'Fixed cases must all pass');
  console.log(brief.id + ' / ' + language + ' · ' + solution.length + ' cases (' + knownFailures.length + ' deliberate failures)');
  return solution.map((check) => check.id).sort();
}

for (const id of ids) {
  const path = join(root, id);
  const brief = readJson(join(path, 'brief.json'));
  const findings = readJson(join(path, 'answer.json'));
  assert.equal(id, brief.id);
  assert.ok(['pr', 'spec', 'report'].includes(brief.format));
  assert.ok(['beginner', 'intermediate', 'advanced'].includes(brief.difficulty));
  assert.ok(brief.languages.length && new Set(brief.languages).size === brief.languages.length);
  assert.ok(findings.length && findings.every((finding) => finding.cases.length));
  let sharedCases;
  for (const language of brief.languages) {
    assert.ok(['typescript', 'python'].includes(language));
    const cases = verifyVariant(brief, language, join(path, language), findings);
    if (sharedCases) assert.deepEqual(cases, sharedCases, 'Language variants must exercise the same contracts');
    sharedCases = cases;
  }
}
console.log('Verified ' + ids.length + ' exercises.');
