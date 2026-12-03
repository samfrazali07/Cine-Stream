import { useEffect, useMemo, useRef } from 'react';
import { SEARCH_DEBOUNCE_MS } from '../utils/constants';
import { debounce } from '../utils/helpers';

/**
 * Returns a debounced version of `callback`, built on our custom debounce()
 * utility (utils/helpers.js).
 *
 *   const debouncedSearch = useDebounce(runSearch);   // 500ms by default
 *   <input onChange={(e) => debouncedSearch(e.target.value)} />
 *
 * - The callback only runs after the user has paused for `delay` ms.
 * - `debouncedSearch.cancel()` drops a pending call.
 * - The pending timer is cleared automatically when the component unmounts.
 */
export default function useDebounce(callback, delay = SEARCH_DEBOUNCE_MS) {
  // Always call the latest callback without having to re-create the timer.
  const latestCallback = useRef(callback);
  useEffect(() => {
    latestCallback.current = callback;
  });

  const debounced = useMemo(
    () => debounce((...args) => latestCallback.current(...args), delay),
    [delay],
  );

  // Cleanup: never fire after unmount.
  useEffect(() => () => debounced.cancel(), [debounced]);

  return debounced;
}
