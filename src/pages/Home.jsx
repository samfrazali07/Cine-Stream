import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { AlertCircle, Film } from 'lucide-react';
import Hero from '../components/Hero';
import Loading from '../components/Loading';
import MoodMatcher from '../components/MoodMatcher';
import MovieGrid from '../components/MovieGrid';
import SearchBar from '../components/SearchBar';
import { useDebounce } from '../hooks/useDebounce';
import { useInfiniteScroll } from '../hooks/useInfiniteScroll';
import { fetchPopularMovies, searchMovies } from '../services/tmdbApi';
import { dedupeMovies } from '../utils/helpers';

export default function Home({ searchInputRef }) {
  const location = useLocation();
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedQuery = useDebounce(searchQuery, 500);

  const [movies, setMovies] = useState([]);
  const [featuredMovie, setFeaturedMovie] = useState(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalResults, setTotalResults] = useState(0);

  const [isLoading, setIsLoading] = useState(true);
  const [isFetchingMore, setIsFetchingMore] = useState(false);
  const [error, setError] = useState('');

  const activeRequestRef = useRef(null);
  const inFlightPageRef = useRef(null);

  const isSearchMode = debouncedQuery.trim().length > 0;
  const hasMore = page < totalPages;

  useEffect(() => {
    if (location.state?.focusSearch && searchInputRef?.current) {
      searchInputRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
      searchInputRef.current.focus();
    } else if (location.state?.scrollTo === 'popular-movies') {
      const el = document.getElementById('popular-movies');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  }, [location.state, searchInputRef]);

  const loadMovies = useCallback(
    async ({ targetPage, queryText, append }) => {
      const requestKey = `${queryText}::${targetPage}`;
      if (append && inFlightPageRef.current === requestKey) {
        return;
      }

      if (activeRequestRef.current) {
        activeRequestRef.current.abort();
      }

      const controller = new AbortController();
      activeRequestRef.current = controller;
      inFlightPageRef.current = requestKey;

      if (append) {
        setIsFetchingMore(true);
      } else {
        setIsLoading(true);
      }
      setError('');

      try {
        const data = queryText.trim()
          ? await searchMovies(queryText, targetPage, controller.signal)
          : await fetchPopularMovies(targetPage, controller.signal);

        if (controller.signal.aborted) return;

        setPage(data.page);
        setTotalPages(data.totalPages);
        setTotalResults(data.totalResults);

        if (append) {
          setMovies((prev) => dedupeMovies([...prev, ...data.results]));
        } else {
          const uniqueResults = dedupeMovies(data.results);
          setMovies(uniqueResults);
          if (!queryText.trim() && uniqueResults.length > 0) {
            setFeaturedMovie((prev) => prev || uniqueResults[0]);
          }
        }
      } catch (err) {
        if (err?.name === 'AbortError') return;
        setError(err?.message || 'Something went wrong while fetching movies.');
      } finally {
        if (inFlightPageRef.current === requestKey) {
          inFlightPageRef.current = null;
        }
        if (!controller.signal.aborted) {
          setIsLoading(false);
          setIsFetchingMore(false);
        }
      }
    },
    []
  );

  // Initial load & debounced search load
  useEffect(() => {
    loadMovies({
      targetPage: 1,
      queryText: debouncedQuery,
      append: false,
    });

    return () => {
      if (activeRequestRef.current) {
        activeRequestRef.current.abort();
      }
    };
  }, [debouncedQuery, loadMovies]);

  const handleLoadMore = useCallback(() => {
    if (isLoading || isFetchingMore || !hasMore) return;
    loadMovies({
      targetPage: page + 1,
      queryText: debouncedQuery,
      append: true,
    });
  }, [isLoading, isFetchingMore, hasMore, page, debouncedQuery, loadMovies]);

  const observerTargetRef = useInfiniteScroll({
    onLoadMore: handleLoadMore,
    hasMore,
    isLoading: isLoading || isFetchingMore,
  });

  const handleClearSearch = useCallback(() => {
    setSearchQuery('');
  }, []);

  const handleRetry = useCallback(() => {
    loadMovies({
      targetPage: 1,
      queryText: debouncedQuery,
      append: false,
    });
  }, [debouncedQuery, loadMovies]);

  return (
    <>
      <Hero movie={featuredMovie} />

      <div className="container">
        <div className="discovery-toolbar">
          <SearchBar
            value={searchQuery}
            onChange={setSearchQuery}
            onClear={handleClearSearch}
            inputRef={searchInputRef}
            isSearching={isLoading && isSearchMode}
          />
        </div>

        <MoodMatcher />

        <section id="popular-movies" className="section" aria-label="Movie catalog">
          <div className="section__header">
            <h2 className="section__title">
              <span className="section__title-bar" aria-hidden="true" />
              {isSearchMode
                ? `Search Results for "${debouncedQuery.trim()}"`
                : 'Popular Movies'}
            </h2>
            {!isLoading && !error && totalResults > 0 && (
              <span className="section__count">
                Showing {movies.length} of {totalResults.toLocaleString()} titles
              </span>
            )}
          </div>

          {isLoading ? (
            <Loading
              message={
                isSearchMode
                  ? `Searching TMDB for "${debouncedQuery.trim()}"...`
                  : 'Loading popular movies...'
              }
            />
          ) : error && movies.length === 0 ? (
            <div className="state-card" role="alert">
              <div className="state-card__icon">
                <AlertCircle size={30} />
              </div>
              <h3 className="state-card__title">Unable to Load Movies</h3>
              <p className="state-card__desc">{error}</p>
              <button
                type="button"
                className="btn btn--primary"
                onClick={handleRetry}
              >
                Try Again
              </button>
            </div>
          ) : movies.length === 0 ? (
            <div className="state-card">
              <div className="state-card__icon">
                <Film size={30} />
              </div>
              <h3 className="state-card__title">No Movies Found</h3>
              <p className="state-card__desc">
                {isSearchMode
                  ? `We couldn't find any movies matching "${debouncedQuery.trim()}". Try a different title.`
                  : 'No popular movies are available right now.'}
              </p>
              {isSearchMode && (
                <button
                  type="button"
                  className="btn btn--primary"
                  onClick={handleClearSearch}
                >
                  Clear Search
                </button>
              )}
            </div>
          ) : (
            <>
              <MovieGrid movies={movies} />

              {error && (
                <p
                  style={{
                    textAlign: 'center',
                    color: '#FCA5A5',
                    marginTop: '20px',
                  }}
                  role="alert"
                >
                  {error}
                </p>
              )}

              {isFetchingMore && <Loading message="Loading more movies..." />}

              {hasMore ? (
                <div
                  ref={observerTargetRef}
                  className="observer-sentinel"
                  aria-hidden="true"
                />
              ) : (
                <p className="end-of-list">You have reached the end of the list.</p>
              )}
            </>
          )}
        </section>
      </div>
    </>
  );
}
