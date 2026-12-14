// Core typed schemas for content, attempts and sessions.
// Content lives in src/content/*.ts and is validated by src/lib/validate.ts.

export type UnitId =
  | 'prehistoric-near-east'
  | 'egypt'
  | 'early-china-japan'
  | 'aegean-greek'
  | 'roman'
  | 'china-japan'
  | 'americas'
  | 'jewish-christian-islamic'
  | 'medieval-europe'
  | 'buddhism'
  | 'byzantine';

export interface Unit {
  id: UnitId;
  name: string;
  /** "new" = post-midterm review slide units; "cumulative" = original midterm material */
  scope: 'new' | 'cumulative';
}

/**
 * Where a term record comes from.
 * - review-slide: listed on the supplied final-exam review slide
 * - midterm-list: listed in the original 66-term midterm vocabulary
 * - extra: previously studied concept, not on either official list
 */
export type TermOrigin = 'review-slide' | 'midterm-list' | 'extra';

/**
 * Honest statement of how the explanatory content was produced.
 * No lecture PDFs were supplied, so every record is "general-study" unless a
 * slide/page citation is added later.
 */
export type SourceStatus = 'general-study' | 'verify-against-slides' | 'lecture-verified';

export type Difficulty = 1 | 2 | 3;

export interface Term {
  id: string;
  term: string;
  definition: string;
  /** Alternate accepted spellings / original slide labels / plurals. */
  aliases: string[];
  /** Original label as printed on the slide when it differs (e.g. "Wrap&weft"). */
  slideLabel?: string;
  units: UnitId[];
  origins: TermOrigin[];
  /** Artwork ids from the library, when the link is supportable. */
  exampleArtworkIds: string[];
  /** Free-text example when no library artwork fits. */
  exampleNote?: string;
  visualCue: string;
  commonConfusion?: string;
  /** Term ids that are easily confused with this one (also used to build distractors). */
  confusableWith: string[];
  /** Term ids too close in meaning to appear as a distractor (e.g. vellum/parchment). */
  overlapsWith?: string[];
  difficulty: Difficulty;
  sourceStatus: SourceStatus;
  citation?: string;
  /** Flag for items marked "verify" in the brief. */
  needsVerification?: string;
}

export type ImageLicense = string;

export interface ImageAsset {
  /** Local path under /public, e.g. /images/pantheon.jpg */
  src: string;
  commonsTitle: string;
  sourceUrl: string;
  author: string;
  license: ImageLicense;
  licenseUrl?: string;
  width?: number;
  height?: number;
}

export interface Artwork {
  id: string;
  title: string;
  culture: string;
  period: string;
  units: UnitId[];
  medium: string;
  purpose: string;
  visualCues: string[];
  termIds: string[];
  interpretation: string;
  /** Uncertainty or debate the student should be aware of. */
  uncertainty?: string;
  /**
   * lecture-example: listed in the user's prior study examples
   * comparative: suggested comparison, not verified lecture coverage
   */
  coverage: 'prior-study' | 'new-unit' | 'comparative';
  /** Descriptive alt text that may reveal identity (library only). */
  alt: string;
}

/** An unfamiliar work for the Iconography Lab. Identity hidden until submission. */
export interface UnseenWork {
  id: string;
  title: string;
  culture: string;
  period: string;
  category: string;
  units: UnitId[];
  /** Neutral, non-revealing description used as alt text before submission. */
  neutralAlt: string;
  /** Clues revealed after submission: observation -> inference. */
  clues: { observation: string; inference: string }[];
  attributeIds: string[];
  sampleAnalysis: string;
  termIds: string[];
  /** Ideas the guided checks look for in each prompt step. */
  expected: {
    observe: string[];
    symbols: string[];
    culture: string[];
    message: string[];
  };
}

export interface Attribute {
  id: string;
  name: string;
  tradition: string;
  meaning: string;
  caution: string;
  relatedTermIds: string[];
}

export type McqKind =
  | 'definition'
  | 'reverse-definition'
  | 'example-to-term'
  | 'culture-id'
  | 'image'
  | 'application';

export interface McqOption {
  text: string;
  /** Why this option is right or wrong. */
  explanation: string;
  termId?: string;
}

export interface Mcq {
  id: string;
  kind: McqKind;
  prompt: string;
  imageArtworkId?: string;
  options: McqOption[]; // exactly 4, first is NOT necessarily correct
  answerIndex: number;
  termIds: string[];
  units: UnitId[];
  difficulty: Difficulty;
}

export interface WordBankItem {
  id: string;
  /** Sentence containing a single "___" blank. */
  sentence: string;
  answerTermId: string;
  /** Exact accepted strings (case-insensitive), in addition to term + aliases. */
  accept?: string[];
}

export interface WordBankSet {
  id: string;
  title: string;
  units: UnitId[];
  items: WordBankItem[];
  /** Extra distractor term ids added to the bank. */
  distractorTermIds: string[];
}

export type ShortAnswerType =
  | 'define-example'
  | 'distinguish'
  | 'culture-id'
  | 'symbol'
  | 'form-meaning';

