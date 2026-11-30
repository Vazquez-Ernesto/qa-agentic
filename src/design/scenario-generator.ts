import type { FeatureModel, FieldModel } from './feature-model.ts';

export type ScenarioType = 'positive' | 'negative' | 'boundary';

export type Expectation = { kind: 'success' } | { kind: 'error'; message: string };

export interface TestScenario {
  id: string;
  title: string;
  type: ScenarioType;
  technique: string;
  values: Record<string, string>;
  expect: Expectation;
}

type Draft = Omit<TestScenario, 'id'>;

function validValues(model: FeatureModel): Record<string, string> {
  return Object.fromEntries(model.fields.map((f) => [f.name, f.validSample]));
}

function positive(model: FeatureModel): Draft {
  return {
    title: 'valid data in every field is accepted',
    type: 'positive',
    technique: 'happy path',
    values: validValues(model),
    expect: { kind: 'success' },
  };
}

function requiredNegative(model: FeatureModel, field: FieldModel): Draft {
  return {
    title: `${field.label} empty is rejected`,
    type: 'negative',
    technique: 'required field',
    values: { ...validValues(model), [field.name]: '' },
    expect: { kind: 'error', message: field.requiredError ?? '' },
  };
}

function lengthBoundaries(model: FeatureModel, field: FieldModel): Draft[] {
  const max = field.maxLength ?? 0;
  const at = { ...validValues(model), [field.name]: 'a'.repeat(max) };
  const over = { ...validValues(model), [field.name]: 'a'.repeat(max + 1) };
  return [
    { title: `${field.label} at max length (${max}) is accepted`, type: 'boundary', technique: 'BVA max', values: at, expect: { kind: 'success' } },
    {
      title: `${field.label} over max length (${max + 1}) is rejected`, type: 'boundary', technique: 'BVA max+1',
      values: over, expect: { kind: 'error', message: field.tooLongError ?? '' },
    },
  ];
}

function draftsFor(model: FeatureModel, field: FieldModel): Draft[] {
  const drafts: Draft[] = [];
  if (field.required) drafts.push(requiredNegative(model, field));
  if (field.maxLength !== undefined) drafts.push(...lengthBoundaries(model, field));
  return drafts;
}

/** Deterministic: same model → same scenarios, same IDs. */
export function generateScenarios(model: FeatureModel): TestScenario[] {
  const drafts = [positive(model), ...model.fields.flatMap((f) => draftsFor(model, f))];
  return drafts.map((draft, i) => ({ id: `${model.idPrefix}-${String(i + 1).padStart(2, '0')}`, ...draft }));
}
