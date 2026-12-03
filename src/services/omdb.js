/**
 * OMDb API service — the ONLY place in the app that talks to the network.
 *
 * Endpoints used (https://www.omdbapi.com/):
 *   Search   ?apikey=KEY&s=batman&type=movie&page=1
 *   Details  ?apikey=KEY&i=tt0372784&plot=full
 *   By title ?apikey=KEY&t=Inception&type=movie
 *
 * The API key is read from the VITE_OMDB_API_KEY environment variable and is
 * never written in the source code.
 */

import { OMDB_MAX_PAGE, OMDB_PAGE_SIZE, RESULTS_PER_CURATED_SEARCH } from '../utils/constants';
import { dedupeMovies, getPosterUrl, interleave, isAbortError, toMovieSummary } from '../utils/helpers';

const BASE_URL = 'https://www.omdbapi.com/';
const API_KEY = (import.meta.env.VITE_OMDB_API_KEY ?? '').trim();

/** False when .env is missing or still contains the placeholder value. */
export const isApiKeyConfigured = API_KEY !== '' && API_KEY !== 'YOUR_OMDB_API_KEY';

const REQUEST_TIMEOUT_MS = 12000;

/* -------------------------------------------------------------------------- */
/* Errors                                                                     */
/* -------------------------------------------------------------------------- */

export const OMDB_ERROR = {
  MISSING_API_KEY: 'MISSING_API_KEY',
  INVALID_API_KEY: 'INVALID_API_KEY',
  RATE_LIMIT: 'RATE_LIMIT',
  NOT_FOUND: 'NOT_FOUND',
  TOO_MANY_RESULTS: 'TOO_MANY_RESULTS',
  INVALID_ID: 'INVALID_ID',
  NETWORK: 'NETWORK',
  TIMEOUT: 'TIMEOUT',
  UNKNOWN: 'UNKNOWN',
};

export class OmdbError extends Error {
  constructor(code, message) {
    super(message);
    this.name = 'OmdbError';
    this.code = code;
  }
}

/**
 * OMDb reports problems as { Response: "False", Error: "…" } — usually with
 * HTTP 200. This turns the message into an error with a stable `code`.
 */
function toOmdbError(apiMessage = '', params = {}) {
  const text = apiMessage.toLowerCase();

  if (text.includes('api key')) {
    return new OmdbError(OMDB_ERROR.INVALID_API_KEY, 'OMDb rejected the API key.');
  }
  if (text.includes('limit')) {
    return new OmdbError(OMDB_ERROR.RATE_LIMIT, 'The daily OMDb request limit has been reached.');
  }
  if (text.includes('too many results')) {
    return new OmdbError(OMDB_ERROR.TOO_MANY_RESULTS, 'That search matches too many titles.');
  }
  if (text.includes('not found')) {
    return new OmdbError(OMDB_ERROR.NOT_FOUND, 'No matching movie was found.');
  }
  if (text.includes('incorrect imdb id') || (params.i && text.includes('error getting data'))) {
    return new OmdbError(OMDB_ERROR.INVALID_ID, 'That IMDb ID does not match any title.');
  }
  return new OmdbError(OMDB_ERROR.UNKNOWN, apiMessage || 'OMDb returned an unexpected error.');
}

/** Errors caused by the API key / quota — retrying will not help. */
export function isServiceBlocked(error) {
  return [OMDB_ERROR.MISSING_API_KEY, OMDB_ERROR.INVALID_API_KEY, OMDB_ERROR.RATE_LIMIT].includes(
    error?.code,
  );
}

