import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import TrailerModal from "./TrailerModal.jsx";
import { IconInfo, IconPlay } from "./Icons.jsx";
import { getMovieVideos } from "../services/tmdbApi.js";
import { backdropUrl, formatDate, formatRating, movieTitle, pickTrailer, ratingTone, truncate, yearFromDate } from "../utils/helpers.js";
import { PHOTOS } from "../utils/helpers.js";

export default function Hero({ movies = [], loading = false, error = "", onRetry }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [trailerOpen, setTrailerOpen] = useState(false);
  const [trailerStatus, setTrailerStatus] = useState("idle");
  const [trailerKey, setTrailerKey] = useState("");

  const safeIndex = movies.length ? index % movies.length : 0;
  const movie = movies[safeIndex];

  useEffect(() => {
    setIndex(0);
  }, [movies.length]);

  useEffect(() => {
    if (!movie || movies.length < 2 || paused || trailerOpen) return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    if (window.matchMedia("(pointer: coarse)").matches) return undefined;
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % movies.length);
    }, 8000);
    return () => window.clearInterval(timer);
  }, [movie, movies.length, paused, trailerOpen]);

  const closeTrailer = useCallback(() => {
    setTrailerOpen(false);
    setTrailerStatus("idle");
    setTrailerKey("");
  }, []);

  const openTrailer = useCallback(async () => {
    if (!movie) return;
    setTrailerOpen(true);
    setTrailerStatus("loading");
    setTrailerKey("");
    try {
      const data = await getMovieVideos(movie.id);
      const trailer = pickTrailer(data.results);
      if (!trailer) {
        setTrailerStatus("missing");
        return;
      }
      setTrailerKey(trailer.key);
      setTrailerStatus("ready");
    } catch (err) {
      if (err?.name === "AbortError") return;
      setTrailerStatus("error");
    }
  }, [movie]);

  return (
    <section
      className="hero"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      {loading ? <div className="hero-skeleton" /> : null}
      {!loading && movie?.backdrop_path ? (
        <img
          key={movie.id}
          className="hero-bg"
          src={backdropUrl(movie.backdrop_path, "w1280")}
          alt=""
        />
      ) : null}
      {!loading && !movie ? (
        <img className="hero-bg" src={PHOTOS.projector} alt="" />
      ) : null}
      <div className="hero-scrim" />
      <div className="hero-fade" />
      <p className="hero-spine">Now showing</p>
      <div className="wrap hero-copy">
        <p className="kicker" style={{ color: "#ffb4b7" }}>Featured screening</p>
        {error ? (
          <>
            <h1 className="hero-title is-long">The marquee is dark</h1>
            <p className="hero-overview">{error}</p>
            {onRetry ? (
              <div className="btn-row" style={{ marginTop: "1rem" }}>
                <button type="button" className="btn btn-primary" onClick={onRetry}>
                  Retry featured titles
                </button>
              </div>
            ) : null}
          </>
        ) : null}
        {!error && !movie && !loading ? (
          <>
            <h1 className="hero-title is-long">House lights down</h1>
            <p className="hero-overview">No featured title came back from TMDB. The popular aisle below may still be open.</p>
          </>
        ) : null}
        {movie ? (
          <>
            <h1 className={movieTitle(movie).length > 22 ? "hero-title is-long" : "hero-title"}>{movieTitle(movie)}</h1>
            <div className="hero-meta">
              <span className={`score ${ratingTone(movie.vote_average)}`}>★ {formatRating(movie.vote_average)} TMDB</span>
              <span>{formatDate(movie.release_date)}</span>
              <span>{yearFromDate(movie.release_date)}</span>
            </div>
            <p className="hero-overview">{truncate(movie.overview, 220) || "No overview has been published for this title yet."}</p>
            <div className="btn-row" style={{ marginTop: "1.2rem" }}>
              <button type="button" className="btn btn-primary" onClick={openTrailer}>
                <IconPlay className="icon" /> Watch Trailer
              </button>
              <Link to={`/movie/${movie.id}`} className="btn btn-glass">
                <IconInfo className="icon" /> More Info
              </Link>
            </div>
            {movies.length > 1 ? (
              <div className="hero-dots" role="tablist" aria-label="Featured movies">
                {movies.map((item, itemIndex) => (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={itemIndex === safeIndex}
                    aria-label={`Feature ${movieTitle(item)}`}
                    className={itemIndex === safeIndex ? "is-on" : ""}
                    onClick={() => setIndex(itemIndex)}
                  />
                ))}
              </div>
            ) : null}
          </>
        ) : null}
      </div>
      {trailerOpen ? (
        <TrailerModal
          title={movie ? movieTitle(movie) : "Trailer"}
          status={trailerStatus}
          youtubeKey={trailerKey}
          onClose={closeTrailer}
        />
      ) : null}
    </section>
  );
}
