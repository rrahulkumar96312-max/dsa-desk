import { useEffect, useState } from 'react';
import {
  X,
  Trash,
  ArrowSquareOut,
  Clock,
  CheckCircle,
} from '@phosphor-icons/react';
import {
  type DSAProblem,
  type Difficulty,
  type LanguageKey,
  type ProblemStatus,
  LANGUAGE_LABELS,
  STATUS_LABELS,
  TOPICS,
} from '../types';
import { addDaysISO, formatRelativeDue, formatShortDate, getTodayISO } from '../lib/spacedRepetition';

interface ProblemModalProps {
  open: boolean;
  problem: DSAProblem | null;
  onClose: () => void;
  onSave: (problem: DSAProblem) => void;
  onDelete?: (id: string) => void;
}

const EMPTY_FORM = {
  title: '',
  topic: 'Arrays & Hashing',
  pattern: '',
  difficulty: 'Medium' as Difficulty,
  status: 'todo' as ProblemStatus,
  platformUrl: '',
  confidence: 0 as DSAProblem['confidence'],
  timeComplexity: '',
  spaceComplexity: '',
  hint: '',
  approach: '',
  mistakes: '',
  codeLanguage: 'cpp' as LanguageKey,
  codeSnippet: '',
};

export function ProblemModal({ open, problem, onClose, onSave, onDelete }: ProblemModalProps) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (!open) return;
    setError(null);
    setConfirmDelete(false);
    if (problem) {
      setForm({
        title: problem.title,
        topic: problem.topic,
        pattern: problem.pattern,
        difficulty: problem.difficulty,
        status: problem.status,
        platformUrl: problem.platformUrl,
        confidence: problem.confidence,
        timeComplexity: problem.timeComplexity,
        spaceComplexity: problem.spaceComplexity,
        hint: problem.hint,
        approach: problem.approach,
        mistakes: problem.mistakes,
        codeLanguage: problem.codeLanguage,
        codeSnippet: problem.codeSnippet,
      });
    } else {
      setForm(EMPTY_FORM);
    }
  }, [open, problem]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const title = form.title.trim();
    if (!title) {
      setError('Problem title is required.');
      return;
    }

    const url = form.platformUrl.trim();
    if (url && !/^https?:\/\//i.test(url)) {
      setError('Link must start with https:// or http://');
      return;
    }

    const now = new Date().toISOString();
    const today = getTodayISO();

    // Auto-schedule first revision when moving from todo -> solved/needs_revision
    let stage = problem?.stage ?? 0;
    let intervalDays = problem?.intervalDays ?? 0;
    let nextRevisionDate = problem?.nextRevisionDate ?? null;

    if (form.status !== 'todo' && !nextRevisionDate) {
      stage = form.status === 'mastered' ? 4 : 1;
      intervalDays = form.status === 'mastered' ? 14 : 1;
      nextRevisionDate = addDaysISO(today, intervalDays);
    }
    if (form.status === 'todo') {
      stage = 0;
      intervalDays = 0;
      nextRevisionDate = null;
    }

    const saved: DSAProblem = {
      id: problem?.id ?? `p-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      title,
      topic: form.topic,
      pattern: form.pattern.trim() || 'General',
      difficulty: form.difficulty,
      status: form.status,
      platformUrl: url,
      confidence: form.confidence,
      timeComplexity: form.timeComplexity.trim(),
      spaceComplexity: form.spaceComplexity.trim(),
      hint: form.hint.trim(),
      approach: form.approach.trim(),
      mistakes: form.mistakes.trim(),
      codeLanguage: form.codeLanguage,
      codeSnippet: form.codeSnippet,
      stage,
      intervalDays,
      nextRevisionDate,
      lastRevisedDate: problem?.lastRevisedDate ?? null,
      revisionHistory: problem?.revisionHistory ?? [],
      createdAt: problem?.createdAt ?? now,
      updatedAt: now,
    };

    onSave(saved);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-end bg-zinc-950/35 backdrop-blur-[2px] animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="problem-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative h-full w-full max-w-2xl overflow-y-auto bg-white border-l border-zinc-200 shadow-2xl animate-panel-in">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-zinc-200 bg-white/95 px-6 py-4 backdrop-blur">
          <div>
            <h2 id="problem-modal-title" className="text-lg font-semibold tracking-tight text-zinc-900">
              {problem ? 'Edit Problem' : 'Add DSA Problem'}
            </h2>
            {problem && (
              <p className="mt-0.5 flex items-center gap-2 text-xs text-zinc-500 font-mono">
                <Clock className="size-3.5" />
                {formatRelativeDue(problem.nextRevisionDate)}
                {problem.nextRevisionDate && (
                  <span>({formatShortDate(problem.nextRevisionDate)})</span>
                )}
              </p>
            )}
          </div>
          <div className="flex items-center gap-2">
            {form.platformUrl && /^https?:\/\//i.test(form.platformUrl) && (
              <a
                href={form.platformUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50 active:scale-[0.98] transition"
              >
                Open Link
                <ArrowSquareOut className="size-3.5" />
              </a>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 active:scale-[0.98] transition"
            >
              <X className="size-5" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6 p-6">
          {error && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-800">
              {error}
            </div>
          )}

          {/* Core Info */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5 sm:col-span-2">
              <label htmlFor="p-title" className="text-xs font-medium text-zinc-700">
                Problem Title *
              </label>
              <input
                id="p-title"
                type="text"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. Subarray Sum Equals K"
                className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-emerald-600 focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="p-topic" className="text-xs font-medium text-zinc-700">
                Topic
              </label>
              <select
                id="p-topic"
                value={form.topic}
                onChange={(e) => setForm({ ...form, topic: e.target.value })}
                className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-emerald-600 focus:outline-none"
              >
                {TOPICS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="p-pattern" className="text-xs font-medium text-zinc-700">
                Pattern Tag
              </label>
              <input
                id="p-pattern"
                type="text"
                value={form.pattern}
                onChange={(e) => setForm({ ...form, pattern: e.target.value })}
                placeholder="e.g. Prefix Sum + Hash Map"
                className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-emerald-600 focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="p-diff" className="text-xs font-medium text-zinc-700">
                Difficulty
              </label>
              <select
                id="p-diff"
                value={form.difficulty}
                onChange={(e) => setForm({ ...form, difficulty: e.target.value as Difficulty })}
                className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-emerald-600 focus:outline-none"
              >
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="p-status" className="text-xs font-medium text-zinc-700">
                Status
              </label>
              <select
                id="p-status"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as ProblemStatus })}
                className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-emerald-600 focus:outline-none"
              >
                {(Object.keys(STATUS_LABELS) as ProblemStatus[]).map((s) => (
                  <option key={s} value={s}>
                    {STATUS_LABELS[s]}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5 sm:col-span-2">
              <label htmlFor="p-url" className="text-xs font-medium text-zinc-700">
                Problem Link (LeetCode / GFG / CodeStudio)
              </label>
              <input
                id="p-url"
                type="url"
                value={form.platformUrl}
                onChange={(e) => setForm({ ...form, platformUrl: e.target.value })}
                placeholder="https://leetcode.com/problems/..."
                className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm font-mono text-zinc-900 placeholder:text-zinc-400 focus:border-emerald-600 focus:outline-none"
              />
            </div>
          </div>

          {/* Complexity & Confidence */}
          <div className="grid grid-cols-1 gap-4 border-t border-zinc-100 pt-5 sm:grid-cols-3">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="p-tc" className="text-xs font-medium text-zinc-700">
                Time Complexity
              </label>
              <input
                id="p-tc"
                type="text"
                value={form.timeComplexity}
                onChange={(e) => setForm({ ...form, timeComplexity: e.target.value })}
                placeholder="O(n)"
                className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm font-mono text-zinc-900 placeholder:text-zinc-400 focus:border-emerald-600 focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="p-sc" className="text-xs font-medium text-zinc-700">
                Space Complexity
              </label>
              <input
                id="p-sc"
                type="text"
                value={form.spaceComplexity}
                onChange={(e) => setForm({ ...form, spaceComplexity: e.target.value })}
                placeholder="O(1)"
                className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm font-mono text-zinc-900 placeholder:text-zinc-400 focus:border-emerald-600 focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-zinc-700">Confidence (0–5)</span>
              <div className="flex items-center gap-1 pt-0.5">
                {[1, 2, 3, 4, 5].map((level) => (
                  <button
                    key={level}
                    type="button"
                    onClick={() =>
                      setForm({
                        ...form,
                        confidence: (form.confidence === level ? 0 : level) as DSAProblem['confidence'],
                      })
                    }
                    className={`h-9 flex-1 rounded-md border text-xs font-mono font-medium transition active:scale-[0.96] ${
                      form.confidence >= level
                        ? 'border-emerald-600 bg-emerald-600 text-white'
                        : 'border-zinc-200 bg-zinc-50 text-zinc-500 hover:border-zinc-300'
                    }`}
                  >
                    {level}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Active Recall Notes */}
          <div className="space-y-4 border-t border-zinc-100 pt-5">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="p-hint" className="text-xs font-medium text-zinc-700">
                Key Hint (shown before reveal in Revision Mode)
              </label>
              <textarea
                id="p-hint"
                rows={2}
                value={form.hint}
                onChange={(e) => setForm({ ...form, hint: e.target.value })}
                placeholder="What one question unlocks this pattern?"
                className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-emerald-600 focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="p-approach" className="text-xs font-medium text-zinc-700">
                Approach / Intuition
              </label>
              <textarea
                id="p-approach"
                rows={3}
                value={form.approach}
                onChange={(e) => setForm({ ...form, approach: e.target.value })}
                placeholder="Explain the core idea clearly in your own words."
                className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-emerald-600 focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="p-mistakes" className="text-xs font-medium text-zinc-700">
                Common Mistakes / Edge Cases
              </label>
              <textarea
                id="p-mistakes"
                rows={2}
                value={form.mistakes}
                onChange={(e) => setForm({ ...form, mistakes: e.target.value })}
                placeholder="Overflow, empty array, duplicate elements, off-by-one..."
                className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-emerald-600 focus:outline-none"
              />
            </div>
          </div>

          {/* Code Snippet */}
          <div className="space-y-2 border-t border-zinc-100 pt-5">
            <div className="flex items-center justify-between">
              <label htmlFor="p-code" className="text-xs font-medium text-zinc-700">
                Reference Code Snippet
              </label>
              <div className="flex rounded-lg border border-zinc-200 bg-zinc-50 p-0.5">
                {(Object.keys(LANGUAGE_LABELS) as LanguageKey[]).map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => setForm({ ...form, codeLanguage: lang })}
                    className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
                      form.codeLanguage === lang
                        ? 'bg-white text-zinc-900 shadow-sm'
                        : 'text-zinc-500 hover:text-zinc-800'
                    }`}
                  >
                    {LANGUAGE_LABELS[lang]}
                  </button>
                ))}
              </div>
            </div>
            <textarea
              id="p-code"
              rows={8}
              spellCheck={false}
              value={form.codeSnippet}
              onChange={(e) => setForm({ ...form, codeSnippet: e.target.value })}
              placeholder="// Paste your clean solution here"
              className="w-full rounded-lg border border-zinc-300 bg-zinc-950 px-3.5 py-3 text-xs font-mono leading-relaxed text-zinc-100 placeholder:text-zinc-500 focus:border-emerald-500 focus:outline-none"
            />
          </div>

          {/* Revision History */}
          {problem && problem.revisionHistory.length > 0 && (
            <div className="border-t border-zinc-100 pt-5">
              <h3 className="text-xs font-medium text-zinc-700 mb-2">
                Revision History ({problem.revisionHistory.length})
              </h3>
              <div className="divide-y divide-zinc-100 rounded-lg border border-zinc-200">
                {problem.revisionHistory.slice(0, 6).map((entry, idx) => (
                  <div key={`${entry.date}-${idx}`} className="flex items-center justify-between px-3 py-2 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-zinc-500">{formatShortDate(entry.date)}</span>
                      <span
                        className={`rounded px-1.5 py-0.5 font-medium capitalize ${
                          entry.grade === 'forgot'
                            ? 'bg-rose-50 text-rose-700'
                            : entry.grade === 'hard'
                            ? 'bg-amber-50 text-amber-800'
                            : 'bg-emerald-50 text-emerald-700'
                        }`}
                      >
                        {entry.grade}
                      </span>
                      {entry.note && <span className="text-zinc-600 truncate max-w-[260px]">{entry.note}</span>}
                    </div>
                    <span className="font-mono text-zinc-500">+{entry.intervalDays}d</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Footer actions */}
          <div className="sticky bottom-0 -mx-6 -mb-6 flex items-center justify-between border-t border-zinc-200 bg-white/95 px-6 py-4 backdrop-blur">
            <div>
              {problem && onDelete && (
                confirmDelete ? (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onDelete(problem.id);
                        onClose();
                      }}
                      className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-rose-700 active:scale-[0.98] transition"
                    >
                      Confirm Delete
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(false)}
                      className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-zinc-600 hover:bg-zinc-100"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(true)}
                    className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50 active:scale-[0.98] transition"
                  >
                    <Trash className="size-4" />
                    Delete
                  </button>
                )
              )}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-zinc-200 px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50 active:scale-[0.98] transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 active:scale-[0.98] transition"
              >
                <CheckCircle className="size-4" />
                {problem ? 'Save Changes' : 'Add Problem'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
