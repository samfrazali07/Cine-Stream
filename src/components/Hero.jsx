import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock, Compass, Heart, Info, Star } from 'lucide-react';
import Poster from './Poster';
import { HeroSkeleton } from './LoadingSkeleton';
import useFavorites from '../hooks/useFavorites';
import { formatRuntime, getPosterUrl, hasValue, splitList } from '../utils/helpers';

/**
 * Cinematic hero for the Home page.
 *
 * `movie` is a real OMDb response (looked up by title). OMDb only provides
 * posters, so the "backdrop" is the poster itself — blurred, enlarged and
 * darkened — with the sharp poster floating next to the text.
 */
export default function Hero({ movie, isLoading = false }) {
  if (isLoading) return <HeroSkeleton />;
  if (!movie) return <HeroFallback />;
  return <FeaturedMovie movie={movie} />;
}

function FeaturedMovie({ movie }) {
  const { isFavorite, toggleFavorite } = useFavorites();
  const [backdropFailed, setBackdropFailed] = useState(false);

  const posterUrl = getPosterUrl(movie.Poster);
  const genres = splitList(movie.Genre).slice(0, 3);
  const runtime = formatRuntime(movie.Runtime);
  const isSaved = isFavorite(movie.imdbID);

  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero__backdrop" aria-hidden="true">
        {/* Above the fold → loaded eagerly, never lazy. */}
        {posterUrl && !backdropFailed && (
          <img
            decoding="async"
            fetchPriority="high"
            src={posterUrl}
            alt=""
            onError={() => setBackdropFailed(true)}
          />
        )}
      </div>
      <div className="hero__shade" aria-hidden="true" />

      <div className="container hero__inner">
        <div className="hero__content">
          <p className="eyebrow">
            <span className="eyebrow__dot" aria-hidden="true" />
            Featured tonight
          </p>

          <h1
            id="hero-title"
            className={`hero__title ${movie.Title.length > 22 ? 'hero__title--long' : ''}`}
          >
            {movie.Title}
          </h1>

          <ul className="hero__meta" role="list" aria-label="Movie facts">
            {hasValue(movie.imdbRating) && (
              <li className="rating" aria-label={`IMDb rating ${movie.imdbRating} out of 10`}>
                <Star fill="currentColor" aria-hidden="true" />
                <strong>{movie.imdbRating}</strong>
                <span>/10 IMDb</span>
              </li>
            )}
            {hasValue(movie.Year) && <li>{movie.Year}</li>}
            {hasValue(movie.Rated) && (
              <li>
                <span className="badge">{movie.Rated}</span>
              </li>
            )}
            {runtime && (
              <li>
                <Clock aria-hidden="true" />
                {runtime}
              </li>
            )}
          </ul>

          {genres.length > 0 && (
            <ul className="hero__genres" role="list" aria-label="Genres">
              {genres.map((genre) => (
                <li key={genre} className="chip chip--static">
                  {genre}
                </li>
              ))}
            </ul>
          )}

          {hasValue(movie.Plot) && <p className="hero__plot">{movie.Plot}</p>}

          <div className="hero__actions">
            <Link to="/movies" className="btn btn--primary btn--lg">
              <Compass aria-hidden="true" />
              Explore Movies
            </Link>
            <Link to={`/movie/${movie.imdbID}`} className="btn btn--glass btn--lg">
              <Info aria-hidden="true" />
              View Details
            </Link>
            <button
              type="button"
              className={`btn btn--glass btn--icon btn--lg ${isSaved ? 'is-active' : ''}`}
              onClick={() => toggleFavorite(movie)}
              aria-pressed={isSaved}
              aria-label={
                isSaved
                  ? `Remove ${movie.Title} from My Favorites`
                  : `Add ${movie.Title} to My Favorites`
              }
              title={isSaved ? 'Remove from My Favorites' : 'Add to My Favorites'}
            >
              <Heart fill={isSaved ? 'currentColor' : 'none'} aria-hidden="true" />
            </button>
          </div>
        </div>

        <Link
          to={`/movie/${movie.imdbID}`}
          className="hero__poster"
          aria-label={`View details for ${movie.Title}`}
        >
          <Poster src={movie.Poster} title={movie.Title} eager />
        </Link>
      </div>
    </section>
  );
}

/** Shown when no featured movie could be loaded (no API key, offline…). */
function HeroFallback() {
  return (
    <section className="hero hero--fallback" aria-labelledby="hero-title">
      <div className="hero__shade" aria-hidden="true" />

      <div className="container hero__inner">
        <div className="hero__content">
          <p className="eyebrow">
            <span className="eyebrow__dot" aria-hidden="true" />
            Welcome to Cine-Stream
          </p>
          <h1 id="hero-title" className="hero__title hero__title--long">
            Your next movie night starts here
          </h1>
          <p className="hero__plot">
            Search thousands of films, dive into the details and build your own list of favorites.
          </p>
          <div className="hero__actions">
            <Link to="/movies" className="btn btn--primary btn--lg">
              <Compass aria-hidden="true" />
              Explore Movies
            </Link>
            <Link to="/favorites" className="btn btn--glass btn--lg">
              <Heart aria-hidden="true" />
              My Favorites
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
