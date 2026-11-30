import { describe, expect, it } from 'vitest';
import { InvalidModelError, loadModel, validateModel, type FeatureModel } from '../../../src/design/feature-model.ts';
import { makeModel } from './model-fixture.ts';

describe('validateModel', () => {
  it('accepts a complete model', () => {
    expect(() => validateModel(makeModel())).not.toThrow();
  });

  it('reports missing keys', () => {
    const { success: _omit, ...rest } = makeModel();
    expect(() => validateModel(rest as FeatureModel)).toThrow(/missing key "success"/);
  });

  it('rejects a required field without its error oracle', () => {
    const model = makeModel({ fields: [{ name: 'a', label: 'A', testId: 'a', validSample: 'x', required: true }] });
    expect(() => validateModel(model)).toThrow(/no requiredError oracle/);
  });

  it('rejects maxLength without tooLongError and samples longer than maxLength', () => {
    const noOracle = makeModel({ fields: [{ name: 'a', label: 'A', testId: 'a', validSample: 'x', maxLength: 3 }] });
    expect(() => validateModel(noOracle)).toThrow(/no tooLongError oracle/);
    const tooLong = makeModel({ fields: [{ name: 'a', label: 'A', testId: 'a', validSample: 'xxxx', maxLength: 3, tooLongError: 'long' }] });
    expect(() => validateModel(tooLong)).toThrow(/validSample is longer/);
  });

  it('rejects empty and duplicated fields', () => {
    expect(() => validateModel(makeModel({ fields: [] }))).toThrow(InvalidModelError);
    const field = makeModel().fields[0];
    expect(() => validateModel(makeModel({ fields: [field, field] }))).toThrow(/unique/);
  });
});

describe('shipped models', () => {
  it.each(['models/saucedemo/login.json', 'models/saucedemo/checkout-information.json'])('%s is valid', (path) => {
    expect(() => loadModel(path)).not.toThrow();
  });
});
