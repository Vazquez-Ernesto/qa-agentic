import { loadTargets } from '../governance/policy.ts';
import { loadModel } from '../design/feature-model.ts';
import { designFeature, writeDesign } from '../design/test-designer.ts';

const paths = process.argv.slice(2);
if (paths.length === 0) {
  console.error('Usage: npm run design -- <models/feature.json> [more.json ...]');
  process.exit(2);
}

const config = loadTargets();
for (const path of paths) {
  const model = loadModel(path);
  const output = designFeature(model, config, path.replace(/\\/g, '/'));
  const files = writeDesign(model, output);
  console.log(`${model.title}: ${output.scenarios.length} scenarios`);
  for (const s of output.scenarios) console.log(`  ${s.id} [${s.type}] ${s.title}`);
  console.log(`  → ${files.specPath}\n  → ${files.coveragePath}`);
}
