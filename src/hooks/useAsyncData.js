import { useCallback, useEffect, useRef, useState } from 'react';
import { isAbortError } from '../utils/helpers';

/**
 * Finished results, kept in memory by key. Coming back to a page you have
 * already seen (Back / Forward) renders instantly with no loading flash.
 */
const resultCache = new Map();

function getInitialState(key, enabled) {
  if (key && resultCache.has(key)) {
    return { key, status: 'success', data: resultCache.get(key), error: null };
  }
  return { key, status: key && enabled ? 'loading' : 'idle', data: null, error: null };
}

/**
 * Loads data for one "thing" (a movie, a Home row, the hero…).
 *
 *   const { data, status, error, isLoading, retry } = useAsyncData(
 *     `movie:${id}`,                               // unique key (null = do nothing)
 *     (signal) => getMovieById(id, { signal }),    // receives an AbortSignal
 *   );
 *
 * - status: 'idle' | 'loading' | 'success' | 'error'
 * - the request is aborted if the key changes or the component unmounts
 * - `enabled: false` postpones the request (used for lazy Home rows)
 */
export default function useAsyncData(key, fetcher, { enabled = true } = {}) {
  const [state, setState] = useState(() => getInitialState(key, enabled));
  const [attempt, setAttempt] = useState(0);

  // Keep the latest fetcher without re-running the effect on every render.
  const fetcherRef = useRef(fetcher);
  useEffect(() => {
    fetcherRef.current = fetcher;
  });

  useEffect(() => {
    if (!key || !enabled) return undefined;

    if (resultCache.has(key)) {
      const data = resultCache.get(key);
      setState((previous) =>
        previous.key === key && previous.status === 'success'
          ? previous
          : { key, status: 'success', data, error: null },
      );
      return undefined;
    }

    const controller = new AbortController();
    setState({ key, status: 'loading', data: null, error: null });

    Promise.resolve()
      .then(() => fetcherRef.current(controller.signal))
      .then((data) => {
        if (controller.signal.aborted) return;
        resultCache.set(key, data);
        setState({ key, status: 'success', data, error: null });
      })
      .catch((error) => {
        if (isAbortError(error) || controller.signal.aborted) return;
        setState({ key, status: 'error', data: null, error });
      });

    // Cleanup: cancel the request when the key changes or the component unmounts.
    return () => controller.abort();
  }, [key, enabled, attempt]);

  const retry = useCallback(() => setAttempt((count) => count + 1), []);

  // If the key changed during this render, never show the previous key's data.
  const current = state.key === key ? state : getInitialState(key, enabled);

  return {
    data: current.data,
    error: current.error,
    status: current.status,
    isLoading: current.status === 'loading' || current.status === 'idle',
    retry,
  };
}
