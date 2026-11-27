const BASE_URL = "https://api.themoviedb.org/3";
const CACHE_TTL_MS = 5 * 60 * 1000;
const cache = new Map();

export class TmdbError extends Error {
  constructor(message, status = 0) {
    super(message);
    this.name = "TmdbError";
    this.status = status;
  }
}

function getApiKey() {
  const key = import.meta.env.VITE_TMDB_KEY;
  if (!key || String(key).trim() === "" || String(key).includes("your_api_key")) {
    throw new TmdbError(
      "TMDB API key is missing. Add VITE_TMDB_KEY to your .env file and restart the app.",
      0
    );
  }
  return String(key).trim();
}

function cacheKey(endpoint, params) {
  return `${endpoint}?${Object.keys(params)
    .sort()
    .map((key) => `${key}=${params[key]}`)
    .join("&")}`;
}

export async function tmdbGet(endpoint, params = {}, signal) {
  if (signal?.aborted) {
    const abortError = new Error("Aborted");
    abortError.name = "AbortError";
    throw abortError;
  }
  const apiKey = getApiKey();
  const query = {};
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") query[key] = String(value);
  });

  const key = cacheKey(endpoint, query);
  const cached = cache.get(key);
  if (cached && Date.now() - cached.time < CACHE_TTL_MS) return cached.data;

  const url = new URL(`${BASE_URL}${endpoint}`);
  url.searchParams.set("api_key", apiKey);
  url.searchParams.set("language", "en-US");
  Object.entries(query).forEach(([name, value]) => url.searchParams.set(name, value));

  const timeoutController = new AbortController();
  const timeoutId = setTimeout(() => timeoutController.abort(), 15000);
  const onAbort = () => timeoutController.abort();
  if (signal) {
    if (signal.aborted) timeoutController.abort();
    else signal.addEventListener("abort", onAbort, { once: true });
  }

  try {
    const response = await fetch(url.toString(), { signal: timeoutController.signal });
    if (signal?.aborted) {
      const abortError = new Error("Aborted");
      abortError.name = "AbortError";
      throw abortError;
    }

    if (!response.ok) {
      let message = `Movie service request failed (${response.status}).`;
      try {
        const body = await response.json();
        if (body?.status_message) message = body.status_message;
      } catch {
        /* unreadable error body */
      }
      if (response.status === 401) message = "TMDB rejected the API key. Check VITE_TMDB_KEY.";
      if (response.status === 404) message = "That title could not be found.";
      if (response.status === 429) message = "TMDB rate limit reached. Wait a moment and try again.";
      throw new TmdbError(message, response.status);
    }

    let data;
    try {
      data = await response.json();
    } catch {
      throw new TmdbError("The movie service returned an unreadable response.");
    }
    if (!data || typeof data !== "object") {
      throw new TmdbError("The movie service returned an invalid response.");
    }

    cache.set(key, { time: Date.now(), data });
    return data;
  } catch (error) {
    if (error?.name === "AbortError") {
      if (signal?.aborted) {
        const abortError = new Error("Aborted");
        abortError.name = "AbortError";
        throw abortError;
      }
      throw new TmdbError("The movie service took too long to respond. Check your connection and retry.");
    }
    if (error instanceof TmdbError) throw error;
    throw new TmdbError("Unable to reach the movie service. Check your connection and retry.");
  } finally {
    clearTimeout(timeoutId);
    signal?.removeEventListener("abort", onAbort);
  }
}

function assertList(data) {
  if (!data || !Array.isArray(data.results)) {
    throw new TmdbError("The movie service returned an unexpected list.");
  }
  return data;
}

function assertId(id) {
  if (!/^\d+$/.test(String(id))) throw new TmdbError("That movie id is not valid.");
}

export function getPopularMovies(page = 1, signal) {
  return tmdbGet("/movie/popular", { page }, signal).then(assertList);
}

export function searchMovies(query, page = 1, signal) {
  return tmdbGet("/search/movie", { query, page, include_adult: false }, signal).then(assertList);
}

export function getMovieDetails(id, signal) {
  assertId(id);
  return tmdbGet(`/movie/${id}`, {}, signal).then((data) => {
    if (!data?.id || !data?.title) throw new TmdbError("Movie details were incomplete.");
    return data;
  });
}

export function getMovieVideos(id, signal) {
  assertId(id);
  return tmdbGet(`/movie/${id}/videos`, {}, signal).then((data) => {
    if (!data || !Array.isArray(data.results)) throw new TmdbError("Trailer data was incomplete.");
    return data;
  });
}

export function getSimilarMovies(id, signal) {
  assertId(id);
  return tmdbGet(`/movie/${id}/similar`, { page: 1 }, signal).then(assertList);
}

export function getMovieCredits(id, signal) {
  assertId(id);
  return tmdbGet(`/movie/${id}/credits`, {}, signal);
}

export function getTrendingMovies(signal) {
  return tmdbGet("/trending/movie/week", {}, signal).then(assertList);
}

const CATEGORY_ENDPOINTS = {
  popular: "/movie/popular",
  top_rated: "/movie/top_rated",
  now_playing: "/movie/now_playing",
  upcoming: "/movie/upcoming",
};

export function getMoviesByCategory(category = "popular", page = 1, signal) {
  const endpoint = CATEGORY_ENDPOINTS[category] || CATEGORY_ENDPOINTS.popular;
  return tmdbGet(endpoint, { page }, signal).then(assertList);
}

export function discoverMovies({ genres, page = 1, sortBy = "popularity.desc" } = {}, signal) {
  return tmdbGet(
    "/discover/movie",
    {
      page,
      with_genres: genres,
      sort_by: sortBy,
      include_adult: false,
      "vote_count.gte": 200,
    },
    signal
  ).then(assertList);
}
