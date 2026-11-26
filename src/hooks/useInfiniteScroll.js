import { useEffect, useRef } from 'react';

/**
 * Observes a sentinel element at the bottom of a list and invokes `onLoadMore`
 * when it enters the viewport, while `hasMore` is true and `isLoading` is false.
 */
export function useInfiniteScroll({
  onLoadMore,
  hasMore,
  isLoading,
  rootMargin = '280px',
}) {
  const observerTargetRef = useRef(null);
  const onLoadMoreRef = useRef(onLoadMore);

  useEffect(() => {
    onLoadMoreRef.current = onLoadMore;
  }, [onLoadMore]);

  useEffect(() => {
    const target = observerTargetRef.current;
    if (!target || !hasMore || isLoading) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        const firstEntry = entries[0];
        if (firstEntry?.isIntersecting && hasMore && !isLoading) {
          onLoadMoreRef.current();
        }
      },
      {
        root: null,
        rootMargin,
        threshold: 0.01,
      }
    );

    observer.observe(target);

    return () => {
      observer.unobserve(target);
      observer.disconnect();
    };
  }, [hasMore, isLoading, rootMargin]);

  return observerTargetRef;
}
