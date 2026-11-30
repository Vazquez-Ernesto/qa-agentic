import { describe, expect, it } from 'vitest';
import { generateScenarios } from '../../../src/design/scenario-generator.ts';
import { makeModel } from './model-fixture.ts';

describe('generateScenarios', () => {
  const scenarios = generateScenarios(makeModel());

  it('creates positive, required-negative and BVA scenarios with sequential IDs', () => {
    expect(scenarios.map((s) => `${s.id}:${s.type}:${s.technique}`)).toEqual([
      'SIGNUP-01:positive:happy path',
      'SIGNUP-02:negative:required field',
      'SIGNUP-03:boundary:BVA max',
      'SIGNUP-04:boundary:BVA max+1',
    ]);
  });

  it('varies exactly one field per negative or boundary scenario', () => {
    const valid = scenarios[0].values;
    for (const s of scenarios.slice(1)) {
      const changed = Object.keys(valid).filter((k) => valid[k] !== s.values[k]);
      expect(changed).toHaveLength(1);
    }
  });

  it('uses the model oracles and exact boundary lengths', () => {
    expect(scenarios[1]).toMatchObject({ values: { email: '' }, expect: { kind: 'error', message: 'Email is required' } });
    expect(scenarios[2].values.nick).toHaveLength(5);
    expect(scenarios[2].expect).toEqual({ kind: 'success' });
    expect(scenarios[3].values.nick).toHaveLength(6);
    expect(scenarios[3].expect).toEqual({ kind: 'error', message: 'Nickname is too long' });
  });

  it('is deterministic', () => {
    expect(generateScenarios(makeModel())).toEqual(scenarios);
  });

  it('generates only the happy path when no rules are modeled', () => {
    const model = makeModel({ fields: [{ name: 'q', label: 'Query', testId: 'q', validSample: 'shoes' }] });
    expect(generateScenarios(model)).toHaveLength(1);
  });
});
