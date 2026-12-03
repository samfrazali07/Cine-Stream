/**
 * Small, framework-free helper functions used across the app.
 */

/* -------------------------------------------------------------------------- */
/* Debounce                                                                   */
/* -------------------------------------------------------------------------- */

/**
 * Custom debounce utility.
 *
 * Returns a new function that waits until `delay` milliseconds have passed
 * since it was last called before running `callback`. Every new call restarts
 * the countdown, so typing "Batman" quickly results in ONE call, not six.
 *
 * The returned function also has a `.cancel()` method to drop a pending call
 * (used for cleanup when a component unmounts).
 */
export function debounce(callback, delay = 500) {
  let timerId = null;

  function debounced(...args) {
    if (timerId !== null) clearTimeout(timerId);

    timerId = setTimeout(() => {
      timerId = null;
      callback(...args);
    }, delay);
  }

  debounced.cancel = () => {
    if (timerId !== null) {
      clearTimeout(timerId);
      timerId = null;
    }
  };

  return debounced;
}

/* -------------------------------------------------------------------------- */
/* Requests                                                                   */
/* -------------------------------------------------------------------------- */

/** True when a fetch was cancelled with an AbortController. */
export function isAbortError(error) {
  return error?.name === 'AbortError';
}

/* -------------------------------------------------------------------------- */
/* OMDb values                                                                */
/* -------------------------------------------------------------------------- */

/** OMDb uses the string "N/A" for missing data. */
export function hasValue(value) {
  if (value === null || value === undefined) return false;
  const text = String(value).trim();
  return text !== '' && text.toUpperCase() !== 'N/A';
}

/**
 * OMDb returns complete poster URLs, so we use the Poster field directly.
 * Returns null when the poster is missing or "N/A" (→ show a placeholder).
 */
export function getPosterUrl(poster) {
  if (!hasValue(poster)) return null;
  return /^https?:\/\//i.test(poster) ? poster : null;
}

/** "Action, Crime, Drama" → ["Action", "Crime", "Drama"] */
export function splitList(value) {
  if (!hasValue(value)) return [];
  return value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

/** "140 min" → "2h 20m" (null when the runtime is unknown). */
export function formatRuntime(runtime) {
  const minutes = Number.parseInt(runtime, 10);
  if (!hasValue(runtime) || Number.isNaN(minutes)) return null;

  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (hours === 0) return `${rest}m`;
  return rest === 0 ? `${hours}h` : `${hours}h ${rest}m`;
}

/** IMDb IDs look like "tt0372784" (tt + 7 to 10 digits). */
export function isValidImdbId(id) {
  return /^tt\d{7,10}$/.test(id ?? '');
}

/* -------------------------------------------------------------------------- */
/* Movie lists                                                                */
/* -------------------------------------------------------------------------- */

/** Keep only the fields the cards need (also what we store in favorites). */
export function toMovieSummary(movie) {
  return {
    imdbID: movie.imdbID,
    Title: movie.Title,
    Year: movie.Year,
    Type: movie.Type,
    Poster: movie.Poster,
  };
}

/** Remove duplicate movies, using imdbID as the unique key. */
export function dedupeMovies(movies = []) {
  const seenIds = new Set();
  const uniqueMovies = [];

  for (const movie of movies) {
    if (!movie?.imdbID || seenIds.has(movie.imdbID)) continue;
    seenIds.add(movie.imdbID);
    uniqueMovies.push(movie);
  }

  return uniqueMovies;
}

/**
 * Round-robin merge: [[a1, a2], [b1, b2]] → [a1, b1, a2, b2].
 * Used to mix the results of several curated searches into one row.
 */
export function interleave(lists) {
  const merged = [];
  const longest = Math.max(0, ...lists.map((list) => list.length));

  for (let index = 0; index < longest; index += 1) {
    for (const list of lists) {
      if (index < list.length) merged.push(list[index]);
    }
  }

  return merged;
}

/* -------------------------------------------------------------------------- */
/* Links                                                                      */
/* -------------------------------------------------------------------------- */

/** In-app link to the Movies page for a search term (safely encoded). */
export function getMoviesPath(query) {
  const term = (query ?? '').trim();
  return term ? `/movies?${new URLSearchParams({ q: term })}` : '/movies';
}

/**
 * OMDb has no trailer data, so "Watch Trailer" opens a YouTube search for
 * "<title> official trailer". URLSearchParams encodes the title safely.
 */
export function getTrailerSearchUrl(title) {
  const params = new URLSearchParams({ search_query: `${title} official trailer` });
  return `https://www.youtube.com/results?${params}`;
}

export function getImdbUrl(imdbID) {
  return `https://www.imdb.com/title/${encodeURIComponent(imdbID)}/`;
}

/* -------------------------------------------------------------------------- */
/* Text                                                                       */
/* -------------------------------------------------------------------------- */

/** 1748238 → "1,748,238" */
export function formatNumber(value) {
  return new Intl.NumberFormat('en-US').format(value);
}

/** pluralize(1, 'movie') → "movie", pluralize(3, 'movie') → "movies" */
export function pluralize(count, singular, plural = `${singular}s`) {
  return count === 1 ? singular : plural;
}
