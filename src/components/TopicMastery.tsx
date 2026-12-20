import { useMemo } from 'react';
import type { DSAProblem } from '../types';
import {
  addDaysISO,
  formatDayLabel,
  formatShortDate,
  getTodayISO,
} from '../lib/spacedRepetition';

interface TopicMasteryProps {
  problems: DSAProblem[];
  selectedTopic: string;
  onSelectTopic: (topic: string) => void;
}

export function TopicMastery({ problems, selectedTopic, onSelectTopic }: TopicMasteryProps) {
  const todayISO = getTodayISO();

  const topicStats = useMemo(() => {
    const map = new Map<string, { total: number; solved: number; mastered: number; due: number }>();
    for (const p of problems) {
      const entry = map.get(p.topic) ?? { total: 0, solved: 0, mastered: 0, due: 0 };
      entry.total += 1;
      if (p.status !== 'todo') entry.solved += 1;
      if (p.status === 'mastered') entry.mastered += 1;
      if (
        p.status !== 'todo' &&
        ((p.nextRevisionDate && p.nextRevisionDate <= todayISO) ||
          (!p.nextRevisionDate && p.status === 'needs_revision'))
      ) {
        entry.due += 1;
      }
      map.set(p.topic, entry);
    }
    return Array.from(map.entries()).sort((a, b) => b[1].total - a[1].total);
  }, [problems, todayISO]);

  const forecast = useMemo(() => {
    const days = Array.from({ length: 7 }, (_, i) => addDaysISO(todayISO, i));
    return days.map((iso, index) => {
      const count = problems.filter((p) => {
        if (p.status === 'todo' || !p.nextRevisionDate) return false;
        if (index === 0) return p.nextRevisionDate <= iso;
        return p.nextRevisionDate === iso;
      }).length;
      return { iso, label: formatDayLabel(iso, todayISO), date: formatShortDate(iso), count };
    });
  }, [problems, todayISO]);

  const maxForecast = Math.max(1, ...forecast.map((d) => d.count));

  return (
    <aside className="space-y-8">
      {/* 7-Day Revision Forecast */}
      <section className="space-y-3">
        <div className="flex items-baseline justify-between">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
            7-Day Revision Queue
          </h2>
          <span className="text-[11px] font-mono text-zinc-500 tabular-nums">
            {forecast.reduce((acc, d) => acc + d.count, 0)} scheduled
          </span>
        </div>

        <div className="grid grid-cols-7 gap-1.5 rounded-xl border border-zinc-200 bg-white p-3">
          {forecast.map((day, idx) => {
            const heightPct = day.count === 0 ? 8 : Math.max(18, Math.round((day.count / maxForecast) * 100));
            return (
              <div key={day.iso} className="flex flex-col items-center gap-1.5" title={`${day.date}: ${day.count} due`}>
                <span className="text-[11px] font-mono font-medium text-zinc-700 tabular-nums">
                  {day.count}
                </span>
                <div className="flex h-16 w-full items-end rounded-md bg-zinc-100 p-0.5">
                  <div
                    className={`w-full rounded-sm transition-all duration-300 ${
                      day.count === 0
                        ? 'bg-zinc-200'
                        : idx === 0
                        ? 'bg-amber-500'
                        : 'bg-emerald-600'
                    }`}
                    style={{ height: `${heightPct}%` }}
                  />
                </div>
                <span
                  className={`text-[10px] font-medium ${
                    idx === 0 ? 'text-zinc-900' : 'text-zinc-500'
                  }`}
                >
                  {day.label}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Topic Breakdown */}
      <section className="space-y-3">
        <div className="flex items-baseline justify-between">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
            Topic Mastery
          </h2>
          {selectedTopic !== 'all' && (
            <button
              type="button"
              onClick={() => onSelectTopic('all')}
              className="text-xs font-medium text-emerald-700 hover:text-emerald-800"
            >
              Show all
            </button>
          )}
        </div>

        <div className="divide-y divide-zinc-200/80 border-t border-b border-zinc-200">
          {topicStats.length === 0 ? (
            <p className="py-6 text-center text-xs text-zinc-500">
              Topic breakdown will appear as you add problems.
            </p>
          ) : (
            topicStats.map(([topic, stat]) => {
            const pct = stat.total > 0 ? Math.round((stat.solved / stat.total) * 100) : 0;
            const isSelected = selectedTopic === topic;
            return (
              <button
                key={topic}
                type="button"
                onClick={() => onSelectTopic(isSelected ? 'all' : topic)}
                className={`w-full py-2.5 text-left transition ${
                  isSelected ? 'bg-emerald-50/60 px-2.5 -mx-2.5 rounded-lg' : 'hover:bg-zinc-100/70'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className={`font-medium truncate ${isSelected ? 'text-emerald-900' : 'text-zinc-800'}`}>
                    {topic}
                  </span>
                  <div className="flex items-center gap-2 shrink-0 font-mono tabular-nums">
                    {stat.due > 0 && (
                      <span className="rounded bg-amber-50 px-1.5 py-0.5 text-[10px] font-medium text-amber-800 border border-amber-200/70">
                        {stat.due} due
                      </span>
                    )}
                    <span className="text-zinc-500">
                      {stat.solved}/{stat.total}
                    </span>
                  </div>
                </div>
                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-zinc-200/80">
                  <div
                    className="h-full rounded-full bg-emerald-600 transition-all duration-300"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </button>
            );
          })
          )}
        </div>
      </section>
    </aside>
  );
}
