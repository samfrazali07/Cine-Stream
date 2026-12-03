import { memo } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Play, Trash2 } from 'lucide-react';
import Poster from './Poster';

/**
 * One movie: poster, title, year and a heart button.
 *
 * Wrapped in React.memo and given simple props (a boolean and stable
 * callbacks), so toggling one favorite re-renders ONE card — not the grid.
 */
function MovieCard({ movie, isFavorite = false, onToggleFavorite, onRemove }) {
  const { imdbID, Title, Year, Type, Poster: posterUrl } = movie;

  return (
    <article className="movie-card">
      <Link
        to={`/movie/${imdbID}`}
        className="movie-card__link"
        aria-label={`${Title} (${Year}) — view details`}
      >
        <div className="movie-card__media">
          <Poster src={posterUrl} title={Title} />
          <span className="movie-card__overlay" aria-hidden="true">
            <span className="movie-card__cta">
              <Play fill="currentColor" />
              View details
            </span>
          </span>
        </div>

        <div className="movie-card__body">
          <h3 className="movie-card__title" title={Title}>
            {Title}
          </h3>
          <p className="movie-card__meta">
            <span>{Year}</span>
            {Type && <span className="movie-card__type">{Type}</span>}
          </p>
        </div>
      </Link>

      <button
        type="button"
        className={`favorite-button ${isFavorite ? 'is-active' : ''}`}
        onClick={() => onToggleFavorite(movie)}
        aria-pressed={isFavorite}
        aria-label={isFavorite ? `Remove ${Title} from My Favorites` : `Add ${Title} to My Favorites`}
        title={isFavorite ? 'Remove from My Favorites' : 'Add to My Favorites'}
      >
        <Heart fill={isFavorite ? 'currentColor' : 'none'} aria-hidden="true" />
      </button>

      {onRemove && (
        <button type="button" className="movie-card__remove" onClick={() => onRemove(imdbID)}>
          <Trash2 aria-hidden="true" />
          Remove
          <span className="sr-only"> {Title} from My Favorites</span>
        </button>
      )}
    </article>
  );
}

export default memo(MovieCard);
