# Prompts.md — Cine-Stream Development Log

This document records the actual prompts and engineering decisions used to plan, build, and verify **Cine-Stream** for Prodesk IT Sprint 08.

---

## 1. Initial Project Planning Prompt
> "Build a complete, professional, fully functional movie discovery website called Cine-Stream using React.js + Vite, React Router DOM, CSS3, TMDB REST API, Axios, IntersectionObserver, LocalStorage, and an optional Google Gemini AI Mood Matcher serverless endpoint. Organize the codebase modularly into `components/`, `pages/`, `hooks/`, `services/`, `utils/`, and `context/`."

**Outcome:** Established the directory structure, `package.json` dependencies (`react`, `react-router-dom`, `axios`, `lucide-react`), Vite configuration, `.env.example`, and `.gitignore`.

---

## 2. UI/UX Design Prompts
> "Design a Netflix-inspired dark theme in `src/index.css` using `#080B14` primary background, `#111827` secondary surface, `#E50914` accent color, white typography, glassmorphism navbar and buttons, rounded movie cards with smooth hover elevation, and full responsiveness across desktop, tablet, and mobile. Include an optional dark/light theme toggle."

**Outcome:** Implemented `src/index.css` with CSS custom properties, `[data-theme='light']` overrides, responsive `auto-fill` CSS Grid for movie cards, fixed glassmorphic `Navbar.jsx` with mobile hamburger drawer, `Hero.jsx` with dual-gradient scrim, and `TrailerModal.jsx`.

---

## 3. TMDB API Integration Prompts
> "Create `src/services/tmdbApi.js` using Axios and `import.meta.env.VITE_TMDB_KEY` for `GET /movie/popular`, `GET /search/movie`, `GET /movie/{movie_id}`, `GET /movie/{movie_id}/videos`, and `GET /movie/{movie_id}/similar`. Validate response shapes, normalize HTTP errors (401, 404, 429), and accept an `AbortSignal` on every call."

**Outcome:** Implemented validated TMDB service functions with `AbortController` cancellation support and helper utilities in `src/utils/helpers.js` (`getPosterUrl`, `getBackdropUrl`, `pickBestTrailer`, `dedupeMovies`, `formatRuntime`, `formatDate`, `formatRating`).

---

## 4. Debouncing & Stale Request Prevention Prompts
> "Implement a reusable `useDebounce(value, 500)` hook in `src/hooks/useDebounce.js` and integrate it in `Home.jsx` with `SearchBar.jsx`. Wait 500ms after typing stops before calling TMDB search, abort previous in-flight requests, and display a helpful empty state if no results match."

**Outcome:** Created `useDebounce.js` with `clearTimeout` cleanup and paired it with `activeRequestRef` (`AbortController`) in `Home.jsx` so rapid typing never triggers per-keystroke requests or renders stale search results.

---

## 5. Infinite Scroll Implementation Prompts
> "Implement native `IntersectionObserver` infinite scrolling in `src/hooks/useInfiniteScroll.js`. Observe an invisible sentinel at the bottom of the movie grid, append new pages without replacing existing movies, deduplicate by movie ID, prevent duplicate in-flight page requests, and stop when `page >= totalPages`."

**Outcome:** Built `useInfiniteScroll.js` with `observer.unobserve` and `observer.disconnect` cleanup, combined with `inFlightPageRef` and `dedupeMovies` in `Home.jsx`.

---

## 6. Favorites & LocalStorage Prompts
> "Create `FavoritesContext.jsx` and `useFavorites.js` to persist favorite movie objects in `localStorage`, prevent duplicates, restore favorites on page reload, and power both the Heart toggle on `MovieCard.jsx` and the `/favorites` route (`Favorites.jsx`) with a Clear All option and empty state."

**Outcome:** Implemented `FavoritesContext.jsx` using lazy `useState` initialization from `localStorage`, synchronized updates via `useEffect`, and `e.stopPropagation()` on the card Heart button so toggling favorites does not trigger card navigation.

---

## 7. Performance Optimization Prompts
> "Optimize rendering and asset loading: apply `loading="lazy"` and `public/placeholder.svg` fallbacks on all poster images, wrap `MovieCard` in `React.memo`, memoize context values and callbacks with `useMemo` and `useCallback`, and clean up all `IntersectionObserver` and `AbortController` instances on unmount."

**Outcome:** Added `React.memo` to `MovieCard.jsx`, memoized `FavoritesContext` value and handlers, ensured `loading="lazy"` + `onError` fallback on posters, and verified clean unmount behavior.

---

## 8. AI Mood Matcher Prompts
> "Build an optional AI Mood Matcher (`MoodMatcher.jsx`, `src/services/geminiApi.js`, and Vercel serverless function `api/mood-match.js`) that sends the user's mood to `/api/mood-match`, asks Gemini to return exactly one movie title, searches TMDB for that title, and displays the resulting movie card—while keeping `GEMINI_API_KEY` strictly on the server and showing a clear configuration notice if unconfigured."

**Outcome:** Created `api/mood-match.js` and `MoodMatcher.jsx` with quick-mood preset chips, loading/error states, and graceful fallback messaging when running without `GEMINI_API_KEY` or serverless routing.
