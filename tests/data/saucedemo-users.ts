/**
 * Public demo accounts published on the SauceDemo login page itself.
 * They are NOT secrets. Never put real credentials in this repository.
 */
export const PASSWORD = process.env.SAUCE_PASSWORD ?? 'secret_sauce';

export const USERS = {
  standard: 'standard_user',
  lockedOut: 'locked_out_user',
  problem: 'problem_user',
  visual: 'visual_user',
} as const;
