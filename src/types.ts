export type Difficulty = 'Easy' | 'Medium' | 'Hard';

export type ProblemStatus = 'todo' | 'solved' | 'needs_revision' | 'mastered';

export type LanguageKey = 'cpp' | 'javascript' | 'python';

export type ReviewGrade = 'forgot' | 'hard' | 'good' | 'easy';

export interface RevisionEntry {
  date: string; // YYYY-MM-DD
  grade: ReviewGrade;
  intervalDays: number;
  note?: string;
}

export interface DSAProblem {
  id: string;
  title: string;
  topic: string;
  pattern: string;
  difficulty: Difficulty;
  status: ProblemStatus;
  platformUrl: string;
  confidence: 0 | 1 | 2 | 3 | 4 | 5;
  timeComplexity: string;
  spaceComplexity: string;
  hint: string;
  approach: string;
  mistakes: string;
  codeLanguage: LanguageKey;
  codeSnippet: string;
  // Spaced repetition state
  stage: number; // 0 = not started, 1..6 maps to [1, 3, 7, 14, 30, 60]
  intervalDays: number;
  nextRevisionDate: string | null; // YYYY-MM-DD
  lastRevisedDate: string | null; // YYYY-MM-DD
  revisionHistory: RevisionEntry[];
  createdAt: string;
  updatedAt: string;
}

export type FilterStatus = 'all' | ProblemStatus | 'due';
export type SortOption = 'due' | 'difficulty' | 'topic' | 'updated' | 'confidence';

export const TOPICS = [
  'Arrays & Hashing',
  'Two Pointers',
  'Sliding Window',
  'Binary Search',
  'Stack & Queue',
  'Linked List',
  'Trees & BST',
  'Recursion & Backtracking',
  'Dynamic Programming',
  'Graphs',
  'Greedy & Intervals',
  'Bit Manipulation',
] as const;

export const DIFFICULTY_RANK: Record<Difficulty, number> = {
  Easy: 1,
  Medium: 2,
  Hard: 3,
};

export const STATUS_LABELS: Record<ProblemStatus, string> = {
  todo: 'To Do',
  solved: 'Solved',
  needs_revision: 'Needs Revision',
  mastered: 'Mastered',
};

export const LANGUAGE_LABELS: Record<LanguageKey, string> = {
  cpp: 'C++',
  javascript: 'JavaScript',
  python: 'Python',
};
