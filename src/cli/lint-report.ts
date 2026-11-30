import { readFileSync } from 'node:fs';
import { formatBugReport, lintBugReport, type BugReport } from '../reporting/bug-report.ts';

const file = process.argv[2];
if (!file) {
  console.error('Usage: npm run lint:report -- <path-to-report.json>');
  process.exit(2);
}

const report = JSON.parse(readFileSync(file, 'utf-8')) as BugReport;
const issues = lintBugReport(report);

console.log(formatBugReport(report));
console.log('\n--- Lint ---');
if (issues.length === 0) {
  console.log('OK: no issues found.');
} else {
  for (const i of issues) console.log(`[${i.rule}] ${i.field}: ${i.message}`);
  process.exitCode = 1;
}
