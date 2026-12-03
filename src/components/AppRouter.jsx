import { BrowserRouter, HashRouter, MemoryRouter } from 'react-router-dom';

/**
 * Picks the React Router flavour that fits where the app is running.
 *
 *  browser → clean URLs such as /movies and /movie/tt0372784.
 *            Needs a host that serves index.html for every path:
 *            the Vite dev server, and Vercel (configured in vercel.json).
 *  hash    → URLs such as /#/movies. Works on ANY static host or sub-folder,
 *            so refreshing a deep link can never produce a server 404.
 *  memory  → last resort for sandboxed previews that may not touch the URL.
 *
 * Force a mode with VITE_ROUTER_MODE=browser | hash (see .env.example).
 */

const ROUTERS = {
  browser: BrowserRouter,
  hash: HashRouter,
  memory: MemoryRouter,
};

/** Deep links owned by the app (everything except the home page "/"). */
const DEEP_LINK = /^\/(movies|favorites|movie\/[^/]+)\/?$/;

function canUseHashUrls() {
  try {
    const hash = window.location.hash.startsWith('#/') ? window.location.hash : '#/';
    // Throws in documents that are not allowed to change their own URL.
    window.history.replaceState(window.history.state, '', hash);
    return true;
  } catch {
    return false;
  }
}

function getRouterMode() {
  const requested = (import.meta.env.VITE_ROUTER_MODE ?? '').toLowerCase();
  const { protocol, pathname } = window.location;

  const isWebServer = protocol === 'http:' || protocol === 'https:';
  const isSandboxed = window.origin === 'null'; // only the #hash may change

  const wantsCleanUrls =
    requested === 'browser' || // explicit (vercel.json sets this for Vercel builds)
    (requested === '' && import.meta.env.DEV) || // the Vite dev server has SPA fallback
    (requested === '' && DEEP_LINK.test(pathname)); // a deep link loaded → so does this host

  if (wantsCleanUrls && isWebServer && !isSandboxed) return 'browser';
  if (requested === 'memory') return 'memory';
  return canUseHashUrls() ? 'hash' : 'memory';
}

// Decided once, when the app starts.
const Router = ROUTERS[getRouterMode()];

export default function AppRouter({ children }) {
  return <Router>{children}</Router>;
}
