import { startLine, type Draft, type LineComment } from './draft.ts';
import type { Finding, Language, SourceFiles } from './exercises.ts';
import { locateFinding } from './finding-location.ts';

/** How many lines away from a model finding a comment may start or end and still be shown beside it. */
export const nearbyLines = 3;

/** The reviewer's comments on the submitted code that are on or near the line a model finding points at. */
export function nearbyComments(finding: Finding, language: Language, draft: Draft, submitted: SourceFiles): LineComment[] {
  const target = locateFinding(finding.location[language], submitted);
  return draft.comments.filter((comment) => {
    if (comment.side !== 'submitted' || comment.file !== target.file || !comment.text.trim()) return false;
    if (target.line === undefined) return true;
    return startLine(comment) - nearbyLines <= target.line && target.line <= comment.line + nearbyLines;
  });
}

