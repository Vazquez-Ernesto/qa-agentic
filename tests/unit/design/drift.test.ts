import { afterAll, describe, expect, it } from 'vitest';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { checkDrift, findModels } from '../../../src/design/drift.ts';
import { loadTargets } from '../../../src/governance/policy.ts';
import { makeModel } from './model-fixture.ts';

const tmp = mkdtempSync(join(tmpdir(), 'agentic-qa-drift-'));
afterAll(() => rmSync(tmp, { recursive: true, force: true }));

describe('findModels', () => {
  it('finds JSON models recursively and sorted, ignoring other files', () => {
    mkdirSync(join(tmp, 'models', 'b'), { recursive: true });
    writeFileSync(join(tmp, 'models', 'b', 'two.json'), '{}');
    writeFileSync(join(tmp, 'models', 'one.json'), '{}');
    writeFileSync(join(tmp, 'models', 'notes.md'), '#');
    const found = findModels(join(tmp, 'models')).map((p) => p.slice(p.indexOf('models/')));
    expect(found).toEqual(['models/b/two.json', 'models/one.json']);
  });

  it('returns nothing when the folder does not exist', () => {
    expect(findModels(join(tmp, 'missing'))).toEqual([]);
  });
});

describe('checkDrift', () => {
  it('reports the committed SauceDemo specs as in sync', () => {
    for (const model of findModels()) {
      expect(checkDrift(model, loadTargets()).stale).toEqual([]);
    }
  });

  it('reports a model whose generated files do not exist as stale', () => {
    const path = join(tmp, 'never-generated.json');
    writeFileSync(path, JSON.stringify(makeModel({ feature: 'never-generated-feature' })));
    const result = checkDrift(path, loadTargets());
    expect(result.stale).toHaveLength(2);
  });
});
