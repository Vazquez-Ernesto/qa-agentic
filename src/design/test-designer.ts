import { mkdirSync, writeFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { assertAuthorized, PolicyViolationError, type TargetsConfig } from '../governance/policy.ts';
import type { FeatureModel } from './feature-model.ts';
import { generateScenarios, type TestScenario } from './scenario-generator.ts';
import { renderSpec } from './spec-writer.ts';
import { renderCoverage } from './coverage.ts';

export interface DesignOutput {
  scenarios: TestScenario[];
  spec: string;
  coverage: string;
}

export interface WrittenFiles {
  specPath: string;
  coveragePath: string;
}

export const GENERATED_SPECS_DIR = 'tests/e2e/generated';
export const COVERAGE_DIR = 'design/coverage';

/** Governance first: nothing is generated for a target that is not authorized. */
export function assertModelAuthorized(model: FeatureModel, config: TargetsConfig): void {
  const target = assertAuthorized(model.baseUrl, config);
  if (target.name !== model.target) {
    throw new PolicyViolationError(`Model target "${model.target}" does not match authorized target "${target.name}".`);
  }
}

export function designFeature(model: FeatureModel, config: TargetsConfig, source: string): DesignOutput {
  assertModelAuthorized(model, config);
  const scenarios = generateScenarios(model);
  return {
    scenarios,
    spec: renderSpec(model, scenarios, source),
    coverage: renderCoverage(model, scenarios),
  };
}

export function expectedPaths(model: FeatureModel): WrittenFiles {
  return {
    specPath: join(GENERATED_SPECS_DIR, model.target, `${basename(model.feature)}.spec.ts`).replace(/\\/g, '/'),
    coveragePath: join(COVERAGE_DIR, `${model.target}-${basename(model.feature)}.md`).replace(/\\/g, '/'),
  };
}

export function writeDesign(model: FeatureModel, output: DesignOutput): WrittenFiles {
  const paths = expectedPaths(model);
  mkdirSync(dirname(paths.specPath), { recursive: true });
  mkdirSync(dirname(paths.coveragePath), { recursive: true });
  writeFileSync(paths.specPath, output.spec);
  writeFileSync(paths.coveragePath, output.coverage);
  return paths;
}
