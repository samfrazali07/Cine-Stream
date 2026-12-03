import { useCallback, useEffect, useRef, useState } from 'react';
import { searchMovies } from '../services/omdb';
import { isAbortError } from '../utils/helpers';

/**
 * The most recent result list, kept in memory. It lets the browser's Back
 * button (for example after opening a movie) restore the grid exactly as it
 * was instead of starting again from page 1. A new search never uses it.
 */
let lastSession = null;

/**
 * Paginated OMDb search for ONE query — the data side of infinite scroll.
 *
 *   const { movies, status, hasMore, loadMore, retry } = useMovieSearch('batman');
 *
 * status: 'idle' | 'loading' | 'loadingMore' | 'success' | 'error' | 'loadMoreError'
 *
 * - page 1 is fetched when the query changes (pagination is reset)
 * - loadMore() fetches the next page of THE SAME query and appends it
 * - duplicates are skipped using imdbID
 * - only one request runs at a time; outdated requests are aborted
 */
export default function useMovieSearch(query, { restore = false } = {}) {
  const term = (query ?? '').trim();

  // Read the saved snapshot once, on the very first render.
  const [snapshot] = useState(() => (restore && lastSession?.term === term ? lastSession : null));

  const [movies, setMovies] = useState(snapshot?.movies ?? []);
  const [totalResults, setTotalResults] = useState(snapshot?.totalResults ?? 0);
  const [hasMore, setHasMore] = useState(snapshot?.hasMore ?? false);
  const [status, setStatus] = useState(snapshot ? 'success' : term ? 'loading' : 'idle');
  const [error, setError] = useState(null);

  const pageRef = useRef(snapshot?.page ?? 0); // last page that was loaded
  const loadedTermRef = useRef(snapshot ? term : null); // query the current results belong to
  const isFetchingRef = useRef(false); // lock → never two requests at once
  const controllerRef = useRef(null); // AbortController of the running request

  const fetchPage = useCallback(async (searchTerm, pageNumber) => {
    // Cancel whatever is still running: its result would be outdated.
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;

    isFetchingRef.current = true;
    setStatus(pageNumber === 1 ? 'loading' : 'loadingMore');
    setError(null);

    try {
      const result = await searchMovies(searchTerm, pageNumber, { signal: controller.signal });
      if (controller.signal.aborted) return; // a newer request took over → ignore

      // Append the new page, skipping any movie we already have (by imdbID).
      setMovies((previousMovies) => {
        const knownIds = new Set(previousMovies.map((movie) => movie.imdbID));
        const newMovies = result.movies.filter((movie) => !knownIds.has(movie.imdbID));
        return [...previousMovies, ...newMovies];
      });

      if (pageNumber === 1) setTotalResults(result.totalResults);
      setHasMore(result.hasMore);
      pageRef.current = pageNumber;
      loadedTermRef.current = searchTerm;
      setStatus('success');
    } catch (requestError) {
      if (isAbortError(requestError) || controller.signal.aborted) return;
      setError(requestError);
      setStatus(pageNumber === 1 ? 'error' : 'loadMoreError');
    } finally {
      // Release the lock — unless a newer request already owns it.
      if (controllerRef.current === controller) isFetchingRef.current = false;
    }
  }, []);

  // A new search begins → reset pagination and fetch page 1.
  useEffect(() => {
    if (loadedTermRef.current === term) return undefined; // restored from the snapshot

    loadedTermRef.current = null;
    pageRef.current = 0;
    setMovies([]);
    setTotalResults(0);
    setHasMore(false);
    setError(null);

    if (!term) {
      controllerRef.current?.abort();
      isFetchingRef.current = false;
      setStatus('idle');
      return undefined;
    }

    fetchPage(term, 1);

    // Cleanup: the query changed → abort the outdated request.
    return () => controllerRef.current?.abort();
  }, [term, fetchPage]);

  // Cleanup: abort any running request when the page unmounts.
  useEffect(() => () => controllerRef.current?.abort(), []);

  // Remember the current list for Back-button restoration.
  useEffect(() => {
    if (status !== 'success' || loadedTermRef.current !== term) return;
    lastSession = { term, movies, totalResults, hasMore, page: pageRef.current };
  }, [status, term, movies, totalResults, hasMore]);

  /** Fetch the next page of the same query (called by the scroll sentinel). */
  const loadMore = useCallback(() => {
    if (isFetchingRef.current || !hasMore || !term) return;
    fetchPage(term, pageRef.current + 1);
  }, [term, hasMore, fetchPage]);

  /** Retry the request that failed (page 1, or the page that could not be appended). */
  const retry = useCallback(() => {
    if (isFetchingRef.current || !term) return;
    fetchPage(term, pageRef.current + 1);
  }, [term, fetchPage]);

  return {
    movies,
    totalResults,
    hasMore,
    status,
    error,
    isLoading: status === 'loading',
    isLoadingMore: status === 'loadingMore',
    loadMore,
    retry,
  };
}
