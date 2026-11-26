import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  Clock,
  Globe,
  Heart,
  Play,
  Star,
} from 'lucide-react';
import Loading from '../components/Loading';
import MovieGrid from '../components/MovieGrid';
import TrailerModal from '../components/TrailerModal';
import { useFavorites } from '../hooks/useFavorites';
import {
  fetchMovieDetails,
  fetchMovieVideos,
  fetchSimilarMovies,
} from '../services/tmdbApi';
import {
  formatDate,
  formatRating,
  formatRuntime,
  getBackdropUrl,
  getPosterUrl,
  pickBestTrailer,
} from '../utils/helpers';

export default function MovieDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isFavorite, toggleFavorite } = useFavorites();

  const [movie, setMovie] = useState(null);
  const [trailer, setTrailer] = useState(null);
  const [similarMovies, setSimilarMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isTrailerOpen, setIsTrailerOpen] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [id]);

  useEffect(() => {
    if (!id) return undefined;

    const controller = new AbortController();
    setLoading(true);
    setError('');

    Promise.all([
      fetchMovieDetails(id, controller.signal),
      fetchMovieVideos(id, controller.signal).catch((err) => {
        if (err?.name === 'AbortError') throw err;
        return [];
      }),
      fetchSimilarMovies(id, controller.signal),
    ])
      .then(([detailsData, videosData, similarData]) => {
        if (controller.signal.aborted) return;
        setMovie(detailsData);
        setTrailer(pickBestTrailer(videosData));
        setSimilarMovies(similarData);
      })
      .catch((err) => {
        if (err?.name === 'AbortError') return;
        setError(err?.message || 'Failed to load movie details.');
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [id]);

  if (loading) {
    return (
      <div className="container" style={{ paddingTop: '120px' }}>
        <Loading message="Loading movie details..." />
      </div>
    );
  }

  if (error || !movie) {
    return (
      <div className="container" style={{ paddingTop: '120px' }}>
        <div className="state-card" role="alert">
          <div className="state-card__icon">
            <AlertCircle size={30} />
          </div>
          <h1 className="state-card__title">Could Not Load Movie</h1>
          <p className="state-card__desc">{error || 'Movie not found.'}</p>
          <Link to="/" className="btn btn--primary">
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  const backdropUrl = getBackdropUrl(movie.backdrop_path);
  const posterUrl = getPosterUrl(movie.poster_path);
  const favorite = isFavorite(movie.id);
  const languageLabel = movie.original_language
    ? movie.original_language.toUpperCase()
    : 'N/A';

  return (
    <>
      <section className="details-hero">
        {backdropUrl && (
          <img
            src={backdropUrl}
            alt={`${movie.title} backdrop`}
            className="details-hero__backdrop"
          />
        )}
        <div className="details-hero__scrim" aria-hidden="true" />

        <div className="container details-hero__inner">
          <button
            type="button"
            className="details-back-btn"
            onClick={() => navigate(-1)}
          >
            <ArrowLeft size={16} />
            Back
          </button>

          <div className="details-layout">
            <img
              src={posterUrl}
              alt={`${movie.title} poster`}
              className="details-poster"
              loading="lazy"
              onError={(e) => {
                if (!e.currentTarget.src.endsWith('/placeholder.svg')) {
                  e.currentTarget.src = '/placeholder.svg';
                }
              }}
            />

            <div>
              <h1 className="details-info__title">{movie.title}</h1>
              {movie.tagline && (
                <p className="details-info__tagline">&ldquo;{movie.tagline}&rdquo;</p>
              )}

              <div className="details-info__meta">
                <span className="hero__meta-item hero__rating">
                  <Star size={16} fill="#F59E0B" color="#F59E0B" />
                  {formatRating(movie.vote_average)} / 10
                </span>
                <span className="hero__meta-item">
                  <Calendar size={16} />
                  {formatDate(movie.release_date)}
                </span>
                <span className="hero__meta-item">
                  <Clock size={16} />
                  {formatRuntime(movie.runtime)}
                </span>
                <span className="hero__meta-item">
                  <Globe size={16} />
                  {languageLabel}
                </span>
              </div>

              {Array.isArray(movie.genres) && movie.genres.length > 0 && (
                <div className="details-genres">
                  {movie.genres.map((genre) => (
                    <span key={genre.id} className="genre-pill">
                      {genre.name}
                    </span>
                  ))}
                </div>
              )}

              <h2 className="details-overview-title">Overview</h2>
              <p className="details-overview">
                {movie.overview || 'No overview available for this movie.'}
              </p>

              <div className="details-actions">
                {trailer && (
                  <button
                    type="button"
                    className="btn btn--primary"
                    onClick={() => setIsTrailerOpen(true)}
                  >
                    <Play size={18} fill="currentColor" />
                    Watch Trailer
                  </button>
                )}

                <button
                  type="button"
                  className="btn btn--glass"
                  onClick={() => toggleFavorite(movie)}
                >
                  <Heart
                    size={18}
                    fill={favorite ? '#E50914' : 'none'}
                    color={favorite ? '#E50914' : 'currentColor'}
                  />
                  {favorite ? 'Remove from Favorites' : 'Add to Favorites'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="container">
        {trailer && (
          <section className="details-trailer-section" aria-label="Official trailer">
            <div className="section__header">
              <h2 className="section__title">
                <span className="section__title-bar" aria-hidden="true" />
                Official Trailer
              </h2>
            </div>
            <div className="details-trailer-frame">
              <iframe
                className="modal-box__iframe"
                src={`https://www.youtube.com/embed/${trailer.key}?rel=0`}
                title={`${movie.title} trailer`}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          </section>
        )}

        {similarMovies.length > 0 && (
          <section className="section" aria-label="Similar movies">
            <div className="section__header">
              <h2 className="section__title">
                <span className="section__title-bar" aria-hidden="true" />
                Similar Movies
              </h2>
            </div>
            <MovieGrid movies={similarMovies} />
          </section>
        )}
      </div>

      <TrailerModal
        isOpen={isTrailerOpen}
        onClose={() => setIsTrailerOpen(false)}
        videoKey={trailer?.key}
        title={movie.title}
      />
    </>
  );
}
