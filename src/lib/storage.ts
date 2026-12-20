import type { DSAProblem } from '../types';

const STORAGE_KEY = 'dsa_desk_problems_v2';

export function loadProblems(): DSAProblem[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed as DSAProblem[];
  } catch {
    return [];
  }
}

export function saveProblems(problems: DSAProblem[]): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(problems));
    return true;
  } catch {
    return false;
  }
}

export function exportProblemsJSON(problems: DSAProblem[]): void {
  const payload = {
    app: 'dsa-desk',
    version: 1,
    exportedAt: new Date().toISOString(),
    count: problems.length,
    problems,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `dsa-desk-backup-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function parseImportedJSON(text: string): { problems?: DSAProblem[]; error?: string } {
  try {
    const parsed = JSON.parse(text);
    const list = Array.isArray(parsed) ? parsed : parsed?.problems;
    if (!Array.isArray(list)) {
      return { error: 'Invalid backup file: expected a JSON array of problems.' };
    }
    const valid = list.every(
      (item) =>
        item &&
        typeof item === 'object' &&
        typeof item.id === 'string' &&
        typeof item.title === 'string' &&
        typeof item.topic === 'string' &&
        typeof item.difficulty === 'string'
    );
    if (!valid) {
      return { error: 'Backup entries are missing required fields (id, title, topic, difficulty).' };
    }
    return { problems: list as DSAProblem[] };
  } catch {
    return { error: 'Could not parse JSON file. Make sure it is a valid DSA Desk export.' };
  }
}