/** Friendly, user-facing copy for any error thrown by this service. */
export function describeError(error) {
  switch (error?.code) {
    case OMDB_ERROR.MISSING_API_KEY:
      return {
        title: 'OMDb API key required',
        message: 'Add VITE_OMDB_API_KEY to your .env file and restart the dev server.',
        canRetry: false,
      };
    case OMDB_ERROR.INVALID_API_KEY:
      return {
        title: 'OMDb rejected the API key',
        message:
          'Check VITE_OMDB_API_KEY in your .env file. New keys must be activated from the email OMDb sends you.',
        canRetry: false,
      };
    case OMDB_ERROR.RATE_LIMIT:
      return {
        title: 'Daily request limit reached',
        message: 'The free OMDb plan allows 1,000 requests per day. Please try again tomorrow.',
        canRetry: false,
      };
    case OMDB_ERROR.TOO_MANY_RESULTS:
      return {
        title: 'That search is too broad',
        message: 'Add a few more letters so OMDb can narrow things down.',
        canRetry: false,
      };
    case OMDB_ERROR.NOT_FOUND:
    case OMDB_ERROR.INVALID_ID:
      return {
        title: 'We couldn’t find that movie',
        message: 'It may have been removed, or the link might be incorrect.',
        canRetry: false,
      };
    case OMDB_ERROR.NETWORK:
      return {
        title: 'Connection problem',
        message: 'We couldn’t reach OMDb. Check your internet connection and try again.',
        canRetry: true,
      };
    case OMDB_ERROR.TIMEOUT:
      return {
        title: 'That took too long',
        message: 'OMDb did not respond in time. Please try again.',
        canRetry: true,
      };
    default:
      return {
        title: 'Something went wrong',
        message: error?.message || 'An unexpected error occurred. Please try again.',
        canRetry: true,
      };
  }
}

/* -------------------------------------------------------------------------- */
/* Response cache                                                             */
/* -------------------------------------------------------------------------- */
/*
 * Successful responses are cached for 30 minutes (memory + sessionStorage).
 * This makes Back/Forward navigation instant and protects the free plan's
 * limit of 1,000 requests per day.
 */

const CACHE_TTL_MS = 30 * 60 * 1000;
const CACHE_PREFIX = 'cine-stream:omdb:';
const memoryCache = new Map();

function readCache(key) {
  const now = Date.now();
  const inMemory = memoryCache.get(key);
  if (inMemory && inMemory.expires > now) return inMemory.data;

  try {
    const raw = window.sessionStorage.getItem(CACHE_PREFIX + key);
    if (!raw) return null;

    const entry = JSON.parse(raw);
    if (entry?.expires > now) {
      memoryCache.set(key, entry);
      return entry.data;
    }
    window.sessionStorage.removeItem(CACHE_PREFIX + key);
  } catch {
    // sessionStorage is unavailable (private mode, sandbox…) → memory cache only
  }
  return null;
}

function writeCache(key, data) {
  const entry = { data, expires: Date.now() + CACHE_TTL_MS };
  memoryCache.set(key, entry);

  try {
    window.sessionStorage.setItem(CACHE_PREFIX + key, JSON.stringify(entry));
  } catch {
    // Storage full or blocked → the in-memory cache still works
  }
}

/* -------------------------------------------------------------------------- */
/* Core request                                                               */
/* -------------------------------------------------------------------------- */

function createAbortError() {
  return new DOMException('The request was aborted.', 'AbortError');
}

/**
 * Sends one GET request to OMDb.
 * - `params` are encoded with URLSearchParams (safe for titles like "Fast & Furious")
 * - `signal` lets the caller cancel an outdated request (AbortController)
 * - Throws OmdbError for API/network problems, AbortError when cancelled
 */
async function request(params, { signal } = {}) {
  if (!isApiKeyConfigured) {
    throw new OmdbError(OMDB_ERROR.MISSING_API_KEY, 'The OMDb API key is not configured.');
  }
  if (signal?.aborted) throw createAbortError();

  const cacheKey = new URLSearchParams(params).toString().toLowerCase();
  const cached = readCache(cacheKey);
  if (cached) return cached;

  const url = `${BASE_URL}?${new URLSearchParams({ apikey: API_KEY, ...params })}`;

  // Our own controller lets us combine the caller's signal with a timeout.
  const controller = new AbortController();
  let timedOut = false;
  const timeoutId = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, REQUEST_TIMEOUT_MS);
  const forwardAbort = () => controller.abort();
  signal?.addEventListener('abort', forwardAbort, { once: true });

  try {
    const response = await fetch(url, { signal: controller.signal });

    // OMDb sends a JSON body even for errors such as HTTP 401 (invalid key).
    let data = null;
    try {
      data = await response.json();
    } catch (parseError) {
      if (isAbortError(parseError)) throw parseError;
    }

    if (data?.Response === 'False') throw toOmdbError(data.Error, params);
    if (!response.ok || !data) {
      throw new OmdbError(OMDB_ERROR.UNKNOWN, `OMDb responded with status ${response.status}.`);
    }

    writeCache(cacheKey, data);
    return data;
  } catch (error) {
    if (error instanceof OmdbError) throw error;

    if (isAbortError(error)) {
      if (timedOut && !signal?.aborted) {
        throw new OmdbError(OMDB_ERROR.TIMEOUT, 'OMDb took too long to respond.');
      }
      throw error; // cancelled by the caller → callers simply ignore it
    }

    throw new OmdbError(OMDB_ERROR.NETWORK, 'Unable to reach OMDb.');
  } finally {
    // Always clean up the timer and the abort listener.
    clearTimeout(timeoutId);
    signal?.removeEventListener('abort', forwardAbort);
  }
}

