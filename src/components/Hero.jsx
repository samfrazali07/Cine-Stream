import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Flame, Info, Play, Star } from 'lucide-react';
import { fetchMovieVideos } from '../services/tmdbApi';
import {
  formatDate,
  formatRating,
  getBackdropUrl,
  pickBestTrailer,
} from '../utils/helpers';
import TrailerModal from './TrailerModal';

export default function Hero({ movie }) {
  const [trailerKey, setTrailerKey] = useState(null);
  const [isTrailerOpen, setIsTrailerOpen] = useState(false);
  const [trailerNotice, setTrailerNotice] = useState('');

  useEffect(() => {
    if (!movie?.id) return undefined;

    const controller = new AbortController();
    setTrailerKey(null);
    setTrailerNotice('');

    fetchMovieVideos(movie.id, controller.signal)
      .then((videos) => {
        const best = pickBestTrailer(videos);
        setTrailerKey(best?.key || null);
      })
      .catch((err) => {
        if (err?.name !== 'AbortError') {
          setTrailerKey(null);
        }
      });

    return () => controller.abort();
  }, [movie?.id]);

  if (!movie) {
    return (
      <section className="hero hero__skeleton">
        <div className="container">
          <div className="hero__content">
            <span className="hero__pill">Featured Today</span>
            <h1 className="hero__title">Discover Cinema</h1>
            <p className="hero__overview">
              Loading featured popular movie from TMDB...
            </p>
          </div>
        </div>
      </section>
    );
  }

  const backdropUrl = getBackdropUrl(movie.backdrop_path || movie.poster_path);
  const title = movie.title || movie.name || 'Featured Movie';

  const handleWatchTrailer = () => {
    if (trailerKey) {
      setTrailerNotice('');
      setIsTrailerOpen(true);
    } else {
      setTrailerNotice('No official YouTube trailer is available for this title.');
    }
  };

  return (
    <>
      <section className="hero" aria-label={`Featured movie: ${title}`}>
        {backdropUrl && (
          <img
            src={backdropUrl}
            alt={`${title} backdrop`}
            className="hero__backdrop"
          />
        )}
        <div className="hero__scrim" aria-hidden="true" />

        <div className="container">
          <div className="hero__content">
            <span className="hero__pill">
              <Flame size={14} />
              Featured Popular Movie
            </span>

            <h1 className="hero__title">{title}</h1>

            <div className="hero__meta">
              <span className="hero__meta-item hero__rating">
                <Star size={16} fill="#F59E0B" color="#F59E0B" />
                {formatRating(movie.vote_average)} / 10
              </span>
              <span className="hero__meta-item">
                <Calendar size={16} />
                {formatDate(movie.release_date)}
              </span>
            </div>

            <p className="hero__overview">
              {movie.overview || 'No overview available for this featured title.'}
            </p>

            <div className="hero__actions">
              <button
                type="button"
                className="btn btn--primary"
                onClick={handleWatchTrailer}
              >
                <Play size={18} fill="currentColor" />
                Watch Trailer
              </button>

              <Link to={`/movie/${movie.id}`} className="btn btn--glass">
                <Info size={18} />
                More Info
              </Link>
            </div>

            {trailerNotice && (
              <p
                style={{
                  marginTop: '12px',
                  fontSize: '0.88rem',
                  color: '#FCA5A5',
                }}
                role="status"
              >
                {trailerNotice}
              </p>
            )}
          </div>
        </div>
      </section>

      <TrailerModal
        isOpen={isTrailerOpen}
        onClose={() => setIsTrailerOpen(false)}
        videoKey={trailerKey}
        title={title}
      />
    </>
  );
}
