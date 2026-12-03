import { useEffect, useLayoutEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';

/** Scroll position of every history entry visited in this session. */
const savedPositions = new Map();

/**
 * Scroll behaviour for client-side navigation:
 *  - opening a new page (PUSH)      → start at the top
 *  - Back / Forward (POP)           → return to where you were
 *  - updating the URL while typing  → stay where you are (REPLACE)
 */
export default function ScrollManager() {
  const location = useLocation();
  const navigationType = useNavigationType();
  const currentKey = useRef(location.key);

  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }

    const rememberPosition = () => savedPositions.set(currentKey.current, window.scrollY);
    window.addEventListener('scroll', rememberPosition, { passive: true });
    return () => window.removeEventListener('scroll', rememberPosition);
  }, []);

  // Layout effect → the scroll position is set before the browser paints.
  useLayoutEffect(() => {
    currentKey.current = location.key;

    if (navigationType === 'PUSH') {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    } else if (navigationType === 'POP') {
      const top = savedPositions.get(location.key) ?? 0;
      window.scrollTo({ top, left: 0, behavior: 'instant' });
    } else {
      savedPositions.set(location.key, window.scrollY);
    }
  }, [location.key, navigationType]);

  return null;
}
