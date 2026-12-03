import { memo } from 'react';
import MovieCard from './MovieCard';
import { MovieCardSkeleton } from './LoadingSkeleton';
import useFavorites from '../hooks/useFavorites';

/**
 * Responsive grid of movie cards.
 *
 * `skeletonCount` appends placeholder cards to the same grid — used while
 * the next page of an infinite scroll is loading.
 */
function MovieGrid({ movies, skeletonCount = 0, onRemove, label = 'Movies' }) {
  const { favoriteIds, toggleFavorite } = useFavorites();

  return (
    <ul className="movie-grid" role="list" aria-label={label}>
      {movies.map((movie) => (
        <li key={movie.imdbID} className="movie-grid__item">
          <MovieCard
            movie={movie}
            isFavorite={favoriteIds.has(movie.imdbID)}
            onToggleFavorite={toggleFavorite}
            onRemove={onRemove}
          />
        </li>
      ))}

      {Array.from({ length: skeletonCount }, (_, index) => (
        <li key={`skeleton-${index}`} className="movie-grid__item" aria-hidden="true">
          <MovieCardSkeleton />
        </li>
      ))}
    </ul>
  );
}

export default memo(MovieGrid);
