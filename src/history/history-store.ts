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
);
CREATE TABLE IF NOT EXISTS findings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  run_id TEXT NOT NULL REFERENCES runs(id),
  test_title TEXT NOT NULL,
  check_id TEXT NOT NULL,
  description TEXT NOT NULL,
  expected TEXT NOT NULL,
  actual TEXT NOT NULL,
  evidence TEXT NOT NULL,
  draft_path TEXT NOT NULL,
  recorded_at TEXT NOT NULL
);`;

export interface FindingRecord {
  runId: string;
  testTitle: string;
  checkId: string;
  description: string;
  expected: string;
  actual: string;
  evidence: string[];
  draftPath: string;
}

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

  /** Results of the last `runLimit` runs, oldest run first and in recording order inside each run. */
  recentResults(runLimit: number): TestResultRecord[] {
    const rows = this.db
      .prepare(
        `SELECT r.* FROM results r
         JOIN (SELECT id, started_at FROM runs ORDER BY started_at DESC LIMIT ?) recent ON r.run_id = recent.id
         ORDER BY recent.started_at, r.id`,
      )
      .all(runLimit) as Record<string, unknown>[];
    return rows.map(toResultRecord);
  }

  recordFinding(finding: FindingRecord): void {
    this.db
      .prepare(
        `INSERT INTO findings (run_id, test_title, check_id, description, expected, actual, evidence, draft_path, recorded_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(
        finding.runId, finding.testTitle, finding.checkId, finding.description, finding.expected,
        finding.actual, JSON.stringify(finding.evidence), finding.draftPath, new Date().toISOString(),
      );
  }

  findingsFor(runId: string): FindingRecord[] {
    const rows = this.db
      .prepare('SELECT * FROM findings WHERE run_id = ? ORDER BY id')
      .all(runId) as Record<string, unknown>[];
    return rows.map(toFindingRecord);
  }

  close(): void {
    this.db.close();
  }
}

function toFindingRecord(row: Record<string, unknown>): FindingRecord {
  return {
    runId: String(row.run_id),
    testTitle: String(row.test_title),
    checkId: String(row.check_id),
    description: String(row.description),
    expected: String(row.expected),
    actual: String(row.actual),
    evidence: JSON.parse(String(row.evidence)) as string[],
    draftPath: String(row.draft_path),
  };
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
