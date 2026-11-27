import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Poster from "../components/Poster.jsx";
import MovieRow from "../components/MovieRow.jsx";
import TrailerModal from "../components/TrailerModal.jsx";
import Loading, { ErrorState } from "../components/Loading.jsx";
import { IconHeart, IconPlay } from "../components/Icons.jsx";
import { getMovieCredits, getMovieDetails, getMovieVideos, getSimilarMovies } from "../services/tmdbApi.js";
import { useFavorites } from "../context/FavoritesContext.jsx";
import {
  PHOTOS,
  backdropUrl,
  formatCount,
  formatDate,
  formatMoney,
  formatRating,
  formatRuntime,
  languageName,
  movieTitle,
  pickTrailer,
  profileUrl,
  ratingTone,
  safeHttpUrl,
  safeYoutubeKey,
  sanitizeMovies,
} from "../utils/helpers.js";

export default function MovieDetails() {
  const { id } = useParams();
  const { isFavorite, toggleFavorite, notify } = useFavorites();
  const [movie, setMovie] = useState(null);
  const [videos, setVideos] = useState([]);
  const [similar, setSimilar] = useState([]);
  const [cast, setCast] = useState([]);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");
  const [trailerOpen, setTrailerOpen] = useState(false);
  const [embed, setEmbed] = useState(false);

  const load = useCallback(async (signal) => {
    setStatus("loading");
    setError("");
    setMovie(null);
    try {
      const details = await getMovieDetails(id, signal);
      const [videoData, similarData, creditData] = await Promise.all([
        getMovieVideos(id, signal).catch(() => ({ results: [] })),
        getSimilarMovies(id, signal).catch(() => ({ results: [] })),
        getMovieCredits(id, signal).catch(() => ({ cast: [] })),
      ]);
      if (signal?.aborted) return;
      setMovie(details);
      setVideos(Array.isArray(videoData.results) ? videoData.results : []);
      setSimilar(sanitizeMovies(similarData.results).slice(0, 14));
      setCast(Array.isArray(creditData.cast) ? creditData.cast.slice(0, 12) : []);
      setStatus("ready");
      document.title = `${details.title} · Cine-Stream`;
    } catch (err) {
      if (err?.name === "AbortError") return;
      setError(err.message || "This title could not be loaded.");
      setStatus("error");
      document.title = "Title unavailable · Cine-Stream";
    }
  }, [id]);

  useEffect(() => {
    const controller = new AbortController();
    setEmbed(false);
    load(controller.signal);
    return () => controller.abort();
  }, [load]);

  const trailer = pickTrailer(videos);
  const saved = movie ? isFavorite(movie.id) : false;
  const homepage = movie ? safeHttpUrl(movie.homepage) : null;
  const budget = movie ? formatMoney(movie.budget) : null;
  const revenue = movie ? formatMoney(movie.revenue) : null;
  const closeTrailer = useCallback(() => setTrailerOpen(false), []);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      notify("Link copied");
    } catch {
      notify("Could not copy the link");
    }
  }

  if (status === "loading") {
    return (
      <div className="detail-hero" aria-busy="true">
        <div className="hero-skeleton" />
        <div className="wrap" style={{ position: "relative", zIndex: 1, padding: "8rem 0 3rem" }}>
          <Loading label="Loading title" />
        </div>
      </div>
    );
  }

  if (status === "error" || !movie) {
    return (
      <div className="wrap" style={{ paddingTop: "8rem", paddingBottom: "3rem" }}>
        <ErrorState title="Title not found" message={error} onRetry={() => load()} />
        <div style={{ marginTop: "1rem" }}>
          <Link to="/movies" className="btn btn-line">
            Back to movies
          </Link>
        </div>
      </div>
    );
  }

  const backdrop = backdropUrl(movie.backdrop_path, "w1280");

  return (
    <>
      <section className="detail-hero">
        {backdrop ? <img className="cover" src={backdrop} alt="" /> : <img className="cover" src={PHOTOS.aisle} alt="" />}
        <div className="hero-scrim" />
        <div className="hero-fade" />
        <div className="detail-layout">
          <div className="detail-poster">
            <Poster path={movie.poster_path} title={movieTitle(movie)} />
          </div>
          <div>
            <Link to="/movies" className="btn btn-glass">
              All movies
            </Link>
            <h1 className="detail-title">{movie.title}</h1>
            {movie.tagline ? <p className="tagline">{movie.tagline}</p> : null}
            <div className="hero-meta">
              <span className={`score ${ratingTone(movie.vote_average)}`}>★ {formatRating(movie.vote_average)} TMDB</span>
              <span>{formatCount(movie.vote_count)} votes</span>
              <span>{formatDate(movie.release_date)}</span>
              <span>{formatRuntime(movie.runtime)}</span>
            </div>
            <p className="hero-overview">{movie.overview || "No overview has been published for this title."}</p>
            <div className="btn-row" style={{ marginTop: "1rem" }}>
              <button type="button" className="btn btn-primary" onClick={() => setTrailerOpen(true)}>
                <IconPlay className="icon" /> Watch Trailer
              </button>
              <button type="button" className="btn btn-glass" onClick={() => toggleFavorite(movie)}>
                <IconHeart className="icon" filled={saved} /> {saved ? "Saved" : "Save"}
              </button>
              <button type="button" className="btn btn-glass" onClick={copyLink}>
                Copy link
              </button>
            </div>
            <div style={{ marginTop: "0.8rem" }}>
              {(movie.genres || []).map((genre) => (
                <Link
                  key={genre.id}
                  className="genre-link"
                  to={`/movies?genre=${genre.id}&name=${encodeURIComponent(genre.name)}`}
                  style={{ color: "white", borderColor: "rgba(255,255,255,0.2)" }}
                >
                  {genre.name}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <div className="content-grid">
        <div className="panel">
          <h2>Trailer</h2>
          {trailer && safeYoutubeKey(trailer.key) ? (
            <div className="trailer-frame">
              {embed ? (
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${safeYoutubeKey(trailer.key)}?rel=0`}
                  title={`${movie.title} trailer`}
                  allow="encrypted-media; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <>
                  <img src={backdrop || PHOTOS.projector} alt="" />
                  <button type="button" className="play-fab" onClick={() => setEmbed(true)}>
                    <span>
                      <IconPlay className="icon-lg" />
                    </span>
                  </button>
                </>
              )}
            </div>
          ) : (
            <p className="fine">No YouTube trailer is attached to this title.</p>
          )}
          <h2 style={{ marginTop: "1.3rem" }}>Overview</h2>
          <p className="fine" style={{ maxWidth: "70ch", color: "var(--text)" }}>
            {movie.overview || "No overview has been published for this title."}
          </p>
        </div>
        <div className="panel">
          <h2>Details</h2>
          <div className="facts" style={{ marginTop: 0 }}>
            <div className="fact">
              <span>Release date</span>
              <strong>{formatDate(movie.release_date)}</strong>
            </div>
            <div className="fact">
              <span>Runtime</span>
              <strong>{formatRuntime(movie.runtime)}</strong>
            </div>
            <div className="fact">
              <span>Language</span>
              <strong>{languageName(movie)}</strong>
            </div>
            <div className="fact">
              <span>Rating</span>
              <strong>{formatRating(movie.vote_average)} / 10</strong>
            </div>
            <div className="fact">
              <span>Status</span>
              <strong>{movie.status || "Unknown"}</strong>
            </div>
            <div className="fact">
              <span>Original title</span>
              <strong>{movie.original_title || movie.title}</strong>
            </div>
            {budget ? (
              <div className="fact">
                <span>Budget</span>
                <strong>{budget}</strong>
              </div>
            ) : null}
            {revenue ? (
              <div className="fact">
                <span>Revenue</span>
                <strong>{revenue}</strong>
              </div>
            ) : null}
          </div>
          {homepage ? (
            <div style={{ marginTop: "1rem" }}>
              <a className="btn btn-line" href={homepage} target="_blank" rel="noreferrer">
                Official site
              </a>
            </div>
          ) : null}
        </div>
      </div>

      {cast.length > 0 ? (
        <section className="section" style={{ paddingTop: 0 }}>
          <div className="wrap">
            <div className="cast-head">
              <h2>Top billed</h2>
            </div>
            <div className="cast-row">
              {cast.map((person) => (
                <div className="cast-card" key={person.cast_id || person.credit_id || person.id}>
                  {person.profile_path ? (
                    <img src={profileUrl(person.profile_path)} alt={`${person.name} portrait`} loading="lazy" />
                  ) : (
                    <div className="cast-fallback" aria-hidden="true">
                      {person.name?.slice(0, 1)}
                    </div>
                  )}
                  <strong>{person.name}</strong>
                  <span>{person.character}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <MovieRow kicker="If you stayed for this" title="Similar movies" movies={similar} />

      {trailerOpen ? (
        <TrailerModal
          title={movie.title}
          status={trailer ? "ready" : "missing"}
          youtubeKey={trailer?.key}
          onClose={closeTrailer}
        />
      ) : null}
    </>
  );
}
