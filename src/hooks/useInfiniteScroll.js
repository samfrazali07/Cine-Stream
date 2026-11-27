import { useEffect, useRef } from "react";

/**
 * Observes a sentinel element and calls `onIntersect` when it enters the viewport.
 * The observer is disconnected on cleanup and while `enabled` is false, which
 * also re-checks the sentinel after each page finishes loading.
 */
export function useInfiniteScroll(onIntersect, { enabled = true, rootMargin = "520px" } = {}) {
  const ref = useRef(null);
  const callbackRef = useRef(onIntersect);
  callbackRef.current = onIntersect;

  useEffect(() => {
    if (!enabled) return undefined;
    const node = ref.current;
    if (!node) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) callbackRef.current();
      },
      { root: null, rootMargin, threshold: 0 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [enabled, rootMargin]);

  return ref;
}
