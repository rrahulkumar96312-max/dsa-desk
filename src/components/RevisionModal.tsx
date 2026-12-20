import { useEffect, useState } from 'react';
import {
  X,
  Eye,
  Lightbulb,
  Warning,
  ArrowSquareOut,
  CheckCircle,
  ArrowRight,
} from '@phosphor-icons/react';
import {
  type DSAProblem,
  type ReviewGrade,
  LANGUAGE_LABELS,
} from '../types';
import { previewNextInterval } from '../lib/spacedRepetition';

interface RevisionModalProps {
  open: boolean;
  queue: DSAProblem[];
  onClose: () => void;
  onGrade: (problemId: string, grade: ReviewGrade, note?: string) => void;
}

const GRADE_META: {
  grade: ReviewGrade;
  label: string;
  desc: string;
  style: string;
}[] = [
  {
    grade: 'forgot',
    label: 'Forgot',
    desc: 'Could not recall approach',
    style: 'border-rose-200 bg-rose-50/70 text-rose-800 hover:bg-rose-100',
  },
  {
    grade: 'hard',
    label: 'Hard',
    desc: 'Needed hint or struggled',
    style: 'border-amber-200 bg-amber-50/70 text-amber-900 hover:bg-amber-100',
  },
  {
    grade: 'good',
    label: 'Good',
    desc: 'Solved cleanly with thought',
    style: 'border-emerald-200 bg-emerald-50/70 text-emerald-900 hover:bg-emerald-100',
  },
  {
    grade: 'easy',
    label: 'Easy',
    desc: 'Instant recall & optimal code',
    style: 'border-zinc-300 bg-zinc-900 text-white hover:bg-zinc-800',
  },
];

