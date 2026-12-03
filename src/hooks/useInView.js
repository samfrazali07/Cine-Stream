import { useEffect, useRef, useState } from 'react';

/**
 * Tells you when an element has scrolled near the viewport (once).
 * The Home page uses it to fetch each movie row only when it is needed.
 *
 *   const [ref, isInView] = useInView();
 *   <section ref={ref}>…</section>
 */
export default function useInView({ rootMargin = '300px 0px' } = {}) {
  const ref = useRef(null);
  const [isInView, setIsInView] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element || isInView) return undefined;

    // Very old browsers: just load everything.
    if (typeof IntersectionObserver === 'undefined') {
      setIsInView(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true);
          observer.disconnect();
        }
      },
      { rootMargin },
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, [isInView, rootMargin]);

  return [ref, isInView];
}
