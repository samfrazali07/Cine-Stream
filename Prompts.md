# Prompts used to build Cine-Stream

This file records the prompts that actually drove the build. Debugging sessions were not invented. The behaviors below were specified in the original sprint prompt and implemented directly, then checked against the live TMDB API.

## 1. Initial project planning prompt

The full product request was:

> PROJECT: CINE-STREAM — Netflix-Style Movie Discovery Platform
>
> Act as a Senior Full Stack React Developer and UI/UX Designer. Build a complete, professional, fully functional movie discovery website called Cine-Stream according to the Prodesk IT Sprint 08 requirements.
>
> Do not create just a static UI or frontend mockup. Build a fully working React application with real API integration, proper state management, performance optimization, and responsive design.

The same prompt required:

- React + Vite, hooks, React Router, TMDB, debounce, IntersectionObserver, localStorage
- Dark Netflix-inspired UI: background `#080B14`, secondary `#111827`, accent `#E50914`
- Navbar, hero, popular grid, search, infinite scroll, favorites, `/movie/:id`, mood matcher
- No hardcoded API secrets in source files
- `.env.example` containing `VITE_TMDB_KEY=2a2f94badbd9566c93da0236b9d2f64c`
- README, Prompts.md, and a production build

Planning decision from that prompt: keep the Vite `App.tsx` entry, put features in the requested component/page/hook/service folders, and use real TMDB responses instead of fixture data.

## 2. UI design prompts

UI direction came from the sprint prompt, not a separate design chat:

- Premium dark theme, glass where useful, rounded cards, hover motion, responsive navbar with hamburger, search icon, and optional theme toggle
- Hero with backdrop, title, overview, rating, release date, Watch Trailer, and More Info
- Cards with poster, title, year, rating, heart, and click-through

Image prompts actually sent while building:

- App icon: “App icon for a premium movie streaming brand, square, no text. A bold geometric film-reel monogram made of a crimson red circle with a sharp white play-triangle cutout, set on a deep navy #080B14 rounded square background. Minimal, flat, high-end, crisp edges, no letters, no watermark, no photorealism.”
- Stock searches: “empty luxury movie theater seats dark velvet spotlight cinematic”, “cinematic red and blue light bokeh dark abstract mood”, and “dark empty cinema screen projector beam no people”.

Those photos are used for the empty favorites state, mood panel, library header, and 404 screen. Movie posters and backdrops are TMDB images, not generated stand-ins.

## 3. TMDB API integration prompts

The sprint prompt named the required endpoints:

- `GET /movie/popular`
- `GET /search/movie`
- `GET /movie/{movie_id}`
- `GET /movie/{movie_id}/videos`

It also required loading, error, empty, and response validation states, plus `https://image.tmdb.org/t/p/w500/` for posters.

Verification prompt actually run against the network, not a fictional debug session:

```bash
curl "https://api.themoviedb.org/3/movie/popular?api_key=$VITE_TMDB_KEY&language=en-US&page=1"
```

The key from `.env.example` returned HTTP 200 and a real `results` array (the first title at the time of the check was Iron Man). The client reads `import.meta.env.VITE_TMDB_KEY` and does not embed the key as a string literal in `src/`.

## 4. Infinite scroll prompts

Specified in the original sprint prompt:

- Start at page 1
- Observe an invisible element at the bottom of the grid
- Append with `setMovies(prev => [...prev, ...newMovies])`
- Prevent duplicate requests and duplicate ids
- Stop at the last page
- Show a loading indicator
- Do not use pagination buttons

No separate “infinite scroll is broken” prompt was issued. The implementation lives in `useInfiniteScroll.js`, `usePagedMovies.js`, and `MovieGrid.jsx`. The observer is disconnected on cleanup and while a page is already loading, so a visible sentinel cannot fire overlapping requests.

## 5. Debouncing prompts

Specified in the original sprint prompt:

- Reusable debounce hook
- 500ms after the user stops typing
- Do not request on every keystroke
- Show a search loading state
- Helpful empty state
- Ignore or cancel outdated responses

`useDebounce.js` exports `SEARCH_DEBOUNCE_MS = 500`. `SearchBar.jsx` reports the debounced value. Navbar and movies search pass an `AbortController` so an older response cannot overwrite a newer one. The field shows “Waiting” during the pause and “Searching” while the request is in flight.

## 6. Favorites and localStorage prompts

Specified in the original sprint prompt:

- Heart on every card
- Add and remove
- Store movie objects in localStorage
- Restore after reload
- No duplicate ids
- `/favorites` route, remove action, and an empty state

No separate localStorage debugging prompt was issued. The store key is `cine-stream-favorites`. `useFavorites.js` reads on startup, writes after changes, and listens for `storage` events so another tab stays in sync.

## 7. Performance optimization prompts

Specified in the original sprint prompt:

- `React.memo` where useful
- `useCallback` and `useMemo` where appropriate
- Debounced search
- IntersectionObserver cleanup
- API request cleanup
- Duplicate request prevention
- Lazy posters

Applied without a follow-up optimization prompt:

- `MovieCard` is memoized
- Favorite toggles and page fetchers are wrapped in `useCallback`
- Favorite context value and the favorites sort list use `useMemo`
- TMDB GET responses are cached in memory for five minutes
- Poster images use `loading="lazy"` and fall back to an inline placeholder if the file 404s

## 8. AI integration prompts

Specified in the original sprint prompt:

- User mood in, exactly one movie title out of Gemini, then that title into TMDB search
- Protect the Gemini key with a backend/serverless function
- Never expose the AI secret in frontend code
- Loading and error states
- Invalid AI responses handled
- If Gemini is not configured, keep the app working and show a configuration message

Documentation lookup used while writing `api/mood.js`:

> Google Gemini API generateContent model name 2026 REST endpoint

The function calls `POST /v1beta/models/{model}:generateContent` and defaults the model to `gemini-2.5-flash`, overridable with `GEMINI_MODEL`. The browser only calls `/api/mood`. A missing function or a 503 with `configured: false` is treated as “not configured”, and the mood panel says so before showing a labeled local TMDB match.
