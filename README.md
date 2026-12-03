# 🎬 Cine-Stream — Netflix-Lite Movie Explorer

Cine-Stream is a responsive, Netflix-inspired movie discovery single-page app built with
**React + Vite** and the **OMDb API**. Search films as you type, scroll endlessly through the
results, open any title for the full details, and keep a personal list of favorites that
survives a page reload.

> **Sprint 8 focus:** performance optimisation, infinite scroll, debouncing and client-side polish.

**Live demo:** _add your Vercel URL here after deploying_

Movie data and posters are provided by the [OMDb API](https://www.omdbapi.com/).

---

## Table of contents

1. [Screenshots](#screenshots)
2. [Features](#features)
3. [Tech stack](#tech-stack)
4. [OMDb API integration](#omdb-api-integration)
5. [How the key features work](#how-the-key-features-work)
6. [Project structure](#project-structure)
7. [Getting started](#getting-started)
8. [Environment variables](#environment-variables)
9. [Production build](#production-build)
10. [Deploying to Vercel](#deploying-to-vercel)
11. [Testing checklist](#testing-checklist)
12. [Notes and limitations](#notes-and-limitations)
13. [Credits](#credits)

---

## Screenshots

| Home | Movies (search + infinite scroll) |
| --- | --- |
| ![Home page](docs/screenshots/home.jpg) | ![Movies page](docs/screenshots/movies.jpg) |

| Movie details | My Favorites |
| --- | --- |
| ![Movie details page](docs/screenshots/details.jpg) | ![Favorites page](docs/screenshots/favorites.jpg) |

| Mobile — Home | Mobile — Movies |
| --- | --- |
| <img src="docs/screenshots/mobile-home.jpg" alt="Home page on a phone" width="280" /> | <img src="docs/screenshots/mobile-movies.jpg" alt="Movies page on a phone" width="280" /> |

> The hero features a different movie on each visit, so your Home page will not look
> identical. Replace these images with your own at any time (`docs/screenshots/`).

---

## Features

### Discovery

- **Cinematic hero** built from a real OMDb movie: title, year, IMDb rating, genres, plot,
  _Explore Movies_ and _View Details_ buttons. The poster is also used — blurred and
  darkened — as a backdrop.
- **Curated Home sections**: Trending, Action, Sci-Fi and Adventure rows plus Popular
  Searches. OMDb has no "popular" endpoint, so every row is built from a few real search
  requests whose results are combined and de-duplicated by `imdbID`.
- Rows below the fold **load only when you scroll near them** (IntersectionObserver).

### Search (debounced)

- Search by title **as you type**, from the navbar or the Movies page.
- Custom `debounce()` utility with a delay of **exactly 500 ms** — typing "Batman" sends
  one request, not six. A thin progress line under the input shows the countdown.
- Outdated requests are **cancelled with `AbortController`**; a stale response can never
  overwrite a newer search.
- Clear-input button, _Search_ button (searches immediately), _Clear search_ button and a
  friendly "no results" message.
- The query lives in the URL (`/movies?q=batman`), so results are shareable and the Back
  button works.

### Infinite scroll

- Native **IntersectionObserver** watching an invisible sentinel `<div>` below the grid —
  no scroll libraries.
- Loads page 1, then 2, 3, … of the **same query**, appending with
  `setMovies(previousMovies => [...previousMovies, ...newMovies])`.
- Duplicates are skipped by `imdbID`, only one request runs at a time, pagination resets
  for every new search, and observing stops when OMDb has no more results.
- Loading skeletons at the bottom, an end-of-list message, and a retry button if a page
  fails to load.

### Favorites

- Heart button on every card, in the hero and on the details page.
- Stored in **localStorage** and restored after a reload; duplicates are impossible
  because `imdbID` is the unique key. Open tabs stay in sync.
- Dedicated `/favorites` page with remove buttons, _Clear all_ and an empty state.

### Movie details

- `/movie/:id` shows the poster, title, year, runtime, genres, IMDb rating (plus other
  ratings), plot, director, actors, writer, language, country, release date, box office
  and awards.
- Loading skeleton, invalid-ID handling and API error handling with retry.
- **Watch Trailer** opens a YouTube search for `"<title> official trailer"` in a new tab
  (`rel="noopener noreferrer"`). OMDb does not provide trailer URLs, so none are invented.

### Performance

- 500 ms debounced search, aborted stale requests, single in-flight request for pagination.
- All posters use `loading="lazy"`, `decoding="async"` and a fixed 2:3 aspect ratio
  (no layout shift). The hero image is loaded eagerly because it is above the fold.
- API responses are cached for 30 minutes (memory + `sessionStorage`).
- `React.memo` cards with stable callbacks: toggling one favorite re-renders one card.
- Timers, observers, event listeners and requests are cleaned up on unmount.

### Polish and resilience

- Premium dark UI: glassmorphism navbar, skeleton loaders, smooth transitions, responsive
  mobile-first layout with a mobile menu.
- Posters that are `"N/A"`, missing or broken are replaced by a styled placeholder.
- Clear configuration message when the API key is missing — the app never crashes.
- Friendly messages for an invalid key, the daily request limit, network problems and
  timeouts.
- Back/Forward restores the loaded list and your scroll position.
- Professional 404 page, error boundary, keyboard focus styles, ARIA labels and
  `prefers-reduced-motion` support.

---

## Tech stack

| Area | Technology |
| --- | --- |
| UI | React 19 (function components + hooks), JavaScript (JSX) |
| Build tool | Vite 7 |
| Routing | React Router DOM 7 |
| Styling | Plain CSS3 (custom properties, grid, flexbox, container units, animations) |
| Data | OMDb API via the native Fetch API + `AbortController` |
| Infinite scroll | Native IntersectionObserver API |
| Persistence | `localStorage` (favorites), `sessionStorage` (response cache) |
| Icons | Lucide React |
| Fonts | Bebas Neue + Inter (Google Fonts) |

---

## OMDb API integration

All network code lives in [`src/services/omdb.js`](src/services/omdb.js).
Base URL: `https://www.omdbapi.com/`

| Purpose | Request | Used by |
| --- | --- | --- |
| Search movies | `GET /?apikey=KEY&s=batman&type=movie&page=1` | Movies page, Home rows |
| Movie details | `GET /?apikey=KEY&i=tt0372784&plot=full` | Details page |
| Movie by title | `GET /?apikey=KEY&t=Inception&type=movie` | Hero, short-title fallback |

- Parameters are encoded with `URLSearchParams`, so titles such as `Fast & Furious` are safe.
- **Posters:** OMDb returns complete poster URLs. The `Poster` field is used directly.
- **Home sections:** the search terms are listed in
  [`src/utils/constants.js`](src/utils/constants.js). The top results of each search are
  interleaved and de-duplicated by `imdbID`. No movie objects are hard-coded.
- **Pagination:** OMDb returns 10 results per page (`page=1…100`) for one specific query,
  which is exactly how infinite scroll uses it.

### Error handling

OMDb reports most problems as `{ "Response": "False", "Error": "…" }` with HTTP 200.
The service converts them into errors with a stable `code`:

| OMDb message | What the app does |
| --- | --- |
| `Movie not found!` | Empty result → "No movies found" message / end of the list |
| `Too many results.` | Tries an exact title lookup (`?t=`), e.g. for "Up"; otherwise asks for a longer query |
| `Incorrect IMDb ID.` / `Error getting data.` | "We couldn't find that movie" |
| `Invalid API key!` (HTTP 401) | Configuration notice |
| `Request limit reached!` | "Daily request limit reached" |
| Network failure / no response in 12 s | Friendly message with a _Try again_ button |

### Request budget

The free OMDb plan allows **1,000 requests per day**. Cine-Stream keeps usage low by
debouncing the search, caching responses for 30 minutes, lazy-loading Home rows and
validating IMDb IDs before requesting them.

---

## How the key features work

| Feature | Where to look |
| --- | --- |
| `debounce(fn, delay)` utility | [`src/utils/helpers.js`](src/utils/helpers.js) |
| `useDebounce` hook (500 ms) | [`src/hooks/useDebounce.js`](src/hooks/useDebounce.js) |
| Search input | [`src/components/SearchBar.jsx`](src/components/SearchBar.jsx) |
| Paginated search state, dedupe, abort | [`src/hooks/useMovieSearch.js`](src/hooks/useMovieSearch.js) |
| IntersectionObserver sentinel | [`src/hooks/useInfiniteScroll.js`](src/hooks/useInfiniteScroll.js) |
| Favorites (Context + localStorage) | [`src/context/FavoritesContext.jsx`](src/context/FavoritesContext.jsx), [`src/hooks/useFavorites.js`](src/hooks/useFavorites.js) |
| Lazy poster + placeholder | [`src/components/Poster.jsx`](src/components/Poster.jsx) |
| Routes | [`src/App.jsx`](src/App.jsx) |

**Debounce flow:** every keystroke restarts a 500 ms timer → when it fires, the query is
written to the URL → `useMovieSearch` aborts the previous request, resets pagination and
fetches page 1.

**Infinite scroll flow:** the sentinel enters the observer's margin → `loadMore()` →
page _n + 1_ of the same query is fetched (a lock prevents parallel requests) → new movies
are appended → when OMDb reports no more results, the observer is disconnected.

---

## Project structure

```text
cine-stream/
├── index.html
├── vercel.json              # SPA rewrites + clean URLs on Vercel
├── .env.example             # copy to .env and add your key
├── README.md
├── Prompts.md               # AI-assisted development log (yours to fill in)
├── docs/screenshots/
└── src/
    ├── main.jsx             # entry point
    ├── App.jsx              # providers, layout and routes
    ├── index.css            # all styles (plain CSS3)
    ├── components/
    │   ├── Navbar.jsx  Hero.jsx  SearchBar.jsx  Footer.jsx  Brand.jsx
    │   ├── MovieCard.jsx  MovieGrid.jsx  MovieRow.jsx  Poster.jsx
    │   ├── LoadingSkeleton.jsx  StatusMessage.jsx  ApiKeyNotice.jsx
    │   ├── PopularSearches.jsx  BackToTop.jsx
    │   └── AppRouter.jsx  ScrollManager.jsx  ErrorBoundary.jsx
    ├── pages/
    │   ├── Home.jsx  Movies.jsx  Favorites.jsx
    │   └── MovieDetailsPage.jsx  NotFound.jsx
    ├── hooks/
    │   ├── useDebounce.js  useInfiniteScroll.js  useFavorites.js
    │   └── useMovieSearch.js  useAsyncData.js  useInView.js  useDocumentTitle.js
    ├── context/FavoritesContext.jsx
    ├── services/omdb.js     # the only file that talks to the network
    └── utils/
        ├── helpers.js       # debounce, dedupe, formatters, link builders
        └── constants.js     # search terms, delays, storage keys
```

### Routes

| Path | Page |
| --- | --- |
| `/` | Home |
| `/movies` (optionally `?q=term`) | Movie discovery + search |
| `/favorites` | My Favorites |
| `/movie/:id` | Movie details (`:id` is an IMDb ID) |
| anything else | 404 page |

---

## Getting started

### Prerequisites

- Node.js 20.19 or newer (required by Vite 7) and npm
- A free OMDb API key: <https://www.omdbapi.com/apikey.aspx> (activate it from the email)

### Installation

```bash
git clone https://github.com/<your-username>/cine-stream.git
cd cine-stream
npm install
```

### Environment variable setup

```bash
cp .env.example .env
```

Open `.env` and replace the placeholder with your own key:

```bash
VITE_OMDB_API_KEY=YOUR_OMDB_API_KEY
```

### Local development

```bash
npm run dev
```

Open the URL printed in the terminal (usually <http://localhost:5173>).
Restart the dev server whenever you change `.env`.

If the key is missing, the app still runs and shows a setup message instead of movies.

---

## Environment variables

| Variable | Required | Description |
| --- | --- | --- |
| `VITE_OMDB_API_KEY` | Yes | Your OMDb API key. Read with `import.meta.env.VITE_OMDB_API_KEY`. |
| `VITE_ROUTER_MODE` | No | `browser` (clean URLs) or `hash` (`/#/movies`). Leave unset for automatic selection. |

**Security note:** every `VITE_` variable is embedded in the JavaScript bundle and is
therefore visible in the browser. That is acceptable for a free OMDb key, but:

- never commit `.env` (it is listed in `.gitignore`),
- never paste the key into the README, `Prompts.md`, screenshots or a demo video,
- use a small serverless proxy if you ever need a key to stay private.

---

## Production build

```bash
npm run build      # outputs to dist/
npm run preview    # serves the production build locally
```

### Routing modes

| Where it runs | URLs | Why |
| --- | --- | --- |
| `npm run dev` | `/movies`, `/movie/tt0372784` | The Vite dev server serves `index.html` for every path |
| Vercel | `/movies`, `/movie/tt0372784` | `vercel.json` adds SPA rewrites and builds with `VITE_ROUTER_MODE=browser` |
| Any other static host / `npm run preview` | `/#/movies` | Hash URLs never cause a server 404 on refresh |

To preview the clean-URL build locally:

```bash
VITE_ROUTER_MODE=browser npm run build && npm run preview
```

---

## Deploying to Vercel

1. Push the project to a GitHub repository (check that `.env` is **not** committed).
2. On <https://vercel.com>, choose **Add New → Project** and import the repository.
   Vercel detects Vite automatically.
3. Under **Environment Variables**, add `VITE_OMDB_API_KEY` with your key
   (Production, Preview and Development).
4. Leave the build settings on their defaults — [`vercel.json`](vercel.json) already
   defines the build command, the output folder (`dist`) and the SPA rewrites.
5. Click **Deploy**.

Vite reads environment variables at build time, so **redeploy** after adding or changing
the key. If the deployed site shows "Add your OMDb API key", the variable is missing or
the project was not redeployed.

---

## Testing checklist

Open DevTools → Network (filter by `omdbapi`) and check:

- [ ] **API connection** — Home shows a hero movie and four rows.
- [ ] **Debounce** — type "batman" quickly on the Movies page: exactly one request, about
      500 ms after the last keystroke.
- [ ] **Abort** — with throttling set to "Slow 4G", type one title and then another: the
      first request is shown as _(canceled)_.
- [ ] **Infinite scroll** — scroll down on `/movies?q=batman`: requests for `page=2`,
      `page=3`, … with the same `s=batman`, one at a time.
- [ ] **No duplicates** — no movie appears twice in a list.
- [ ] **End of results** — a short list (e.g. "Pirates of the Caribbean") ends with a message.
- [ ] **Favorites** — add two movies, reload the page: both are still on `/favorites`.
- [ ] **Details** — open a movie: director, actors, plot, language, country and release
      date are shown; _Watch Trailer_ opens a YouTube search in a new tab.
- [ ] **Errors** — `/movie/abc` and `/movie/tt99999999` show friendly messages;
      an unknown URL shows the 404 page.
- [ ] **Placeholders** — search "Jurassic Park" and scroll: titles without a poster show
      the placeholder.
- [ ] **Missing key** — rename `.env`, restart: a setup message appears and nothing crashes.
- [ ] **Mobile** — at 390 px wide: mobile menu, two-column grid, no horizontal scrolling.
- [ ] **Build** — `npm run build` finishes without errors.

---

## Notes and limitations

- **No trailers in OMDb.** The trailer button opens a YouTube search instead.
- **No popular / genre endpoints in OMDb.** Home sections come from curated search terms.
- **Short queries.** OMDb answers "Too many results." for very short terms; the app then
  tries an exact title match.
- **Dead poster links.** A few poster URLs in OMDb's data no longer exist. The app shows a
  placeholder; the browser may still log the failed image request in the console.
- **Cache.** Responses are cached for 30 minutes per browser tab; reopen the tab to
  force fresh data.
- **Scaffold leftovers.** The project was generated from a Vite template whose
  `vite.config.ts` also registers a Tailwind CSS plugin and a single-file build plugin.
  Cine-Stream does not use Tailwind — every style is plain CSS3 in `src/index.css` — and
  the single-file plugin simply inlines the JS and CSS into `dist/index.html`. Both, and
  the tiny `src/App.tsx` re-export, are optional and can be removed.

---

## Credits

- Movie data and posters: [OMDb API](https://www.omdbapi.com/)
- Icons: [Lucide](https://lucide.dev/)
- Fonts: [Bebas Neue](https://fonts.google.com/specimen/Bebas+Neue) and
  [Inter](https://fonts.google.com/specimen/Inter)

Cine-Stream is a learning project and is not affiliated with Netflix, IMDb or OMDb.
