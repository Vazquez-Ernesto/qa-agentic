import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { HistoryStore } from '../history/history-store.ts';
import { buildDashboardData } from '../reporting/dashboard-data.ts';

const DEFAULT_OUTPUT = 'dashboard/public/data/history.json';
const output = process.argv[2] ?? DEFAULT_OUTPUT;
const runLimit = Number(process.argv[3] ?? 30);

if (Number.isInteger(runLimit) && runLimit >= 1) {
  const store = new HistoryStore();
  const data = buildDashboardData(store, runLimit);
  store.close();
  mkdirSync(dirname(output), { recursive: true });
  writeFileSync(output, `${JSON.stringify(data, null, 2)}\n`);
  console.log(`Dashboard data: ${data.runs.length} run(s), ${data.verdicts.length} verdict(s) -> ${output}`);
} else {
  console.error(`Usage: npm run dashboard:data -- [output.json] [runs]. "runs" must be a positive integer.`);
  // exitCode instead of process.exit(): exiting with a pending stdout write crashes libuv on Windows.
  process.exitCode = 1;
}
