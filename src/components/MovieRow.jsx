import { memo, useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, RefreshCw, TriangleAlert } from 'lucide-react';
import MovieCard from './MovieCard';
import StatusMessage from './StatusMessage';
import { MovieRowSkeleton } from './LoadingSkeleton';
import useAsyncData from '../hooks/useAsyncData';
import useFavorites from '../hooks/useFavorites';
import useInView from '../hooks/useInView';
import { describeError, getCuratedMovies } from '../services/omdb';
import { getMoviesPath } from '../utils/helpers';

/**
 * A horizontally scrolling Home section ("Trending Movies", "Action Movies"…).
 *
 * Each row loads its own data from a few curated OMDb searches, has its own
 * loading / error / retry state, and only starts fetching when it scrolls
 * near the viewport (IntersectionObserver) — unless `eager` is set.
 */
function MovieRow({ section, eager = false }) {
  const { id, title, description, queries } = section;

  const [sectionRef, isInView] = useInView();
  const { favoriteIds, toggleFavorite } = useFavorites();

  const { data: movies, status, error, retry } = useAsyncData(
    `row:${id}`,
    (signal) => getCuratedMovies(queries, { signal }),
    { enabled: eager || isInView },
  );

  /* ----- arrow buttons ----- */
  const trackRef = useRef(null);
  const [canScroll, setCanScroll] = useState({ back: false, forward: false });

  const updateArrows = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;

    const maxScroll = track.scrollWidth - track.clientWidth;
    const next = { back: track.scrollLeft > 4, forward: track.scrollLeft < maxScroll - 4 };

    // Returning the previous object skips the re-render when nothing changed.
    setCanScroll((previous) =>
      previous.back === next.back && previous.forward === next.forward ? previous : next,
    );
  }, []);

  useEffect(() => {
    updateArrows();
    window.addEventListener('resize', updateArrows);
    return () => window.removeEventListener('resize', updateArrows);
  }, [updateArrows, movies]);

  const scrollTrack = (direction) => {
    const track = trackRef.current;
    if (!track) return;

    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    track.scrollBy({
      left: direction * track.clientWidth * 0.8,
      behavior: reduceMotion ? 'auto' : 'smooth',
    });
  };

  /* ----- content for each state ----- */
  let content;

  if (status === 'error') {
    const { title: errorTitle, message, canRetry } = describeError(error);
    content = (
      <StatusMessage compact tone="error" icon={TriangleAlert} title={errorTitle} message={message}>
        {canRetry && (
          <button type="button" className="btn btn--glass btn--sm" onClick={retry}>
            <RefreshCw aria-hidden="true" />
            Try again
          </button>
        )}
      </StatusMessage>
    );
  } else if (status !== 'success') {
    content = <MovieRowSkeleton />;
  } else if (movies.length === 0) {
    content = (
      <StatusMessage
        compact
        title="Nothing to show right now"
        message="OMDb returned no titles for this collection."
      />
    );
  } else {
    content = (
      <div className="row__viewport">
        <button
          type="button"
          className="row__arrow row__arrow--prev"
          onClick={() => scrollTrack(-1)}
          disabled={!canScroll.back}
          aria-label={`Scroll ${title} back`}
        >
          <ChevronLeft aria-hidden="true" />
        </button>

        <ul ref={trackRef} className="row__track" role="list" onScroll={updateArrows}>
          {movies.map((movie) => (
            <li key={movie.imdbID} className="row__item">
              <MovieCard
                movie={movie}
                isFavorite={favoriteIds.has(movie.imdbID)}
                onToggleFavorite={toggleFavorite}
              />
            </li>
          ))}
        </ul>

        <button
          type="button"
          className="row__arrow row__arrow--next"
          onClick={() => scrollTrack(1)}
          disabled={!canScroll.forward}
          aria-label={`Scroll ${title} forward`}
        >
          <ChevronRight aria-hidden="true" />
        </button>
      </div>
    );
  }

  return (
    <section
      ref={sectionRef}
      className="row"
      aria-labelledby={`row-${id}-title`}
      aria-busy={status !== 'success' && status !== 'error'}
    >
      <header className="row__header">
        <div>
          <h2 id={`row-${id}-title`} className="section-title">
            {title}
          </h2>
          <p className="row__description">{description}</p>
        </div>

        <ul className="row__tags" role="list" aria-label={`Searches behind ${title}`}>
          {queries.map((query) => (
            <li key={query}>
              <Link className="tag" to={getMoviesPath(query)}>
                {query}
              </Link>
            </li>
          ))}
        </ul>
      </header>

      {content}
    </section>
  );
}

export default memo(MovieRow);
