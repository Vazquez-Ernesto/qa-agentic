export interface RunCounts {
  passed: number;
  plantedDetected: number;
  problems: number;
  total: number;
}

/** Planted defects that failed as expected count as detections, not as problems. */
export function summarize(results: readonly { status: string }[]): RunCounts {
  const passed = results.filter((r) => r.status === 'passed').length;
  const plantedDetected = results.filter((r) => r.status === 'expected-failure').length;
  return { passed, plantedDetected, problems: results.length - passed - plantedDetected, total: results.length };
}