/* -------------------------------------------------------------------------- */
/* Public API                                                                 */
/* -------------------------------------------------------------------------- */

/**
 * Movie details by IMDb ID.
 * GET ?apikey=KEY&i=tt0372784&plot=full
 */
export function getMovieById(imdbID, { signal } = {}) {
  return request({ i: imdbID, plot: 'full' }, { signal });
}

/**
 * Best match for an exact title.
 * GET ?apikey=KEY&t=Inception&type=movie
 */
export function getMovieByTitle(title, { signal } = {}) {
  return request({ t: title.trim(), type: 'movie' }, { signal });
}

/**
 * One page (10 movies) of search results.
 * GET ?apikey=KEY&s=batman&type=movie&page=1
 *
 * Resolves to { movies, totalResults, page, hasMore }.
 * "No results" is not treated as an error — it resolves with an empty list.
 */
export async function searchMovies(query, page = 1, { signal } = {}) {
  const term = (query ?? '').trim();
  const emptyPage = { movies: [], totalResults: 0, page, hasMore: false };
  if (!term || page > OMDB_MAX_PAGE) return emptyPage;

  try {
    const data = await request({ s: term, type: 'movie', page: String(page) }, { signal });

    const movies = dedupeMovies((data.Search ?? []).map(toMovieSummary));
    const totalResults = Number.parseInt(data.totalResults, 10) || movies.length;
    const hasMore =
      movies.length > 0 && page * OMDB_PAGE_SIZE < totalResults && page < OMDB_MAX_PAGE;

    return { movies, totalResults, page, hasMore };
  } catch (error) {
    if (!(error instanceof OmdbError)) throw error;

    // "Movie not found!" simply means there are no (more) results.
    if (error.code === OMDB_ERROR.NOT_FOUND) return emptyPage;

    // "Too many results." happens for very short titles such as "Up" or "It".
    // Before giving up, check whether a movie has exactly that title.
    if (error.code === OMDB_ERROR.TOO_MANY_RESULTS && page === 1) {
      const exactMatch = await getMovieByTitle(term, { signal }).catch((titleError) => {
        if (isAbortError(titleError)) throw titleError;
        return null;
      });
      if (exactMatch) {
        return { movies: [toMovieSummary(exactMatch)], totalResults: 1, page, hasMore: false };
      }
    }

    throw error;
  }
}

/**
 * Builds one Home row from several curated searches.
 *
 * - runs the searches in parallel
 * - keeps the top results of each one and mixes them together
 * - removes duplicates by imdbID (e.g. "Jurassic Park" and "Jurassic World"
 *   both return "The Lost World: Jurassic Park")
 * - still works if some of the searches fail; throws only if ALL of them fail
 */
export async function getCuratedMovies(
  queries,
  { signal, perQuery = RESULTS_PER_CURATED_SEARCH } = {},
) {
  const settled = await Promise.allSettled(
    queries.map((query) => searchMovies(query, 1, { signal })),
  );
  if (signal?.aborted) throw createAbortError();

  const lists = settled
    .filter((result) => result.status === 'fulfilled')
    .map((result) => result.value.movies.slice(0, perQuery));

  if (lists.length === 0) throw settled[0].reason;

  const combined = dedupeMovies(interleave(lists));
  const withPoster = combined.filter((movie) => getPosterUrl(movie.Poster));
  const withoutPoster = combined.filter((movie) => !getPosterUrl(movie.Poster));

  return [...withPoster, ...withoutPoster];
}
