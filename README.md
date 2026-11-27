# Cine-Stream

Cine-Stream is a dark, cinematic movie discovery app. It loads real titles from TMDB, searches with a 500ms debounce, infinitely scrolls the catalog, and keeps a private favorites list in the browser.

The interface is inspired by a late-night screening room: ink backgrounds, a crimson accent, condensed display type, and posters that lift on hover. It is a single-page React app, not a static mock.

## Features

- Home hero with a live trending backdrop, rating, release date, trailer, and more-info link
- Popular movies in a responsive grid, loaded from TMDB and extended with infinite scroll
- Trending and top-rated rows
- Title search that waits 500ms after typing stops, ignores outdated responses, and explains empty results
- Movie cards with poster, title, year, TMDB rating, favorite heart, and a details route
- Favorites saved in `localStorage`, restored on refresh, with a dedicated `/favorites` page and remove/clear actions
- Movie details at `/movie/:id` with backdrop, poster, overview, genres, runtime, language, rating, trailer, cast, and similar titles
- AI Mood Matcher powered by the Google Gemini API. It asks for one title, then looks that title up on TMDB
- If Gemini is busy or the key is missing, a labeled local TMDB match still appears
- Lazy-loaded posters and a placeholder when artwork is missing
- Light and dark themes
- Responsive navbar with search, favorites count, and a mobile menu

## Technologies

- React 19 and Vite
- React Router
- React hooks (`useState`, `useEffect`, `useCallback`, `useMemo`, `useRef`)
- Tailwind CSS 4 plus custom CSS
- TMDB REST API via `fetch`
- `IntersectionObserver` for infinite scroll
- `localStorage` for favorites and theme
- Google Gemini API (`gemini-3.5-flash-lite`, with fallback models) plus `api/mood.js` for hosted deploys

## Installation

```bash
npm install
cp .env.example .env
npm run dev
```

Open the URL Vite prints, usually `http://localhost:5173`.

## TMDB API key

1. Create a free account at [themoviedb.org](https://www.themoviedb.org/).
2. Open **Settings → API** and request an API key (developer).
3. Copy the v3 API key.
4. Put it in `.env`:

```bash
VITE_TMDB_KEY=your_v3_key_here
```

Restart the dev server after changing `.env`. Vite only exposes variables that start with `VITE_`. TMDB’s v3 key is a client key — restrict its referrer in the TMDB dashboard for production. Do not commit a private `.env`. The sprint example key is listed in `.env.example` so the project can be configured quickly; replace it with your own key before a public deploy.

## Environment variables

| Name | Where | Purpose |
| --- | --- | --- |
| `VITE_TMDB_KEY` | `.env`, build time | TMDB v3 key used by the browser |
| `GEMINI_API_KEY` | Server / `.env` | Gemini Auth key (`AQ.`) for `/api/mood` |
| `VITE_GEMINI_API_KEY` | Build time | Same key, used by the static app so Mood Matcher can call Gemini directly |
| `GEMINI_MODEL` / `VITE_GEMINI_MODEL` | Optional | Defaults to `gemini-3.5-flash-lite`, then falls back to `gemini-3.8-flash` |

The included Gemini Auth key is loaded from `.env` at build time. If that key is removed, the rest of the app still works and the mood matcher falls back to a labeled TMDB match.

## Scripts

```bash
npm run dev      # local development
npm run build    # production build
npm run preview  # preview the production build
```

## Routes

- `/` — hero, mood matcher, rows, infinite popular grid
- `/movies` — collections, genres, debounced search, infinite results
- `/favorites` — saved titles
- `/movie/:id` — details, trailer, similar movies
- anything else — 404

Press `/` to open search. Search requests are not sent until the query is at least 2 characters and 500ms have passed since the last keystroke.

## Infinite scroll

The popular grid and the movies page observe a sentinel at the bottom of the list. When it enters the viewport, the next TMDB page is appended:

```js
setMovies((prev) => uniqueById([...prev, ...results]));
```

In-flight requests are blocked, aborted when the query changes, and stopped when TMDB reports no further pages or a page adds no new ids.

## Favorites

Hearts toggle a movie object in `localStorage` under `cine-stream-favorites`. Duplicates are rejected by id. The list survives refresh. Remove a title from its card or clear the whole list from My Favorites.

## AI mood matcher

In this static build the browser calls Gemini directly with `VITE_GEMINI_API_KEY` (`x-goog-api-key` on `generativelanguage.googleapis.com`). Gemini must reply with exactly one movie title. That title is searched on TMDB and shown as a card.

`api/mood.js` is the optional Vercel path. It reads `GEMINI_API_KEY` on the server and tries `gemini-3.5-flash-lite`, then `gemini-3.8-flash` if a model is busy. Local `npm run dev` uses the direct key, so Mood Matcher works without `vercel dev`.

## Deploy on Vercel

1. Push the repository.
2. Import the project in Vercel.
3. Set `VITE_TMDB_KEY` before the first production build.
4. Optionally set `GEMINI_API_KEY` and `GEMINI_MODEL`.
5. Deploy. `vercel.json` rewrites non-API routes to `index.html` so React Router can handle `/movie/:id` and `/favorites`.

## Attribution

Movie data and images are provided by [TMDB](https://www.themoviedb.org/). This product uses the TMDB API but is not endorsed or certified by TMDB.

House photography is from Pexels (Tima Miroshnichenko, Donald Tong, Uday Veeru, HamZa NOUASRIA).

## Screenshots

Capture these after `npm run dev`. Paths below are suggestions for a `/docs` folder; they are not generated automatically.

| Screen | Suggested file |
| --- | --- |
| Home hero and popular grid | `docs/home.png` |
| Debounced search with results | `docs/search.png` |
| Movie details and trailer | `docs/details.png` |
| Favorites, including the empty state | `docs/favorites.png` |
| Mood matcher configuration / match | `docs/mood.png` |
| Mobile navigation | `docs/mobile.png` |

## Project structure

```text
src/
  components/   Navbar, Hero, MovieCard, MovieGrid, SearchBar, Loading, Footer, MoodMatcher
  pages/        Home, Movies, Favorites, MovieDetails, NotFound
  hooks/        useDebounce, useInfiniteScroll, useFavorites, usePagedMovies
  services/     tmdbApi, geminiApi
  context/      FavoritesContext, ThemeContext
  utils/        helpers
  App.tsx       route shell (Vite entry)
api/mood.js     server-only Gemini function
public/placeholder.svg
.env.example
```

The Vite template entry is `src/main.tsx` and `src/App.tsx`. Feature modules are plain JavaScript so the data layer stays easy to read.