export interface RubricCriterion {
  id: string;
  label: string;
  points: number;
  /** What earns the points, shown after submission. */
  description: string;
  /**
   * Concept groups for provisional matching. Each inner array is a set of
   * synonyms; matching any synonym counts the concept as "recognized".
   */
  concepts?: string[][];
}

export interface Rubric {
  id: string;
  total: number;
  criteria: RubricCriterion[];
}

export interface ShortAnswerPrompt {
  id: string;
  type: ShortAnswerType;
  prompt: string;
  units: UnitId[];
  termIds: string[];
  artworkIds: string[];
  rubric: Rubric;
  /** Claims that are wrong if asserted (phrases to flag). */
  misconceptions?: { pattern: string; note: string }[];
  exampleResponse: string;
  /** Alternative acceptable examples. */
  acceptableExamples?: string[];
}

export interface EssayPrompt {
  id: string;
  title: string;
  prompt: string;
  units: UnitId[];
  artworkIds: string[];
  termIds: string[];
  outlines: { label: string; points: string[] }[];
  evidenceBank: { artworkId?: string; point: string }[];
  /** Concepts the provisional checker looks for (synonym groups). */
  checks: { label: string; concepts: string[][] }[];
  pitfalls: string[];
}

export interface ComparisonGroup {
  id: string;
  title: string;
  termIds: string[];
  keyDistinction: string;
  rows: { termId: string; howToTell: string }[];
  diagramId?: string;
}

// ---------------- Progress ----------------

export type ItemKind = 'mcq' | 'flashcard' | 'wordbank' | 'short' | 'essay' | 'icon' | 'recall';
export type ExamFormat = 'mcq' | 'wordbank' | 'flashcard' | 'short' | 'essay' | 'icon';
export type Confidence = 'low' | 'medium' | 'high';

export interface Attempt {
  id: string;
  itemId: string;
  kind: ItemKind;
  format: ExamFormat;
  termIds: string[];
  units: UnitId[];
  correct: boolean | null; // null = ungraded / self-assessed writing
  score?: number;
  maxScore?: number;
  scoreSource?: 'objective' | 'self' | 'provisional' | 'ai';
  confidence?: Confidence;
  answer: string;
  /** For MCQ: the termId of the chosen wrong option (for confusion tracking). */
  chosenTermId?: string;
  sessionId: string;
  at: number;
  /** You changed this answer to correct (“my answer was practically right”). */
  overridden?: boolean;
}

export interface TermProgress {
  attempts: number;
  correct: number;
  incorrect: number;
  /** Distinct session ids where the term was answered correctly. */
  correctSessions: string[];
  /** Timestamp of correct answers, used for delayed recall check. */
  correctTimes: number[];
  lastSeen: number;
  lastResult: 'correct' | 'incorrect';
  lastConfidence?: Confidence;
  due: number;
  /** SRS interval in days. */
  interval: number;
  ease: number;
  recentErrors: number[]; // timestamps
  /** When the term last passed a Mastery Check (both questions right on the first try). */
  checkPassedAt?: number;
  /** When you marked the term mastered yourself (it still drops back after a later wrong answer). */
  manualMasteredAt?: number;
}

export interface MistakeEntry {
  id: string;
  itemId: string;
  kind: ItemKind;
  prompt: string;
  yourAnswer: string;
  correctAnswer: string;
  explanation: string;
  termIds: string[];
  at: number;
  resolved: boolean;
}

export interface EssayDraft {
  promptId: string;
  text: string;
  outline: string;
  revisions: { at: number; text: string }[];
  updatedAt: number;
  selfScores?: Record<string, number>;
  submittedAt?: number;
}

export interface Settings {
  theme: 'light' | 'dark' | 'system';
  sessionSize: 5 | 10 | 15 | 25;
  aiOptIn: boolean;
  familiarImages: string[]; // unseen work ids flagged as already seen
  showConfidence: boolean;
}

export interface MockFinalRecord {
  id: string;
  startedAt: number;
  submittedAt?: number;
  mode: 'exam' | 'practice';
  config: MockConfig;
  objective: { earned: number; possible: number };
  writing: { id: string; label: string; earned: number | null; possible: number; source: string }[];
}

export interface MockConfig {
  mcq: number;
  short: number;
  essay: number;
  /** Iconography: how many works you must analyze… */
  icon: number;
  /** …chosen from this many options (default 5). */
  iconChoices?: number;
  weights: { mcq: number; short: number; essay: number; icon: number };
  minutes: number;
  mode: 'exam' | 'practice';
}

export interface ProgressState {
  version: 1;
  attempts: Attempt[];
  terms: Record<string, TermProgress>;
  mistakes: MistakeEntry[];
  confusions: Record<string, number>; // "a|b" sorted -> count
  essays: Record<string, EssayDraft>;
  iconDrafts: Record<string, Record<string, string>>;
  mockFinals: MockFinalRecord[];
  mockInProgress?: unknown;
  settings: Settings;
  sessions: { id: string; startedAt: number; mode: string }[];
}
