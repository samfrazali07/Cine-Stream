import { useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Award,
  Banknote,
  CalendarDays,
  Clock,
  Compass,
  ExternalLink,
  Globe,
  Heart,
  Languages,
  PenLine,
  Play,
  RefreshCw,
  SearchX,
  Star,
  TriangleAlert,
  User,
  Users,
} from 'lucide-react';
import ApiKeyNotice from '../components/ApiKeyNotice';
import { MovieDetailsSkeleton } from '../components/LoadingSkeleton';
import Poster from '../components/Poster';
import StatusMessage from '../components/StatusMessage';
import useAsyncData from '../hooks/useAsyncData';
import useDocumentTitle from '../hooks/useDocumentTitle';
import useFavorites from '../hooks/useFavorites';
import { OMDB_ERROR, describeError, getMovieById, isApiKeyConfigured } from '../services/omdb';
import {
  formatRuntime,
  getImdbUrl,
  getPosterUrl,
  getTrailerSearchUrl,
  hasValue,
  isValidImdbId,
  splitList,
} from '../utils/helpers';

export default function MovieDetailsPage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  // Obviously wrong IDs are caught here, without spending an API request.
  const isValidId = isValidImdbId(id);

  // GET ?i=<imdbID>&plot=full
  const { data: movie, status, error, retry } = useAsyncData(
    isValidId && isApiKeyConfigured ? `movie:${id}` : null,
    (signal) => getMovieById(id, { signal }),
  );

  useDocumentTitle(movie ? `${movie.Title} (${movie.Year})` : 'Movie details');

  const goBack = () => {
    // key "default" = first page of this visit → there is no history to go back to.
    if (location.key !== 'default') navigate(-1);
    else navigate('/movies');
  };

  let content;

  if (!isApiKeyConfigured) {
    content = <ApiKeyNotice />;
  } else if (!isValidId) {
    content = (
      <StatusMessage
        icon={SearchX}
        title="That doesn’t look like a movie link"
        message={`“${id}” is not a valid IMDb ID. They look like tt0372784.`}
      >
        <Link to="/movies" className="btn btn--primary">
          <Compass aria-hidden="true" />
          Explore Movies
        </Link>
      </StatusMessage>
    );
  } else if (status === 'error') {
    content = <DetailsError error={error} onRetry={retry} />;
  } else if (!movie) {
    content = <MovieDetailsSkeleton />;
  } else {
    content = <MovieDetails movie={movie} />;
  }

  return (
    <div className="page details">
      {movie && <Backdrop poster={movie.Poster} />}

      <div className="container">
        <button type="button" className="btn btn--ghost btn--sm details__back" onClick={goBack}>
          <ArrowLeft aria-hidden="true" />
          Back
        </button>

        {content}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */

function MovieDetails({ movie }) {
  const { isFavorite, toggleFavorite } = useFavorites();

  const isSaved = isFavorite(movie.imdbID);
  const genres = splitList(movie.Genre);
  const runtime = formatRuntime(movie.Runtime);
  const hasRating = hasValue(movie.imdbRating);
  const otherRatings = (movie.Ratings ?? []).filter(
    (rating) => rating.Source !== 'Internet Movie Database',
  );

  return (
    <article className="details__layout">
      <div className="details__poster">
        <Poster src={movie.Poster} title={movie.Title} eager />
      </div>

      <div className="details__info">
        <p className="eyebrow">
          <span className="eyebrow__dot" aria-hidden="true" />
          {hasValue(movie.Type) ? movie.Type : 'Movie'}
        </p>

        <h1 className={`details__title ${movie.Title.length > 26 ? 'details__title--long' : ''}`}>
          {movie.Title}
        </h1>

        <ul className="details__meta" role="list" aria-label="Movie facts">
          <li>
            <CalendarDays aria-hidden="true" />
            <span className="sr-only">Year: </span>
            {hasValue(movie.Year) ? movie.Year : 'Year unknown'}
          </li>
          <li>
            <Clock aria-hidden="true" />
            <span className="sr-only">Runtime: </span>
            {runtime ?? 'Runtime unknown'}
          </li>
          {hasValue(movie.Rated) && (
            <li>
              <span className="sr-only">Rated: </span>
              <span className="badge">{movie.Rated}</span>
            </li>
          )}
        </ul>

        {genres.length > 0 && (
          <ul className="details__genres" role="list" aria-label="Genres">
            {genres.map((genre) => (
              <li key={genre} className="chip chip--static">
                {genre}
              </li>
            ))}
          </ul>
        )}

        <div className="details__ratings">
          <div className="rating-card rating-card--imdb">
            <Star fill="currentColor" aria-hidden="true" />
            <div>
              <p className="rating-card__value">
                {hasRating ? (
                  <>
                    <strong>{movie.imdbRating}</strong>
                    <span>/10</span>
                  </>
                ) : (
                  <strong>N/A</strong>
                )}
              </p>
              <p className="rating-card__label">
                IMDb rating
                {hasValue(movie.imdbVotes) && ` · ${movie.imdbVotes} votes`}
              </p>
            </div>
          </div>

          {otherRatings.map((rating) => (
            <div key={rating.Source} className="rating-card">
              <div>
                <p className="rating-card__value">
                  <strong>{rating.Value}</strong>
                </p>
                <p className="rating-card__label">{rating.Source}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="details__actions">
          {/* OMDb has no trailer URLs → open a YouTube search in a new tab. */}
          <a
            className="btn btn--primary btn--lg"
            href={getTrailerSearchUrl(movie.Title)}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Play fill="currentColor" aria-hidden="true" />
            Watch Trailer
            <span className="sr-only"> (opens a YouTube search in a new tab)</span>
          </a>

          <button
            type="button"
            className={`btn btn--glass btn--lg ${isSaved ? 'is-active' : ''}`}
            onClick={() => toggleFavorite(movie)}
            aria-pressed={isSaved}
          >
            <Heart fill={isSaved ? 'currentColor' : 'none'} aria-hidden="true" />
            {isSaved ? 'In My Favorites' : 'Add to Favorites'}
          </button>

          <a
            className="btn btn--ghost btn--lg"
            href={getImdbUrl(movie.imdbID)}
            target="_blank"
            rel="noopener noreferrer"
          >
            IMDb
            <ExternalLink aria-hidden="true" />
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </div>

        <p className="details__hint">
          “Watch Trailer” opens a YouTube search for the official trailer — OMDb does not provide
          trailer links.
        </p>

        <section className="details__section" aria-labelledby="plot-title">
          <h2 id="plot-title" className="section-title">
            Storyline
          </h2>
          <p className="details__plot">
            {hasValue(movie.Plot) ? movie.Plot : 'No plot summary is available for this title.'}
          </p>
        </section>

        <section className="details__section" aria-labelledby="facts-title">
          <h2 id="facts-title" className="section-title">
            Details
          </h2>
          <dl className="facts">
            <Fact icon={User} label="Director" value={movie.Director} />
            <Fact icon={Users} label="Actors" value={movie.Actors} />
            <Fact icon={CalendarDays} label="Released" value={movie.Released} />
            <Fact icon={Languages} label="Language" value={movie.Language} />
            <Fact icon={Globe} label="Country" value={movie.Country} />
            <Fact icon={PenLine} label="Writer" value={movie.Writer} optional />
            <Fact icon={Banknote} label="Box office" value={movie.BoxOffice} optional />
            <Fact icon={Award} label="Awards" value={movie.Awards} optional />
          </dl>
        </section>
      </div>
    </article>
  );
}

/** One labelled value. Missing ("N/A") values say so instead of looking broken. */
function Fact({ icon: Icon, label, value, optional = false }) {
  const isAvailable = hasValue(value);
  if (!isAvailable && optional) return null;

  return (
    <div className="fact">
      <dt className="fact__label">
        <Icon aria-hidden="true" />
        {label}
      </dt>
      <dd className={`fact__value ${isAvailable ? '' : 'is-missing'}`}>
        {isAvailable ? value : 'Not available'}
      </dd>
    </div>
  );
}

/** Blurred poster behind the top of the page. Skipped when there is no poster. */
function Backdrop({ poster }) {
  const url = getPosterUrl(poster);
  const [hasFailed, setHasFailed] = useState(false);

  if (!url || hasFailed) return null;

  return (
    <div className="details__backdrop" aria-hidden="true">
      <img decoding="async" src={url} alt="" onError={() => setHasFailed(true)} />
    </div>
  );
}

function DetailsError({ error, onRetry }) {
  if (error?.code === OMDB_ERROR.INVALID_API_KEY) return <ApiKeyNotice reason="invalid" />;

  const { title, message, canRetry } = describeError(error);

  return (
    <StatusMessage tone="error" icon={TriangleAlert} title={title} message={message}>
      {canRetry && (
        <button type="button" className="btn btn--primary" onClick={onRetry}>
          <RefreshCw aria-hidden="true" />
          Try again
        </button>
      )}
      <Link to="/movies" className="btn btn--glass">
        <Compass aria-hidden="true" />
        Explore Movies
      </Link>
    </StatusMessage>
  );
}
