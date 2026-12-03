import { useEffect, useRef } from 'react';

/**
 * Infinite scroll with the native IntersectionObserver API (no libraries).
 *
 * Attach the returned ref to an invisible "sentinel" <div> placed after the
 * list. When the sentinel gets close to the viewport, `onLoadMore` is called.
 *
 *   const sentinelRef = useInfiniteScroll({ onLoadMore, hasMore, isLoading });
 *   ...
 *   <div ref={sentinelRef} />
 *
 * - While a request is running nothing is observed → no simultaneous requests.
 * - When `hasMore` becomes false the observer is disconnected for good.
 * - A fresh observer is created after every load. It reports the sentinel's
 *   position straight away, so tall screens keep loading until they are full.
 */
export default function useInfiniteScroll({
  onLoadMore,
  hasMore,
  isLoading,
  disabled = false,
  rootMargin = '0px 0px 500px 0px', // start loading 500px before the bottom
}) {
  const sentinelRef = useRef(null);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || !hasMore || isLoading || disabled) return undefined;
    if (typeof IntersectionObserver === 'undefined') return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) onLoadMore();
      },
      { root: null, rootMargin, threshold: 0 },
    );

    observer.observe(sentinel);

    // Cleanup: stop observing when loading starts, results end or the page unmounts.
    return () => observer.disconnect();
  }, [onLoadMore, hasMore, isLoading, disabled, rootMargin]);

  return sentinelRef;
}
