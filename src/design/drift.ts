import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { TargetsConfig } from '../governance/policy.ts';
import { loadModel } from './feature-model.ts';
import { designFeature, expectedPaths } from './test-designer.ts';

export interface DriftResult {
  model: string;
  stale: string[];
}

export function findModels(root = 'models'): string[] {
  if (!existsSync(root)) return [];
  return readdirSync(root, { recursive: true, encoding: 'utf-8' })
    .filter((file) => file.endsWith('.json'))
    .map((file) => join(root, file).replace(/\\/g, '/'))
    .sort();
}

function isStale(path: string, expected: string): boolean {
  return !existsSync(path) || readFileSync(path, 'utf-8').replace(/\r\n/g, '\n') !== expected;
}

/** Regenerates in memory and compares with the committed files. Never writes. */
export function checkDrift(modelPath: string, config: TargetsConfig): DriftResult {
  const model = loadModel(modelPath);
  const output = designFeature(model, config, modelPath);
  const paths = expectedPaths(model);
  const stale = [
    ...(isStale(paths.specPath, output.spec) ? [paths.specPath] : []),
    ...(isStale(paths.coveragePath, output.coverage) ? [paths.coveragePath] : []),
  ];
  return { model: modelPath, stale };
}
