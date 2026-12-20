import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Plus,
  MagnifyingGlass,
  Play,
  CheckCircle,
  Circle,
  Trash,
  DownloadSimple,
  UploadSimple,
  ArrowSquareOut,
  ArrowsClockwise,
  SlidersHorizontal,
} from '@phosphor-icons/react';
import {
  type DSAProblem,
  type Difficulty,
  type FilterStatus,
  type ReviewGrade,
  type SortOption,
  DIFFICULTY_RANK,
  STATUS_LABELS,
  TOPICS,
} from './types';
import {
  addDaysISO,
  applyRevisionGrade,
  diffDaysFromToday,
  formatRelativeDue,
  getTodayISO,
  isDueForRevision,
} from './lib/spacedRepetition';
import {
  exportProblemsJSON,
  loadProblems,
  parseImportedJSON,
  saveProblems,
} from './lib/storage';
import { ProblemModal } from './components/ProblemModal';
import { RevisionModal } from './components/RevisionModal';
import { TopicMastery } from './components/TopicMastery';

export function App() {
  const [problems, setProblems] = useState<DSAProblem[]>(() => loadProblems());
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('all');
  const [selectedTopic, setSelectedTopic] = useState<string>('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState<'all' | Difficulty>('all');
  const [sortBy, setSortBy] = useState<SortOption>('due');

  const [editorOpen, setEditorOpen] = useState(false);
  const [editingProblem, setEditingProblem] = useState<DSAProblem | null>(null);
  const [revisionOpen, setRevisionOpen] = useState(false);
  const [notice, setNotice] = useState<{ type: 'ok' | 'error'; text: string } | null>(null);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const todayISO = getTodayISO();

  useEffect(() => {
    const ok = saveProblems(problems);
    if (!ok) {
      setNotice({ type: 'error', text: 'Could not save to localStorage (storage may be full).' });
    }
  }, [problems]);

  useEffect(() => {
    if (!notice) return;
    const t = window.setTimeout(() => setNotice(null), 3500);
    return () => window.clearTimeout(t);
  }, [notice]);

  const dueQueue = useMemo(() => {
    return problems
      .filter((p) => isDueForRevision(p, todayISO))
      .sort((a, b) => {
        const da = a.nextRevisionDate ?? '0000-00-00';
        const db = b.nextRevisionDate ?? '0000-00-00';
        return da.localeCompare(db);
      });
  }, [problems, todayISO]);

  const metrics = useMemo(() => {
    const total = problems.length;
    const solved = problems.filter((p) => p.status !== 'todo').length;
    const mastered = problems.filter((p) => p.status === 'mastered').length;
    const needsRevision = problems.filter((p) => p.status === 'needs_revision').length;
    const totalRevisions = problems.reduce((acc, p) => acc + p.revisionHistory.length, 0);
    return { total, solved, mastered, needsRevision, dueToday: dueQueue.length, totalRevisions };
  }, [problems, dueQueue.length]);

  const filteredProblems = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = problems.filter((p) => {
      if (filterStatus === 'due' && !isDueForRevision(p, todayISO)) return false;
      if (filterStatus !== 'all' && filterStatus !== 'due' && p.status !== filterStatus) return false;
      if (selectedTopic !== 'all' && p.topic !== selectedTopic) return false;
      if (selectedDifficulty !== 'all' && p.difficulty !== selectedDifficulty) return false;
      if (q) {
        const hay = `${p.title} ${p.topic} ${p.pattern} ${p.hint} ${p.mistakes}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      switch (sortBy) {
        case 'due': {
          const da = isDueForRevision(a, todayISO) ? 0 : a.status === 'todo' ? 2 : 1;
          const db = isDueForRevision(b, todayISO) ? 0 : b.status === 'todo' ? 2 : 1;
          if (da !== db) return da - db;
          const dateA = a.nextRevisionDate ?? '9999-99-99';
          const dateB = b.nextRevisionDate ?? '9999-99-99';
          return dateA.localeCompare(dateB);
        }
        case 'difficulty':
          return DIFFICULTY_RANK[b.difficulty] - DIFFICULTY_RANK[a.difficulty];
        case 'topic':
          return a.topic.localeCompare(b.topic) || a.title.localeCompare(b.title);
        case 'confidence':
          return a.confidence - b.confidence;
        case 'updated':
        default:
          return b.updatedAt.localeCompare(a.updatedAt);
      }
    });
  }, [problems, search, filterStatus, selectedTopic, selectedDifficulty, sortBy, todayISO]);

  const handleSaveProblem = (saved: DSAProblem) => {
    setProblems((prev) => {
      const exists = prev.some((p) => p.id === saved.id);
      if (exists) return prev.map((p) => (p.id === saved.id ? saved : p));
      return [saved, ...prev];
    });
    setNotice({ type: 'ok', text: `Saved "${saved.title}".` });
  };

  const handleDeleteProblem = (id: string) => {
    setProblems((prev) => prev.filter((p) => p.id !== id));
    setNotice({ type: 'ok', text: 'Problem removed from tracker.' });
  };

  const handleQuickToggleSolved = (problem: DSAProblem) => {
    const today = getTodayISO();
    setProblems((prev) =>
      prev.map((p) => {
        if (p.id !== problem.id) return p;
        if (p.status === 'todo') {
          return {
            ...p,
            status: 'solved',
            stage: 1,
            intervalDays: 1,
            confidence: p.confidence || 3,
            nextRevisionDate: addDaysISO(today, 1),
            updatedAt: new Date().toISOString(),
          };
        }
        return {
          ...p,
          status: 'todo',
          stage: 0,
          intervalDays: 0,
          nextRevisionDate: null,
          updatedAt: new Date().toISOString(),
        };
      })
    );
  };

  const handleMarkNeedsRevisionNow = (problem: DSAProblem) => {
    setProblems((prev) =>
      prev.map((p) =>
        p.id === problem.id
          ? {
              ...p,
              status: 'needs_revision',
              nextRevisionDate: todayISO,
              updatedAt: new Date().toISOString(),
            }
          : p
      )
    );
    setNotice({ type: 'ok', text: `"${problem.title}" added to today's revision queue.` });
  };

  const handleRevisionGrade = (problemId: string, grade: ReviewGrade, note?: string) => {
    setProblems((prev) =>
      prev.map((p) => (p.id === problemId ? applyRevisionGrade(p, grade, note, todayISO) : p))
    );
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const text = await file.text();
    const result = parseImportedJSON(text);
    if (result.error || !result.problems) {
      setNotice({ type: 'error', text: result.error ?? 'Failed to import backup.' });
      return;
    }
    setProblems(result.problems);
    setNotice({ type: 'ok', text: `Imported ${result.problems.length} problems.` });
  };

  const handleClearAll = () => {
    setProblems([]);
    setShowResetConfirm(false);
    setSelectedTopic('all');
    setFilterStatus('all');
    setSelectedDifficulty('all');
    setSearch('');
    setNotice({ type: 'ok', text: 'Cleared all problems.' });
  };

  const solvedPct = metrics.total > 0 ? Math.round((metrics.solved / metrics.total) * 100) : 0;

  return (
    <div className="min-h-[100svh] bg-[#f8f9fa] text-zinc-900">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-zinc-200 bg-[#f8f9fa]/90 backdrop-blur">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex size-8 items-center justify-center rounded-lg bg-zinc-900 text-white font-mono text-xs font-semibold">
              &lt;/&gt;
            </div>
            <div>
              <h1 className="text-base font-semibold tracking-tight leading-none text-zinc-900">
                DSA Desk
              </h1>
              <p className="mt-1 text-[11px] font-mono text-zinc-500 leading-none">
                Tracker &amp; Spaced Repetition
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => exportProblemsJSON(problems)}
              title="Export backup JSON"
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-50 active:scale-[0.98] transition"
            >
              <DownloadSimple className="size-3.5" />
              <span className="hidden sm:inline">Export</span>
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              title="Import backup JSON"
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-50 active:scale-[0.98] transition"
            >
              <UploadSimple className="size-3.5" />
              <span className="hidden sm:inline">Import</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              className="hidden"
              onChange={handleImportFile}
            />
            <button
              type="button"
              onClick={() => {
                setEditingProblem(null);
                setEditorOpen(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-zinc-800 active:scale-[0.98] transition"
            >
              <Plus className="size-3.5" weight="bold" />
              Add Problem
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6 lg:px-8">
        {/* Status Banner */}
        {notice && (
          <div
            role="status"
            className={`mb-6 flex items-center justify-between rounded-xl border px-4 py-2.5 text-sm animate-panel-in ${
              notice.type === 'error'
                ? 'border-rose-200 bg-rose-50 text-rose-800'
                : 'border-emerald-200 bg-emerald-50 text-emerald-900'
            }`}
          >
            <span>{notice.text}</span>
            <button
              type="button"
              onClick={() => setNotice(null)}
              className="text-xs font-medium underline underline-offset-2 opacity-75 hover:opacity-100"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Asymmetric Split Overview */}
        <section className="mb-8 grid grid-cols-1 gap-6 border-b border-zinc-200 pb-8 lg:grid-cols-[1.6fr_1fr] lg:items-end">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1.5 rounded-md border border-zinc-200 bg-white px-2.5 py-1 text-[11px] font-mono text-zinc-600">
                1d → 3d → 7d → 14d → 30d → 60d
              </span>
              <span className="text-xs text-zinc-500">Local-first browser storage</span>
            </div>

            <div className="flex flex-wrap items-baseline gap-x-8 gap-y-3 pt-1">
              <div>
                <p className="text-xs font-medium text-zinc-500">Progress</p>
                <p className="mt-1 text-3xl font-semibold tracking-tight font-mono tabular-nums text-zinc-900">
                  {metrics.solved}
                  <span className="text-lg font-normal text-zinc-400">/{metrics.total}</span>
                </p>
                <p className="mt-0.5 text-xs text-zinc-500 font-mono tabular-nums">
                  {solvedPct}% solved
                </p>
              </div>

              <div>
                <p className="text-xs font-medium text-zinc-500">Due Today</p>
                <p
                  className={`mt-1 text-3xl font-semibold tracking-tight font-mono tabular-nums ${
                    metrics.dueToday > 0 ? 'text-amber-700' : 'text-zinc-900'
                  }`}
                >
                  {metrics.dueToday}
                </p>
                <p className="mt-0.5 text-xs text-zinc-500">Ready to recall</p>
              </div>

              <div>
                <p className="text-xs font-medium text-zinc-500">Mastered</p>
                <p className="mt-1 text-3xl font-semibold tracking-tight font-mono tabular-nums text-emerald-700">
                  {metrics.mastered}
                </p>
                <p className="mt-0.5 text-xs text-zinc-500">Long interval</p>
              </div>

              <div>
                <p className="text-xs font-medium text-zinc-500">Reviews Logged</p>
                <p className="mt-1 text-3xl font-semibold tracking-tight font-mono tabular-nums text-zinc-900">
                  {metrics.totalRevisions}
                </p>
                <p className="mt-0.5 text-xs text-zinc-500">Active recalls</p>
              </div>
            </div>
          </div>

          {/* Revision Launch Panel */}
          <div className="rounded-2xl border border-zinc-200 bg-white p-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-sm font-semibold text-zinc-900">Today&apos;s Revision Session</h2>
                <p className="mt-1 text-xs leading-relaxed text-zinc-600">
                  {dueQueue.length > 0
                    ? `${dueQueue.length} ${dueQueue.length === 1 ? 'problem is' : 'problems are'} due. Recall pattern, complexity, and edge cases before checking code.`
                    : 'Zero reviews due right now. Mark a problem solved or click "Revise" on any row to schedule it.'}
                </p>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setRevisionOpen(true)}
                className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-medium text-white hover:bg-emerald-700 active:scale-[0.98] transition"
              >
                <Play className="size-3.5" weight="fill" />
                {dueQueue.length > 0 ? `Start Revision (${dueQueue.length})` : 'Open Revision Mode'}
              </button>
              {dueQueue.length > 0 && (
                <button
                  type="button"
                  onClick={() => setFilterStatus(filterStatus === 'due' ? 'all' : 'due')}
                  className={`rounded-lg border px-3 py-2 text-xs font-medium transition active:scale-[0.98] ${
                    filterStatus === 'due'
                      ? 'border-amber-300 bg-amber-50 text-amber-900'
                      : 'border-zinc-200 bg-zinc-50 text-zinc-700 hover:bg-zinc-100'
                  }`}
                >
                  {filterStatus === 'due' ? 'Showing Due Only' : 'Filter Due'}
                </button>
              )}
            </div>
          </div>
        </section>

        {/* Main Asymmetric Content Grid */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,2.2fr)_minmax(280px,1fr)]">
          {/* Left: Problem Tracker */}
          <section className="min-w-0 space-y-4">
            {/* Search & Filters */}
            <div className="space-y-3">
              <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
                <div className="relative flex-1">
                  <MagnifyingGlass className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-zinc-400" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search title, pattern, hint, or mistake..."
                    className="w-full rounded-lg border border-zinc-300 bg-white py-2 pl-9 pr-3 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-emerald-600 focus:outline-none"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <select
                    aria-label="Filter by topic"
                    value={selectedTopic}
                    onChange={(e) => setSelectedTopic(e.target.value)}
                    className="rounded-lg border border-zinc-300 bg-white px-2.5 py-2 text-xs font-medium text-zinc-700 focus:border-emerald-600 focus:outline-none"
                  >
                    <option value="all">All Topics</option>
                    {TOPICS.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>

                  <select
                    aria-label="Filter by difficulty"
                    value={selectedDifficulty}
                    onChange={(e) => setSelectedDifficulty(e.target.value as 'all' | Difficulty)}
                    className="rounded-lg border border-zinc-300 bg-white px-2.5 py-2 text-xs font-medium text-zinc-700 focus:border-emerald-600 focus:outline-none"
                  >
                    <option value="all">All Levels</option>
                    <option value="Easy">Easy</option>
                    <option value="Medium">Medium</option>
                    <option value="Hard">Hard</option>
                  </select>

                  <div className="hidden items-center gap-1.5 sm:flex">
                    <SlidersHorizontal className="size-3.5 text-zinc-400" />
                    <select
                      aria-label="Sort problems"
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value as SortOption)}
                      className="rounded-lg border border-zinc-300 bg-white px-2.5 py-2 text-xs font-medium text-zinc-700 focus:border-emerald-600 focus:outline-none"
                    >
                      <option value="due">Sort: Due Soon</option>
                      <option value="difficulty">Sort: Difficulty</option>
                      <option value="topic">Sort: Topic</option>
                      <option value="confidence">Sort: Lowest Confidence</option>
                      <option value="updated">Sort: Recently Updated</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Status Filter Tabs */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200 pb-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  {(
                    [
                      ['all', `All (${metrics.total})`],
                      ['due', `Due (${metrics.dueToday})`],
                      ['todo', `To Do (${metrics.total - metrics.solved})`],
                      ['needs_revision', `Needs Revision (${metrics.needsRevision})`],
                      ['solved', 'Solved'],
                      ['mastered', `Mastered (${metrics.mastered})`],
                    ] as [FilterStatus, string][]
                  ).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setFilterStatus(key)}
                      className={`rounded-md px-2.5 py-1 text-xs font-medium transition active:scale-[0.98] ${
                        filterStatus === key
                          ? 'bg-zinc-900 text-white'
                          : 'text-zinc-600 hover:bg-zinc-200/70 hover:text-zinc-900'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <span className="text-[11px] font-mono text-zinc-500 tabular-nums">
                  {filteredProblems.length} shown
                </span>
              </div>
            </div>

            {/* Problems List */}
            {problems.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-zinc-300 bg-white px-6 py-16 text-center">
                <div className="mx-auto mb-3 flex size-10 items-center justify-center rounded-xl bg-zinc-100 text-zinc-700 font-mono text-sm font-semibold">
                  +
                </div>
                <p className="text-base font-semibold text-zinc-900">Your tracker is empty</p>
                <p className="mx-auto mt-1 max-w-sm text-xs leading-relaxed text-zinc-500">
                  Add only the DSA problems you are actually solving. Save your hint, approach, common mistake, and C++/JS/Python code for spaced repetition revision.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setEditingProblem(null);
                    setEditorOpen(true);
                  }}
                  className="mt-5 inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 px-4 py-2 text-xs font-medium text-white hover:bg-zinc-800 active:scale-[0.98] transition"
                >
                  <Plus className="size-3.5" weight="bold" />
                  Add Your First Problem
                </button>
              </div>
            ) : filteredProblems.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-zinc-300 bg-white px-6 py-14 text-center">
                <p className="text-sm font-medium text-zinc-800">No problems match your filters</p>
                <p className="mt-1 text-xs text-zinc-500">
                  Try clearing search/filters, or add a new problem to track.
                </p>
                <div className="mt-4 flex items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSearch('');
                      setFilterStatus('all');
                      setSelectedTopic('all');
                      setSelectedDifficulty('all');
                    }}
                    className="rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
                  >
                    Clear filters
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingProblem(null);
                      setEditorOpen(true);
                    }}
                    className="rounded-lg bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-zinc-800"
                  >
                    Add Problem
                  </button>
                </div>
              </div>
            ) : (
              <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white">
                <div className="divide-y divide-zinc-200/80">
                  {filteredProblems.map((p) => {
                    const due = isDueForRevision(p, todayISO);
                    const diffDays = diffDaysFromToday(p.nextRevisionDate, todayISO);
                    const isOverdue = diffDays !== null && diffDays < 0;

                    return (
                      <div
                        key={p.id}
                        className="group flex flex-col gap-3 px-4 py-3.5 hover:bg-zinc-50/80 transition sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="flex min-w-0 items-start gap-3">
                          <button
                            type="button"
                            onClick={() => handleQuickToggleSolved(p)}
                            aria-label={p.status === 'todo' ? `Mark ${p.title} solved` : `Mark ${p.title} to do`}
                            className="mt-0.5 shrink-0 text-zinc-400 hover:text-emerald-600 active:scale-[0.92] transition"
                          >
                            {p.status === 'todo' ? (
                              <Circle className="size-5" />
                            ) : (
                              <CheckCircle
                                className={`size-5 ${
                                  p.status === 'mastered'
                                    ? 'text-emerald-600'
                                    : p.status === 'needs_revision'
                                    ? 'text-amber-600'
                                    : 'text-emerald-600/80'
                                }`}
                                weight="fill"
                              />
                            )}
                          </button>

                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingProblem(p);
                                  setEditorOpen(true);
                                }}
                                className="text-left text-sm font-medium text-zinc-900 hover:text-emerald-700 hover:underline underline-offset-2 transition truncate"
                              >
                                {p.title}
                              </button>
                              {p.platformUrl && (
                                <a
                                  href={p.platformUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  aria-label={`Open ${p.title} link`}
                                  className="text-zinc-400 hover:text-zinc-700 transition"
                                >
                                  <ArrowSquareOut className="size-3.5" />
                                </a>
                              )}
                            </div>

                            <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] text-zinc-500">
                              <span>{p.topic}</span>
                              <span className="text-zinc-300">/</span>
                              <span className="text-zinc-600">{p.pattern}</span>
                              {p.timeComplexity && (
                                <>
                                  <span className="text-zinc-300">/</span>
                                  <span className="font-mono">{p.timeComplexity}</span>
                                </>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="flex shrink-0 flex-wrap items-center gap-2 pl-8 sm:pl-0">
                          <span
                            className={`rounded-md px-2 py-0.5 text-[11px] font-medium ${
                              p.difficulty === 'Easy'
                                ? 'bg-emerald-50 text-emerald-700'
                                : p.difficulty === 'Medium'
                                ? 'bg-amber-50 text-amber-800'
                                : 'bg-rose-50 text-rose-700'
                            }`}
                          >
                            {p.difficulty}
                          </span>

                          {p.status !== 'todo' && (
                            <span
                              className={`rounded-md px-2 py-0.5 text-[11px] font-mono tabular-nums ${
                                isOverdue
                                  ? 'bg-rose-50 text-rose-700 border border-rose-200/70'
                                  : due
                                  ? 'bg-amber-50 text-amber-800 border border-amber-200/70'
                                  : 'bg-zinc-100 text-zinc-600'
                              }`}
                            >
                              {formatRelativeDue(p.nextRevisionDate, todayISO)}
                            </span>
                          )}

                          {p.status === 'todo' && (
                            <span className="rounded-md bg-zinc-100 px-2 py-0.5 text-[11px] font-medium text-zinc-600">
                              {STATUS_LABELS[p.status]}
                            </span>
                          )}

                          <button
                            type="button"
                            onClick={() => handleMarkNeedsRevisionNow(p)}
                            title="Add to today's revision queue"
                            className="inline-flex items-center gap-1 rounded-md border border-zinc-200 px-2 py-1 text-[11px] font-medium text-zinc-600 hover:border-amber-300 hover:bg-amber-50 hover:text-amber-900 active:scale-[0.96] transition"
                          >
                            <ArrowsClockwise className="size-3" />
                            Revise
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Footer utilities */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 text-xs text-zinc-500">
              <p>Click any problem title to edit notes, edge cases, complexity, and C++/JS/Python code.</p>
              {problems.length > 0 && (
                showResetConfirm ? (
                  <div className="flex items-center gap-2">
                    <span className="text-zinc-700">Delete all saved problems?</span>
                    <button
                      type="button"
                      onClick={handleClearAll}
                      className="rounded-md bg-rose-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-rose-700"
                    >
                      Yes, clear
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowResetConfirm(false)}
                      className="rounded-md px-2 py-1 text-xs font-medium text-zinc-600 hover:bg-zinc-200/70"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowResetConfirm(true)}
                    className="inline-flex items-center gap-1 text-xs text-zinc-500 hover:text-rose-700"
                  >
                    <Trash className="size-3.5" />
                    Clear all
                  </button>
                )
              )}
            </div>
          </section>

          {/* Right: Mastery & Schedule */}
          <TopicMastery
            problems={problems}
            selectedTopic={selectedTopic}
            onSelectTopic={setSelectedTopic}
          />
        </div>
      </main>

      {/* Modals */}
      <ProblemModal
        open={editorOpen}
        problem={editingProblem}
        onClose={() => setEditorOpen(false)}
        onSave={handleSaveProblem}
        onDelete={handleDeleteProblem}
      />

      <RevisionModal
        open={revisionOpen}
        queue={dueQueue}
        onClose={() => setRevisionOpen(false)}
        onGrade={handleRevisionGrade}
      />
    </div>
  );
}

export default App;
