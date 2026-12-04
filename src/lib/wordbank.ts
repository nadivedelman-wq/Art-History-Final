import { TERM_BY_ID, termName } from '../content/terms';
import type { WordBankItem } from '../types';
import { matchTermAnswer, type MatchResult } from './text';

export interface BlankResult { correct: boolean; message: string; otherTermId?: string; status: MatchResult['status'] | 'bank' }

/**
 * Grade one blank. A bank choice is correct only if it is exactly the answer
 * term. Typed answers use spelling-tolerant matching that refuses to accept a
 * different (confusable) term.
 */
export function gradeBlank(item: WordBankItem, answer: { termId?: string; text?: string }): BlankResult {
  const target = TERM_BY_ID[item.answerTermId];
  if (answer.termId) {
    if (answer.termId === item.answerTermId) return { correct: true, status: 'bank', message: `Correct: ${target.term}.` };
    return { correct: false, status: 'bank', otherTermId: answer.termId, message: `${termName(answer.termId)} does not fit. Answer: ${target.term}. ${target.commonConfusion ?? ''}`.trim() };
  }
  const r = matchTermAnswer(answer.text ?? '', item.answerTermId, item.accept ?? []);
  switch (r.status) {
    case 'exact': return { correct: true, status: r.status, message: `Correct: ${target.term}.` };
    case 'spelling': return { correct: true, status: r.status, message: `Accepted (spelling). Correct spelling: ${target.term}.` };
    case 'other-term': return { correct: false, status: r.status, otherTermId: r.otherTermId, message: `That is ${termName(r.otherTermId)}, a different term. Answer: ${target.term}.` };
    case 'ambiguous': return { correct: false, status: r.status, otherTermId: r.otherTermId, message: `Too close to “${termName(r.otherTermId)}” to accept. Answer: ${target.term}.` };
    case 'empty': return { correct: false, status: r.status, message: `Blank. Answer: ${target.term}.` };
    default: return { correct: false, status: r.status, message: `Answer: ${target.term}.` };
  }
}
