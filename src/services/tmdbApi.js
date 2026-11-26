import axios from 'axios';

const TMDB_BASE_URL = 'https://api.themoviedb.org/3';

const tmdbClient = axios.create({
  baseURL: TMDB_BASE_URL,
  timeout: 12000,
});

function getApiKey() {
  const key = import.meta.env.VITE_TMDB_KEY;
  if (!key || typeof key !== 'string' || !key.trim()) {
    throw new Error(
      'TMDB API key is missing. Set VITE_TMDB_KEY in the project-root .env and restart `npm run dev`. For deployment, set it in your hosting provider and rebuild. VS Code Live Server does not load Vite environment variables.'
    );
  }
  return key.trim();
}

function normalizeAxiosError(error, fallbackMessage) {
  if (axios.isCancel(error) || error?.code === 'ERR_CANCELED' || error?.name === 'AbortError') {
    const cancelErr = new Error('Request cancelled');
    cancelErr.name = 'AbortError';
    return cancelErr;
  }
  const status = error?.response?.status;
  const serverMsg = error?.response?.data?.status_message;
  if (status === 401) {
    return new Error('Invalid TMDB API key. Check VITE_TMDB_KEY in .env or your hosting provider settings.');
  }
  if (status === 404) {
    return new Error('Requested movie could not be found.');
  }
  if (status === 429) {
    return new Error('TMDB rate limit reached. Please wait a moment and try again.');
  }
  return new Error(serverMsg || error?.message || fallbackMessage);
}

/**
 * Fetch popular movies from TMDB (GET /movie/popular).
 */
export async function fetchPopularMovies(page = 1, signal) {
  try {
    const apiKey = getApiKey();
    const { data } = await tmdbClient.get('/movie/popular', {
      params: { api_key: apiKey, language: 'en-US', page },
      signal,
    });

    if (!data || !Array.isArray(data.results)) {
      throw new Error('Unexpected response format from TMDB popular movies endpoint.');
    }

    return {
      results: data.results,
      page: Number(data.page) || page,
      totalPages: Math.min(Number(data.total_pages) || 1, 500),
      totalResults: Number(data.total_results) || data.results.length,
    };
  } catch (error) {
    throw normalizeAxiosError(error, 'Failed to load popular movies.');
  }
}

/**
 * Search movies by title from TMDB (GET /search/movie).
 */
export async function searchMovies(query, page = 1, signal) {
  const trimmed = typeof query === 'string' ? query.trim() : '';
  if (!trimmed) {
    return { results: [], page: 1, totalPages: 1, totalResults: 0 };
  }

  try {
    const apiKey = getApiKey();
    const { data } = await tmdbClient.get('/search/movie', {
      params: {
        api_key: apiKey,
        language: 'en-US',
        query: trimmed,
        page,
        include_adult: false,
      },
      signal,
    });

    if (!data || !Array.isArray(data.results)) {
      throw new Error('Unexpected response format from TMDB search endpoint.');
    }

    return {
      results: data.results,
      page: Number(data.page) || page,
      totalPages: Math.min(Number(data.total_pages) || 1, 500),
      totalResults: Number(data.total_results) || data.results.length,
    };
  } catch (error) {
    throw normalizeAxiosError(error, 'Failed to search movies.');
  }
}

/**
 * Fetch full details for a specific movie (GET /movie/{movie_id}).
 */
export async function fetchMovieDetails(movieId, signal) {
  if (!movieId) {
    throw new Error('Movie ID is required.');
  }

  try {
    const apiKey = getApiKey();
    const { data } = await tmdbClient.get(`/movie/${movieId}`, {
      params: { api_key: apiKey, language: 'en-US' },
      signal,
    });

    if (!data || typeof data.id !== 'number') {
      throw new Error('Unexpected response format from TMDB movie details endpoint.');
    }

    return data;
  } catch (error) {
    throw normalizeAxiosError(error, 'Failed to load movie details.');
  }
}

/**
 * Fetch trailers & videos for a specific movie (GET /movie/{movie_id}/videos).
 */
export async function fetchMovieVideos(movieId, signal) {
  if (!movieId) {
    throw new Error('Movie ID is required.');
  }

  try {
    const apiKey = getApiKey();
    const { data } = await tmdbClient.get(`/movie/${movieId}/videos`, {
      params: { api_key: apiKey, language: 'en-US' },
      signal,
    });

    if (!data || !Array.isArray(data.results)) {
      return [];
    }

    return data.results;
  } catch (error) {
    throw normalizeAxiosError(error, 'Failed to load movie videos.');
  }
}

/**
 * Fetch similar movies for recommendations on the details page (GET /movie/{movie_id}/similar).
 */
export async function fetchSimilarMovies(movieId, signal) {
  if (!movieId) return [];

  try {
    const apiKey = getApiKey();
    const { data } = await tmdbClient.get(`/movie/${movieId}/similar`, {
      params: { api_key: apiKey, language: 'en-US', page: 1 },
      signal,
    });

    if (!data || !Array.isArray(data.results)) {
      return [];
    }

    return data.results.slice(0, 10);
  } catch (error) {
    if (error?.name === 'AbortError') throw error;
    return [];
  }
}
