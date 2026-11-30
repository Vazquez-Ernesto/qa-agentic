import { loadTargets } from '../governance/policy.ts';
import { checkDrift, findModels } from '../design/drift.ts';

const config = loadTargets();
const results = findModels().map((model) => checkDrift(model, config));
const drifted = results.filter((r) => r.stale.length > 0);

for (const r of results) {
  console.log(`${r.stale.length === 0 ? 'OK   ' : 'STALE'} ${r.model}`);
  for (const file of r.stale) console.log(`        out of date: ${file}`);
}

if (drifted.length > 0) {
  console.error(`\n${drifted.length} model(s) out of sync. Run: npm run design -- <model> and commit the result.`);
  process.exitCode = 1;
} else {
  console.log(`\nAll ${results.length} generated specs match their models.`);
}