export function RevisionModal({ open, queue, onClose, onGrade }: RevisionModalProps) {
  const [showHint, setShowHint] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [note, setNote] = useState('');
  const [completedCount, setCompletedCount] = useState(0);
  const [sessionTotal, setSessionTotal] = useState(0);
  const [currentId, setCurrentId] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setShowHint(false);
      setRevealed(false);
      setNote('');
      setCompletedCount(0);
      setSessionTotal(queue.length);
      setCurrentId(queue[0]?.id ?? null);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const current = queue.find((p) => p.id === currentId) ?? queue[0] ?? null;

  const handleGrade = (grade: ReviewGrade) => {
    if (!current) return;
    const remaining = queue.filter((p) => p.id !== current.id);
    onGrade(current.id, grade, note);
    setCompletedCount((c) => c + 1);
    setShowHint(false);
    setRevealed(false);
    setNote('');
    setCurrentId(remaining[0]?.id ?? null);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/45 p-4 backdrop-blur-[2px] animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="revision-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative flex max-h-[90svh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-2xl animate-panel-in">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-200 px-6 py-4">
          <div className="flex items-center gap-3">
            <h2 id="revision-modal-title" className="text-base font-semibold tracking-tight text-zinc-900">
              Active Recall Revision
            </h2>
            {current && (
              <span className="rounded-md bg-zinc-100 px-2 py-0.5 text-xs font-mono text-zinc-600 tabular-nums">
                {completedCount + 1} / {Math.max(sessionTotal, completedCount + queue.length)}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close revision session"
            className="rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 active:scale-[0.98] transition"
          >
            <X className="size-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6">
          {!current ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="mb-4 flex size-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                <CheckCircle className="size-7" weight="duotone" />
              </div>
              <h3 className="text-lg font-semibold text-zinc-900">Session complete</h3>
              <p className="mt-1.5 max-w-sm text-sm text-zinc-600">
                {completedCount > 0
                  ? `You reviewed ${completedCount} ${completedCount === 1 ? 'problem' : 'problems'}. Every next revision date has been updated automatically.`
                  : 'No problems are due for revision right now. Solve a problem from the tracker to start its spaced repetition schedule.'}
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-6 inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 active:scale-[0.98] transition"
              >
                Back to Tracker
                <ArrowRight className="size-4" />
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Prompt Card */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="rounded-md border border-zinc-200 bg-zinc-50 px-2 py-0.5 font-medium text-zinc-700">
                    {current.topic}
                  </span>
                  <span
                    className={`rounded-md px-2 py-0.5 font-medium ${
                      current.difficulty === 'Easy'
                        ? 'bg-emerald-50 text-emerald-700'
                        : current.difficulty === 'Medium'
                        ? 'bg-amber-50 text-amber-800'
                        : 'bg-rose-50 text-rose-700'
                    }`}
                  >
                    {current.difficulty}
                  </span>
                  <span className="rounded-md bg-zinc-100 px-2 py-0.5 font-mono text-zinc-600">
                    Stage {current.stage}/6
                  </span>
                </div>

                <div className="flex items-start justify-between gap-4">
                  <h3 className="text-2xl font-semibold tracking-tight text-zinc-900">
                    {current.title}
                  </h3>
                  {current.platformUrl && (
                    <a
                      href={current.platformUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="shrink-0 inline-flex items-center gap-1 rounded-lg border border-zinc-200 px-2.5 py-1.5 text-xs font-medium text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900 transition"
                    >
                      Problem
                      <ArrowSquareOut className="size-3.5" />
                    </a>
                  )}
                </div>

                <p className="text-sm text-zinc-600">
                  Recall the pattern, edge cases, and optimal Time/Space complexity before revealing your notes.
                </p>
              </div>

              {/* Pre-reveal actions */}
              {!revealed ? (
                <div className="space-y-4">
                  {current.hint && (
                    <div className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-4">
                      {showHint ? (
                        <div className="flex items-start gap-2.5">
                          <Lightbulb className="size-4 shrink-0 text-amber-600 mt-0.5" weight="duotone" />
                          <div className="text-sm text-zinc-800">
                            <span className="font-medium text-zinc-900">Hint: </span>
                            {current.hint}
                          </div>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setShowHint(true)}
                          className="inline-flex items-center gap-2 text-sm font-medium text-zinc-700 hover:text-zinc-900"
                        >
                          <Lightbulb className="size-4 text-amber-600" />
                          Need a hint? Reveal core question
                        </button>
                      )}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => setRevealed(true)}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-zinc-900 px-4 py-3 text-sm font-medium text-white hover:bg-zinc-800 active:scale-[0.99] transition"
                  >
                    <Eye className="size-4" />
                    Reveal Pattern, Mistakes & Code
                  </button>
                </div>
              ) : (
                <div className="space-y-4 animate-panel-in">
                  {/* Pattern + Complexity strip */}
                  <div className="grid grid-cols-1 gap-3 rounded-xl border border-zinc-200 bg-zinc-50/80 p-4 sm:grid-cols-3">
                    <div>
                      <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">Pattern</p>
                      <p className="mt-1 text-sm font-medium text-zinc-900">{current.pattern}</p>
                    </div>
                    <div>
                      <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">Time</p>
                      <p className="mt-1 text-sm font-mono font-medium text-zinc-900">
                        {current.timeComplexity || '—'}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">Space</p>
                      <p className="mt-1 text-sm font-mono font-medium text-zinc-900">
                        {current.spaceComplexity || '—'}
                      </p>
                    </div>
                  </div>

                  {/* Approach */}
                  {current.approach && (
                    <div className="space-y-1">
                      <h4 className="text-xs font-medium uppercase tracking-wider text-zinc-500">Approach</h4>
                      <p className="text-sm leading-relaxed text-zinc-800">{current.approach}</p>
                    </div>
                  )}

                  {/* Common Mistake */}
                  {current.mistakes && (
                    <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/60 p-3.5">
                      <Warning className="size-4 shrink-0 text-amber-700 mt-0.5" weight="duotone" />
                      <div className="text-sm text-amber-950">
                        <span className="font-medium">Watch out: </span>
                        {current.mistakes}
                      </div>
                    </div>
                  )}

                  {/* Code Snippet */}
                  {current.codeSnippet && (
                    <div className="overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950">
                      <div className="flex items-center justify-between border-b border-zinc-800 px-3.5 py-2 text-[11px] font-mono text-zinc-400">
                        <span>{LANGUAGE_LABELS[current.codeLanguage]}</span>
                        <span>Reference</span>
                      </div>
                      <pre className="overflow-x-auto p-3.5 text-xs font-mono leading-relaxed text-zinc-100">
                        <code>{current.codeSnippet}</code>
                      </pre>
                    </div>
                  )}

                  {/* Optional revision note */}
                  <div className="flex flex-col gap-1.5 pt-2">
                    <label htmlFor="rev-note" className="text-xs font-medium text-zinc-600">
                      Optional note for this review
                    </label>
                    <input
                      id="rev-note"
                      type="text"
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder="e.g. Forgot base case on empty input"
                      className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-emerald-600 focus:outline-none"
                    />
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Grading Bar */}
        {current && revealed && (
          <div className="border-t border-zinc-200 bg-zinc-50/80 px-6 py-4">
            <p className="mb-2.5 text-xs font-medium text-zinc-600">How well did you recall it?</p>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {GRADE_META.map(({ grade, label, desc, style }) => {
                const days = previewNextInterval(current, grade);
                return (
                  <button
                    key={grade}
                    type="button"
                    onClick={() => handleGrade(grade)}
                    className={`flex flex-col items-start rounded-xl border px-3 py-2.5 text-left transition active:scale-[0.97] ${style}`}
                  >
                    <div className="flex w-full items-center justify-between gap-2">
                      <span className="text-sm font-semibold">{label}</span>
                      <span className="text-[11px] font-mono opacity-80">+{days}d</span>
                    </div>
                    <span className="mt-0.5 text-[11px] opacity-75 leading-tight">{desc}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
