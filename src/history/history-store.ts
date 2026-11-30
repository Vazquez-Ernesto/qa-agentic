import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

export const DEFAULT_HISTORY_PATH = '.qa-history/history.db';

export interface RunRecord {
  id: string;
  target: string;
  startedAt: string;
}

export interface TestResultRecord {
  runId: string;
  testId: string;
  title: string;
  status: string;
  durationMs: number;
  error?: string;
  attachments: string[];
}

const SCHEMA = `
CREATE TABLE IF NOT EXISTS runs (
  id TEXT PRIMARY KEY,
  target TEXT NOT NULL,
  started_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS results (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  run_id TEXT NOT NULL REFERENCES runs(id),
  test_id TEXT NOT NULL,
  title TEXT NOT NULL,
  status TEXT NOT NULL,
  duration_ms INTEGER NOT NULL,
  error TEXT,
  attachments TEXT NOT NULL,
  recorded_at TEXT NOT NULL
);`;

export class HistoryStore {
  private readonly db: DatabaseSync;

  constructor(path: string = DEFAULT_HISTORY_PATH) {
    if (path !== ':memory:') mkdirSync(dirname(path), { recursive: true });
    this.db = new DatabaseSync(path);
    this.db.exec('PRAGMA busy_timeout = 5000;');
    this.db.exec('PRAGMA journal_mode = WAL;');
    this.db.exec(SCHEMA);
  }

  startRun(run: RunRecord): void {
    this.db
      .prepare('INSERT INTO runs (id, target, started_at) VALUES (?, ?, ?)')
      .run(run.id, run.target, run.startedAt);
  }

  recordResult(result: TestResultRecord): void {
    this.db
      .prepare(
        `INSERT INTO results (run_id, test_id, title, status, duration_ms, error, attachments, recorded_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(
        result.runId, result.testId, result.title, result.status, result.durationMs,
        result.error ?? null, JSON.stringify(result.attachments), new Date().toISOString(),
      );
  }

  listRuns(limit = 10): RunRecord[] {
    const rows = this.db
      .prepare('SELECT id, target, started_at FROM runs ORDER BY started_at DESC LIMIT ?')
      .all(limit) as { id: string; target: string; started_at: string }[];
    return rows.map((r) => ({ id: r.id, target: r.target, startedAt: r.started_at }));
  }

  resultsFor(runId: string): TestResultRecord[] {
    const rows = this.db
      .prepare('SELECT * FROM results WHERE run_id = ? ORDER BY id')
      .all(runId) as Record<string, unknown>[];
    return rows.map(toResultRecord);
  }

  close(): void {
    this.db.close();
  }
}

function toResultRecord(row: Record<string, unknown>): TestResultRecord {
  return {
    runId: String(row.run_id),
    testId: String(row.test_id),
    title: String(row.title),
    status: String(row.status),
    durationMs: Number(row.duration_ms),
    error: row.error === null ? undefined : String(row.error),
    attachments: JSON.parse(String(row.attachments)) as string[],
  };
}
