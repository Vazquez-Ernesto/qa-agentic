import { describe, expect, it } from 'vitest';
import { designFeature } from '../../../src/design/test-designer.ts';
import { PolicyViolationError } from '../../../src/governance/policy.ts';
import { makeModel, targets } from './model-fixture.ts';

describe('designFeature', () => {
  it('produces scenarios, spec and coverage for an authorized target', () => {
    const output = designFeature(makeModel(), targets, 'models/x.json');
    expect(output.scenarios).toHaveLength(4);
    expect(output.spec).toContain('[generated]');
    expect(output.coverage).toContain('# Coverage: Signup form');
  });

  it('refuses to design tests for a blocked host', () => {
    const model = makeModel({ target: 'utest', baseUrl: 'https://platform.utest.com' });
    expect(() => designFeature(model, targets, 'm.json')).toThrow(PolicyViolationError);
  });

  it('refuses a host that is not allowlisted', () => {
    const model = makeModel({ target: 'shop', baseUrl: 'https://shop.example.com' });
    expect(() => designFeature(model, targets, 'm.json')).toThrow(/not in the authorized/);
  });

  it('refuses a model whose target name does not match the authorized host', () => {
    const model = makeModel({ target: 'other' });
    expect(() => designFeature(model, targets, 'm.json')).toThrow(/does not match/);
  });
});
