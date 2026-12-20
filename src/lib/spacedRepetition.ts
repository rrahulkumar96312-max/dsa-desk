import type { DSAProblem, ProblemStatus, ReviewGrade } from '../types';

/**
 * Fixed spaced repetition intervals (in days) tuned for interview prep.
 * Stage 0 = unscheduled / not yet revised
 * Stages 1..6 = 1d -> 3d -> 7d -> 14d -> 30d -> 60d
 */
export const INTERVAL_LADDER = [1, 3, 7, 14, 30, 60] as const;

export function getTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDaysISO(baseISO: string, days: number): string {
  const [y, m, d] = baseISO.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  date.setDate(date.getDate() + days);
  const yy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

export function diffDaysFromToday(targetISO: string | null, todayISO = getTodayISO()): number | null {
  if (!targetISO) return null;
  const [ty, tm, td] = todayISO.split('-').map(Number);
  const [y, m, d] = targetISO.split('-').map(Number);
  const today = new Date(ty, tm - 1, td);
  const target = new Date(y, m - 1, d);
  const msPerDay = 1000 * 60 * 60 * 24;
  return Math.round((target.getTime() - today.getTime()) / msPerDay);
}

export function isDueForRevision(problem: DSAProblem, todayISO = getTodayISO()): boolean {
  if (problem.status === 'todo') return false;
  if (!problem.nextRevisionDate) return problem.status === 'needs_revision';
  return problem.nextRevisionDate <= todayISO;
}

export function previewNextInterval(problem: DSAProblem, grade: ReviewGrade): number {
  const currentStage = Math.max(0, Math.min(INTERVAL_LADDER.length, problem.stage));

  switch (grade) {
    case 'forgot':
      return INTERVAL_LADDER[0]; // 1 day
    case 'hard': {
      const targetStage = Math.max(1, currentStage);
      return INTERVAL_LADDER[targetStage - 1];
    }
    case 'good': {
      const nextStage = Math.min(INTERVAL_LADDER.length, currentStage + 1);
      return INTERVAL_LADDER[nextStage - 1];
    }
    case 'easy': {
      const nextStage = Math.min(INTERVAL_LADDER.length, currentStage + 2);
      return INTERVAL_LADDER[nextStage - 1];
    }
  }
}

export function applyRevisionGrade(
  problem: DSAProblem,
  grade: ReviewGrade,
  note?: string,
  todayISO = getTodayISO()
): DSAProblem {
  const currentStage = Math.max(0, Math.min(INTERVAL_LADDER.length, problem.stage));
  let nextStage = currentStage;
  let nextStatus: ProblemStatus = problem.status;
  let nextConfidence = problem.confidence;

  switch (grade) {
    case 'forgot':
      nextStage = 1;
      nextStatus = 'needs_revision';
      nextConfidence = Math.max(1, Math.min(2, problem.confidence)) as DSAProblem['confidence'];
      break;
    case 'hard':
      nextStage = Math.max(1, currentStage);
      nextStatus = 'needs_revision';
      nextConfidence = Math.max(1, Math.min(3, problem.confidence || 2)) as DSAProblem['confidence'];
      break;
    case 'good':
      nextStage = Math.min(INTERVAL_LADDER.length, currentStage + 1);
      nextStatus = nextStage >= 5 ? 'mastered' : 'solved';
      nextConfidence = Math.min(5, Math.max(3, problem.confidence + 1)) as DSAProblem['confidence'];
      break;
    case 'easy':
      nextStage = Math.min(INTERVAL_LADDER.length, currentStage + 2);
      nextStatus = nextStage >= 4 ? 'mastered' : 'solved';
      nextConfidence = Math.min(5, Math.max(4, problem.confidence + 1)) as DSAProblem['confidence'];
      break;
  }

  const intervalDays = INTERVAL_LADDER[nextStage - 1];
  const nextRevisionDate = addDaysISO(todayISO, intervalDays);

  return {
    ...problem,
    stage: nextStage,
    intervalDays,
    status: nextStatus,
    confidence: nextConfidence,
    lastRevisedDate: todayISO,
    nextRevisionDate,
    revisionHistory: [
      {
        date: todayISO,
        grade,
        intervalDays,
        note: note?.trim() || undefined,
      },
      ...problem.revisionHistory,
    ].slice(0, 30),
    updatedAt: new Date().toISOString(),
  };
}

export function formatRelativeDue(targetISO: string | null, todayISO = getTodayISO()): string {
  const diff = diffDaysFromToday(targetISO, todayISO);
  if (diff === null) return 'Not scheduled';
  if (diff < -1) return `${Math.abs(diff)}d overdue`;
  if (diff === -1) return '1d overdue';
  if (diff === 0) return 'Due today';
  if (diff === 1) return 'Tomorrow';
  return `In ${diff}d`;
}

export function formatShortDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });
}

export function formatDayLabel(iso: string, todayISO = getTodayISO()): string {
  if (iso === todayISO) return 'Today';
  const [y, m, d] = iso.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString('en-IN', { weekday: 'short' });
}
