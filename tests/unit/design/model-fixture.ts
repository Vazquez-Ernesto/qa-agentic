import type { FeatureModel } from '../../../src/design/feature-model.ts';
import type { TargetsConfig } from '../../../src/governance/policy.ts';

export function makeModel(overrides: Partial<FeatureModel> = {}): FeatureModel {
  return {
    target: 'saucedemo',
    baseUrl: 'https://www.saucedemo.com',
    feature: 'signup',
    title: 'Signup form',
    idPrefix: 'SIGNUP',
    setup: [{ type: 'goto', path: '/' }],
    fields: [
      { name: 'email', label: 'Email', testId: 'email', validSample: 'ada@example.com', required: true, requiredError: 'Email is required' },
      { name: 'nick', label: 'Nickname', testId: 'nick', validSample: 'ada', maxLength: 5, tooLongError: 'Nickname is too long' },
    ],
    submit: { testId: 'submit' },
    success: { urlPattern: 'welcome\\.html' },
    error: { testId: 'error' },
    ...overrides,
  };
}

export const targets: TargetsConfig = {
  authorizedTargets: [
    { name: 'saucedemo', baseUrl: 'https://www.saucedemo.com', purpose: 'practice', automationAllowed: true },
  ],
  blockedHosts: ['utest.com'],
};
