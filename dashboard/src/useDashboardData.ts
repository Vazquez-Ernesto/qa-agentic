import { useEffect, useState } from 'react';
import type { DashboardData } from '../../src/reporting/dashboard-contract.ts';

export type LoadState =
  | { kind: 'loading' }
  | { kind: 'error'; message: string }
  | { kind: 'ready'; data: DashboardData };

/** Loads the JSON exported by `npm run dashboard:data` (published next to the app by CI). */
export function useDashboardData(url = './data/history.json'): LoadState {
  const [state, setState] = useState<LoadState>({ kind: 'loading' });

  useEffect(() => {
    const controller = new AbortController();
    fetch(url, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error(`${url} returned HTTP ${response.status}`);
        return response.json() as Promise<DashboardData>;
      })
      .then((data) => setState({ kind: 'ready', data }))
      .catch((error: unknown) => {
        if (!controller.signal.aborted) setState({ kind: 'error', message: String(error) });
      });
    return () => controller.abort();
  }, [url]);

  return state;
}
