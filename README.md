# Cine-Stream — Netflix-Style Movie Discovery Platform

**Cine-Stream** is a modern, responsive movie discovery Single Page Application (SPA) built with React.js, Vite, and the TMDB REST API. Designed with a Netflix-inspired dark interface (`#080B14`), glassmorphism accents, and smooth micro-interactions, it lets users browse popular films, watch YouTube trailers, search in real time with debouncing, curate persistent favorites, and discover movies by mood using Google Gemini AI.

---

## Features

- **Cinematic Hero Banner**: Showcases a featured popular movie with high-resolution backdrop art, rating, release date, overview, **More Info** navigation, and an interactive **Watch Trailer** modal powered by YouTube.
- **Popular Movies & Responsive Grid**: Fetches real-time popular movies from TMDB (`GET /movie/popular`) with lazy-loaded posters (`loading="lazy"`) and a custom SVG fallback (`public/placeholder.svg`) for missing artwork.
- **500ms Debounced Search**: Real-time title search (`GET /search/movie`) using a reusable `useDebounce` hook and `AbortController` to cancel stale in-flight requests and prevent unnecessary API calls on every keystroke.
- **Native Infinite Scroll**: Powered by the browser `IntersectionObserver` API (`useInfiniteScroll`), automatically appending new pages without pagination buttons while deduplicating movie IDs and stopping cleanly at the final page.
- **Persistent Favorites System**: One-click Heart toggle on any movie card or details page, persisted in `localStorage` and accessible via the dedicated `/favorites` route with empty-state handling.
- **Dynamic Movie Details (`/movie/:id`)**: Displays backdrop, poster, tagline, rating, release date, runtime, original language, genres, full overview, embedded official trailer, and similar movies.
- **AI Mood Matcher (Optional Advanced Feature)**: Describe your mood (e.g., *"I am feeling sad but want an action movie"*) to a secure serverless endpoint (`/api/mood-match`) backed by Google Gemini, which recommends a single title and fetches its live TMDB card. Gracefully displays a configuration notice if `GEMINI_API_KEY` is not set.
- **Theme Toggle & Mobile Navigation**: Includes a responsive hamburger menu for mobile screens and a dark/light theme toggle persisted in `localStorage`.

---

## Technologies Used

- **Frontend**: React 18, Vite 6, React Router DOM v7
- **Styling**: Modern CSS3 (CSS Custom Properties, CSS Grid, Flexbox, Glassmorphism)
- **HTTP Client**: Axios (with `AbortController` support)
- **Icons**: Lucide React
- **Browser APIs**: `IntersectionObserver`, `localStorage`, `AbortController`
- **External APIs**: TMDB REST API v3, Google Gemini API (via Vercel Serverless Function)

---

## Installation Instructions

1. **Clone the repository**
   ```bash
   git clone <your-repository-url>
   cd Cine-Stream
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

---

## Obtaining a TMDB API Key

1. Create a free account at [The Movie Database (TMDB)](https://www.themoviedb.org/).
2. Go to **Settings -> API** and request/generate an **API Key (v3 auth)**.
3. Copy your API Key.

---

## Environment Variable Configuration

1. Copy `.env.example` to `.env`:
   ```powershell
   Copy-Item .env.example .env
   ```
2. Open `.env` and set your TMDB key:
   ```env
   VITE_TMDB_KEY=your_tmdb_api_key_here
   ```
3. *(Optional)* To enable the **AI Mood Matcher**, obtain a Gemini API key from [Google AI Studio](https://aistudio.google.com/) and set `GEMINI_API_KEY` in your server environment (do **not** prefix it with `VITE_`, so it is never bundled into client-side JavaScript).

---

## Running Locally

Start the Vite development server:
```bash
npm run dev
```
Open `http://localhost:5173` in your browser.

Restart the Vite server after changing `.env`. Do not use the VS Code Live Server extension: it serves files statically and does not compile the React app or load Vite environment variables.

To test the `/api/mood-match` serverless function locally alongside the frontend, install the Vercel CLI and run:
```bash
vercel dev
```

To create a production build and preview it locally:
```bash
npm run build
npm run preview
```

---

## Deployment Instructions (Vercel)

1. Push your code to a GitHub repository (ensure `.env` is ignored via `.gitignore`).
2. Log in to [Vercel](https://vercel.com/) and click **Add New -> Project**.
3. Import your GitHub repository.
4. Vercel automatically detects **Vite** (`npm run build`, output directory `dist`).
5. Under **Environment Variables**, add:
   - `VITE_TMDB_KEY` = your TMDB v3 API key
   - `GEMINI_API_KEY` = *(optional)* your Google Gemini API key for the AI Mood Matcher
   Set these before deploying; Vite embeds `VITE_*` variables during the build, so redeploy after changing them.
6. Click **Deploy**. `vercel.json` is included to route all SPA paths (`/favorites`, `/movie/:id`) cleanly to `index.html`.

---

## Screenshots

> Add screenshots of your running Cine-Stream application here after deployment:
> - **Home & Hero Section** (`screenshots/home-hero.png`)
> - **Search & Infinite Scroll Grid** (`screenshots/movie-grid.png`)
> - **Movie Details & Trailer** (`screenshots/movie-details.png`)
> - **My Favorites Page** (`screenshots/favorites.png`)
> - **AI Mood Matcher** (`screenshots/mood-matcher.png`)
