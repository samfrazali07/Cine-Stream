import { memo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart, Star } from 'lucide-react';
import { useFavorites } from '../hooks/useFavorites';
import { formatRating, getPosterUrl, getReleaseYear } from '../utils/helpers';

const MovieCard = memo(function MovieCard({ movie }) {
  const navigate = useNavigate();
  const { isFavorite, toggleFavorite } = useFavorites();

  const favorite = isFavorite(movie.id);
  const title = movie.title || movie.name || 'Untitled';
  const year = getReleaseYear(movie.release_date);
  const rating = formatRating(movie.vote_average);
  const posterUrl = getPosterUrl(movie.poster_path);

  const handleCardClick = useCallback(() => {
    navigate(`/movie/${movie.id}`);
  }, [navigate, movie.id]);

  const handleKeyDown = useCallback(
    (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        navigate(`/movie/${movie.id}`);
      }
    },
    [navigate, movie.id]
  );

  const handleFavoriteClick = useCallback(
    (e) => {
      e.stopPropagation();
      toggleFavorite(movie);
    },
    [movie, toggleFavorite]
  );

  return (
    <article
      className="movie-card"
      onClick={handleCardClick}
      onKeyDown={handleKeyDown}
      tabIndex={0}
      role="button"
      aria-label={`View details for ${title}`}
    >
      <div className="movie-card__poster-wrap">
        <img
          src={posterUrl}
          alt={`${title} poster`}
          className="movie-card__poster"
          loading="lazy"
          onError={(e) => {
            if (!e.currentTarget.src.endsWith('/placeholder.svg')) {
              e.currentTarget.src = '/placeholder.svg';
            }
          }}
        />

        <span className="movie-card__rating-badge" aria-label={`Rating ${rating}`}>
          <Star size={13} fill="#F59E0B" color="#F59E0B" />
          <span>{rating}</span>
        </span>

        <button
          type="button"
          className={`movie-card__fav-btn ${favorite ? 'movie-card__fav-btn--active' : ''}`}
          onClick={handleFavoriteClick}
          aria-label={favorite ? `Remove ${title} from favorites` : `Add ${title} to favorites`}
          aria-pressed={favorite}
          title={favorite ? 'Remove from Favorites' : 'Add to Favorites'}
        >
          <Heart size={17} fill={favorite ? 'currentColor' : 'none'} />
        </button>
      </div>

      <div className="movie-card__body">
        <h3 className="movie-card__title" title={title}>
          {title}
        </h3>
        <div className="movie-card__meta">
          <span>{year}</span>
          <span>TMDB</span>
        </div>
      </div>
    </article>
  );
});

export default MovieCard;
