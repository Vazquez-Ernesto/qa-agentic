export interface Observation {
  source: string;
  value: number | string;
}

export interface CheckResult {
  checkId: string;
  description: string;
  passed: boolean;
  expected: string;
  actual: string;
  observations: Observation[];
}

/** Half a cent: below the smallest unit a price can show. */
export const MONEY_TOLERANCE = 0.005;

const round2 = (n: number): number => Math.round(n * 100) / 100;

function same(a: Observation['value'], b: Observation['value']): boolean {
  if (typeof a === 'number' && typeof b === 'number') return Math.abs(a - b) < MONEY_TOLERANCE;
  return a === b;
}

const describe = (o: Observation): string => `${o.value} (${o.source})`;

/**
 * Reference = the value shown by the most views (the outliers are the suspects).
 * On a tie there is no majority, so the first observation is used.
 */
export function majorityValue(observations: Observation[]): Observation['value'] {
  let best = observations[0].value;
  let bestCount = 0;
  for (const candidate of observations) {
    const count = observations.filter((o) => same(o.value, candidate.value)).length;
    if (count > bestCount) {
      best = candidate.value;
      bestCount = count;
    }
  }
  return best;
}

/** The same value must be shown identically in every view where it appears. */
export function checkConsistency(checkId: string, description: string, observations: Observation[]): CheckResult {
  if (observations.length < 2) {
    throw new Error(`${checkId}: a consistency check needs at least two observations (got ${observations.length}).`);
  }
  const reference = majorityValue(observations);
  const agreeing = observations.filter((o) => same(o.value, reference));
  const outliers = observations.filter((o) => !same(o.value, reference));
  return {
    checkId,
    description,
    passed: outliers.length === 0,
    expected: `${reference} in every view (shown by ${agreeing.map((o) => o.source).join(', ')})`,
    actual: outliers.length === 0 ? 'all views match' : outliers.map(describe).join(', '),
    observations,
  };
}

/** A displayed total must equal the sum of its displayed parts. */
export function checkSum(checkId: string, description: string, parts: Observation[], total: Observation): CheckResult {
  if (parts.length === 0) throw new Error(`${checkId}: a sum check needs at least one part.`);
  const sum = round2(parts.reduce((acc, p) => acc + Number(p.value), 0));
  return {
    checkId,
    description,
    passed: Math.abs(sum - Number(total.value)) < MONEY_TOLERANCE,
    expected: `${sum} (sum of ${parts.map((p) => p.source).join(' + ')})`,
    actual: describe(total),
    observations: [...parts, total],
  };
}
