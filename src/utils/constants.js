/**
 * App-wide constants.
 *
 * Nothing in this file is movie data. These are only the *search terms* and
 * *titles* we ask OMDb about — every title, year, rating and poster shown in
 * the UI comes from a real OMDb API response.
 */

export const APP_NAME = 'Cine-Stream';

/** The search waits until the user has stopped typing for exactly 500ms. */
export const SEARCH_DEBOUNCE_MS = 500;

/** OMDb needs at least a couple of characters to return useful matches. */
export const MIN_SEARCH_LENGTH = 2;

/** OMDb always returns 10 results per page and stops at page 100. */
export const OMDB_PAGE_SIZE = 10;
export const OMDB_MAX_PAGE = 100;

/** localStorage key used by the Favorites feature. */
export const FAVORITES_STORAGE_KEY = 'cine-stream:favorites';

/** id of the big search input on the Movies page (the navbar can focus it). */
export const MOVIE_SEARCH_INPUT_ID = 'movie-search-input';

/** Quick-search chips shown on the Home and Movies pages. */
export const POPULAR_SEARCHES = [
  'Batman',
  'Avengers',
  'Spider-Man',
  'Harry Potter',
  'Fast & Furious',
  'Mission Impossible',
  'Jurassic Park',
  'Transformers',
];

/** What the Movies page browses (with infinite scroll) before the user types. */
export const DEFAULT_DISCOVERY_QUERY = POPULAR_SEARCHES[0];

/** One of these is looked up by title (`?t=`) for the Home hero on each visit. */
export const HERO_TITLES = [
  'Inception',
  'The Dark Knight',
  'Interstellar',
  'Dune: Part Two',
  'Mad Max: Fury Road',
  'Avengers: Endgame',
  'Spider-Man: Across the Spider-Verse',
  'Oppenheimer',
  'Top Gun: Maverick',
  'Gladiator',
  'The Matrix',
  'Blade Runner 2049',
];

/**
 * OMDb has no "popular" or "genre" endpoint, so each Home section is built
 * from a few curated searches. The results are combined and de-duplicated
 * by imdbID (see getCuratedMovies in services/omdb.js).
 */
export const HOME_SECTIONS = [
  {
    id: 'trending',
    title: 'Trending Movies',
    description: 'The franchises everyone keeps coming back to.',
    queries: ['Batman', 'Avengers', 'Spider-Man', 'Harry Potter'],
  },
  {
    id: 'action',
    title: 'Action Movies',
    description: 'High-octane chases, heists and showdowns.',
    queries: ['Mission Impossible', 'Fast & Furious', 'John Wick', 'Die Hard'],
  },
  {
    id: 'sci-fi',
    title: 'Sci-Fi Movies',
    description: 'Galaxies far away and futures close to home.',
    queries: ['Star Wars', 'Transformers', 'Matrix', 'Alien'],
  },
  {
    id: 'adventure',
    title: 'Adventure Movies',
    description: 'Lost worlds, hidden treasure and open seas.',
    queries: ['Jurassic Park', 'Jurassic World', 'Indiana Jones', 'Pirates of the Caribbean'],
  },
];

/** How many of the top results we keep from each curated search. */
export const RESULTS_PER_CURATED_SEARCH = 4;
