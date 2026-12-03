import { useCallback } from 'react';
import { useLocation, useNavigationType, useSearchParams } from 'react-router-dom';
import { Check, LoaderCircle, RefreshCw, Search, SearchX, TriangleAlert, X } from 'lucide-react';
import ApiKeyNotice from '../components/ApiKeyNotice';
import { MovieGridSkeleton } from '../components/LoadingSkeleton';
import MovieGrid from '../components/MovieGrid';
import PopularSearches from '../components/PopularSearches';
import SearchBar from '../components/SearchBar';
import StatusMessage from '../components/StatusMessage';
import useDocumentTitle from '../hooks/useDocumentTitle';
import useInfiniteScroll from '../hooks/useInfiniteScroll';
import useMovieSearch from '../hooks/useMovieSearch';
import { OMDB_ERROR, describeError, isApiKeyConfigured } from '../services/omdb';
import {
  DEFAULT_DISCOVERY_QUERY,
  MIN_SEARCH_LENGTH,
  MOVIE_SEARCH_INPUT_ID,
} from '../utils/constants';
import { formatNumber, pluralize } from '../utils/helpers';

const SKELETONS_WHILE_LOADING_MORE = 5;
const supportsIntersectionObserver = typeof IntersectionObserver !== 'undefined';

export default function Movies() {
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const navigationType = useNavigationType();

  // The URL is the single source of truth for the query → /movies?q=batman
  // (shareable, survives a reload, and works with the Back button).
  const query = (searchParams.get('q') ?? '').trim();
  const isSearching = query !== '';
  const isTooShort = isSearching && query.length < MIN_SEARCH_LENGTH;

  // Infinite scroll always pages through ONE query: the search term, or — when
  // the input is empty — a default collection.
  const activeTerm = isTooShort ? '' : query || DEFAULT_DISCOVERY_QUERY;

  useDocumentTitle(isSearching ? `“${query}” — Search` : 'Movies');

  const { movies, totalResults, hasMore, status, error, isLoading, isLoadingMore, loadMore, retry } =
    useMovieSearch(activeTerm, { restore: navigationType === 'POP' });

  // Invisible sentinel below the grid → loads the next page when it gets close.
  const sentinelRef = useInfiniteScroll({
    onLoadMore: loadMore,
    hasMore,
    isLoading: isLoading || isLoadingMore,
    disabled: status === 'loadMoreError',
  });

  // Called by <SearchBar> 500ms after the user stops typing.
  // `replace` keeps the browser history clean while typing.
  const handleSearch = useCallback(
    (term) => {
      setSearchParams(term ? { q: term } : {}, { replace: true });
    },
    [setSearchParams],
  );

  const clearSearch = () => handleSearch('');

  /* ----- one line that sums up what is on screen ----- */
  let summary = '';
  if (isTooShort) {
    summary = 'Keep typing to search…';
  } else if (isLoading) {
    summary = 'Searching OMDb…';
  } else if (status !== 'error' && movies.length === 0) {
    summary = 'No matching titles';
  } else if (status !== 'error') {
    const total = Math.max(totalResults, movies.length);
    summary = `Showing ${formatNumber(movies.length)} of ${formatNumber(total)} ${pluralize(total, 'title')}`;
  }

  /* ----- main content for each state ----- */
  let content;

  if (isTooShort) {
    content = (
      <StatusMessage
        icon={Search}
        title="Keep typing…"
        message={`Enter at least ${MIN_SEARCH_LENGTH} characters to search the catalogue.`}
      />
    );
  } else if (isLoading) {
    content = <MovieGridSkeleton count={12} />;
  } else if (status === 'error') {
    const isKeyProblem =
      error?.code === OMDB_ERROR.MISSING_API_KEY || error?.code === OMDB_ERROR.INVALID_API_KEY;
    const isTooBroad = error?.code === OMDB_ERROR.TOO_MANY_RESULTS;
    const { title, message, canRetry } = describeError(error);

    content = isKeyProblem ? (
      <ApiKeyNotice reason="invalid" />
    ) : (
      <StatusMessage
        tone={isTooBroad ? 'neutral' : 'error'}
        icon={isTooBroad ? SearchX : TriangleAlert}
        title={title}
        message={message}
      >
        {canRetry && (
          <button type="button" className="btn btn--primary btn--sm" onClick={retry}>
            <RefreshCw aria-hidden="true" />
            Try again
          </button>
        )}
      </StatusMessage>
    );
  } else if (movies.length === 0) {
    content = (
      <StatusMessage
        icon={SearchX}
        title={`No movies found for “${activeTerm}”`}
        message="Check the spelling, try fewer words, or pick one of the popular searches above."
      >
        {isSearching && (
          <button type="button" className="btn btn--glass btn--sm" onClick={clearSearch}>
            <X aria-hidden="true" />
            Clear search
          </button>
        )}
      </StatusMessage>
    );
  } else {
    content = (
      <MovieGrid
        movies={movies}
        skeletonCount={isLoadingMore ? SKELETONS_WHILE_LOADING_MORE : 0}
        label={`Movies matching ${activeTerm}`}
      />
    );
  }

  const hasReachedEnd = status === 'success' && !hasMore && movies.length > 0;

  return (
    <div className="page container discover">
      <header className="page-header">
        <p className="eyebrow">
          <span className="eyebrow__dot" aria-hidden="true" />
          Movie discovery
        </p>
        <h1 className="page-header__title">Find your next favorite film</h1>
        <p className="page-header__text">
          Search the OMDb catalogue by title. Results update as you type and keep loading as you
          scroll.
        </p>

        <SearchBar
          id={MOVIE_SEARCH_INPUT_ID}
          value={query}
          onSearch={handleSearch}
          autoFocus={Boolean(location.state?.focusSearch)}
          placeholder="Search movies by title…"
        />

        <PopularSearches compact activeTerm={activeTerm} />
      </header>

      {!isApiKeyConfigured ? (
        <ApiKeyNotice />
      ) : (
        <section className="results" aria-labelledby="results-title">
          <div className="results__header">
            <div>
              <h2 id="results-title" className="section-title">
                {isSearching ? (
                  <span>
                    Results for <q>{query}</q>
                  </span>
                ) : (
                  <span>Spotlight: {DEFAULT_DISCOVERY_QUERY}</span>
                )}
              </h2>
              <p className="results__summary" aria-live="polite">
                {summary}
              </p>
            </div>

            {isSearching && (
              <button type="button" className="btn btn--ghost btn--sm" onClick={clearSearch}>
                <X aria-hidden="true" />
                Clear search
              </button>
            )}
          </div>

          {content}

          {/* Infinite scroll sentinel: invisible, always at the bottom of the grid. */}
          <div ref={sentinelRef} className="scroll-sentinel" aria-hidden="true" />

          {isLoadingMore && (
            <p className="results__loading" role="status">
              <LoaderCircle className="spinner" aria-hidden="true" />
              Loading more movies…
            </p>
          )}

          {status === 'loadMoreError' && (
            <div className="results__error" role="alert">
              <p>We couldn’t load more movies. {describeError(error).message}</p>
              <button type="button" className="btn btn--glass btn--sm" onClick={retry}>
                <RefreshCw aria-hidden="true" />
                Try again
              </button>
            </div>
          )}

          {/* Only for browsers without IntersectionObserver */}
          {!supportsIntersectionObserver && hasMore && status === 'success' && (
            <div className="results__more">
              <button type="button" className="btn btn--glass" onClick={loadMore}>
                Load more movies
              </button>
            </div>
          )}

          {hasReachedEnd && (
            <p className="results__end">
              <Check aria-hidden="true" size={16} />
              That’s everything — {formatNumber(movies.length)}{' '}
              {pluralize(movies.length, 'title')} for “{activeTerm}”
            </p>
          )}
        </section>
      )}
    </div>
  );
}
