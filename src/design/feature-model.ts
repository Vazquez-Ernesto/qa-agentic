import { readFileSync } from 'node:fs';

export type SetupAction =
  | { type: 'goto'; path: string }
  | { type: 'fill'; testId: string; value: string }
  | { type: 'click'; testId: string };

export interface FieldModel {
  name: string;
  label: string;
  testId: string;
  validSample: string;
  required?: boolean;
  requiredError?: string;
  maxLength?: number;
  tooLongError?: string;
}

export interface FeatureModel {
  target: string;
  baseUrl: string;
  feature: string;
  title: string;
  idPrefix: string;
  setup: SetupAction[];
  fields: FieldModel[];
  submit: { testId: string };
  success: { urlPattern: string };
  error: { testId: string };
}

export class InvalidModelError extends Error {
  override name = 'InvalidModelError';
}

const REQUIRED_KEYS: (keyof FeatureModel)[] = [
  'target', 'baseUrl', 'feature', 'title', 'idPrefix', 'setup', 'fields', 'submit', 'success', 'error',
];

function fieldProblems(field: FieldModel): string[] {
  const problems: string[] = [];
  if (!field.name || !field.testId) problems.push('every field needs "name" and "testId"');
  if (field.required && !field.requiredError) problems.push(`"${field.name}" is required but has no requiredError oracle`);
  if (field.maxLength !== undefined && !field.tooLongError) problems.push(`"${field.name}" has maxLength but no tooLongError oracle`);
  if (field.maxLength !== undefined && field.validSample.length > field.maxLength) {
    problems.push(`"${field.name}" validSample is longer than maxLength`);
  }
  return problems;
}

/** Rejects models without explicit oracles: no oracle, no generated assertion. */
export function validateModel(model: FeatureModel): void {
  const missing = REQUIRED_KEYS.filter((key) => model[key] === undefined);
  const problems = missing.map((key) => `missing key "${key}"`);
  if (Array.isArray(model.fields)) {
    if (model.fields.length === 0) problems.push('at least one field is required');
    const names = model.fields.map((f) => f.name);
    if (new Set(names).size !== names.length) problems.push('field names must be unique');
    problems.push(...model.fields.flatMap(fieldProblems));
  }
  if (problems.length > 0) throw new InvalidModelError(`Invalid feature model: ${problems.join('; ')}`);
}

export function loadModel(path: string): FeatureModel {
  const model = JSON.parse(readFileSync(path, 'utf-8')) as FeatureModel;
  validateModel(model);
  return model;
}
