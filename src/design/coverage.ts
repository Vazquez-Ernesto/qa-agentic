import type { FeatureModel } from './feature-model.ts';
import type { ScenarioType, TestScenario } from './scenario-generator.ts';

const TYPES: ScenarioType[] = ['positive', 'negative', 'boundary'];

function countByType(scenarios: TestScenario[]): Record<ScenarioType, number> {
  const counts = { positive: 0, negative: 0, boundary: 0 };
  for (const s of scenarios) counts[s.type] += 1;
  return counts;
}

function scenarioRows(scenarios: TestScenario[]): string[] {
  return scenarios.map((s) => {
    const oracle = s.expect.kind === 'success' ? 'success URL' : `error: "${s.expect.message}"`;
    return `| ${s.id} | ${s.type} | ${s.technique} | ${s.title} | ${oracle} |`;
  });
}

function fieldRows(model: FeatureModel, scenarios: TestScenario[]): string[] {
  return model.fields.map((f) => {
    const touching = scenarios.filter((s) => s.values[f.name] !== f.validSample).map((s) => s.id);
    return `| ${f.label} | ${f.required ? 'yes' : 'no'} | ${f.maxLength ?? '-'} | ${touching.join(', ') || '— (only happy path)'} |`;
  });
}

export function renderCoverage(model: FeatureModel, scenarios: TestScenario[]): string {
  const counts = countByType(scenarios);
  return [
    `# Coverage: ${model.title}`,
    '',
    `Target: ${model.target} · Scenarios: ${scenarios.length} · ${TYPES.map((t) => `${t}: ${counts[t]}`).join(' · ')}`,
    '',
    '| ID | Type | Technique | Scenario | Oracle |',
    '|---|---|---|---|---|',
    ...scenarioRows(scenarios),
    '',
    '| Field | Required | Max length | Scenarios that vary it |',
    '|---|---|---|---|',
    ...fieldRows(model, scenarios),
    '',
  ].join('\n');
}
