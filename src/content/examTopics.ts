import { TERM_BY_ID } from './terms';

/** Focus topics from a classmate's tip about the final: “iconography, parts of a church, types of perspective, a few works”. */
export const EXAM_TOPICS = {
  church: {
    name: '⭐ Parts of a church',
    termIds: ['atrium', 'narthex', 'nave', 'aisle', 'clerestory', 'transept', 'crossing', 'apse', 'altar', 'baldachin', 'basilica', 'latin-cross', 'greek-cross', 'central-plan', 'ambulatory', 'dome', 'pendentive', 'squinch', 'triumphal-arch', 'tympanum', 'lunette'],
  },
  perspective: {
    name: '⭐ Types of perspective & space',
    termIds: ['composite-view', 'hierarchical-scale', 'foreshortening', 'linear-perspective', 'atmospheric-perspective', 'birds-eye-view', 'reverse-perspective', 'shifting-perspective', 'register', 'space'],
  },
} as const;
export type ExamTopicId = keyof typeof EXAM_TOPICS;

export const topicTermIds = (id: ExamTopicId) => EXAM_TOPICS[id].termIds.filter((x) => TERM_BY_ID[x]);
