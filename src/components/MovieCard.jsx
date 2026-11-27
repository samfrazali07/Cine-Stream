import { memo, useState } from "react";
import { Link } from "react-router-dom";
import Poster from "./Poster.jsx";
import { IconHeart } from "./Icons.jsx";
import { useFavorites } from "../context/FavoritesContext.jsx";
import { formatRating, movieTitle, ratingTone, yearFromDate } from "../utils/helpers.js";

function MovieCard({ movie, showRemove = false }) {
  const { isFavorite, toggleFavorite, removeFavorite } = useFavorites();
  const [pop, setPop] = useState(false);
  const title = movieTitle(movie);
  const saved = isFavorite(movie.id);
  const tone = ratingTone(movie.vote_average);

  function onHeart(event) {
    event.preventDefault();
    event.stopPropagation();
    setPop(true);
    if (showRemove) removeFavorite(movie.id);
    else toggleFavorite(movie);
  }

  return (
    <article className="movie-card">
      <Link to={`/movie/${movie.id}`} className="movie-card-link" aria-label={`Open details for ${title}`}>
        <div className="movie-card-poster">
          <Poster path={movie.poster_path} title={title} />
          <span className={`rating-pill ${tone}`}>★ {formatRating(movie.vote_average)}</span>
        </div>
        <div className="movie-card-meta">
          <h3>{title}</h3>
          <p>{yearFromDate(movie.release_date)}</p>
        </div>
      </Link>
      <button
        type="button"
        className={`heart-btn ${saved ? "is-on" : ""} ${pop ? "is-pop" : ""}`}
        aria-label={saved ? `Remove ${title} from favorites` : `Save ${title} to favorites`}
        aria-pressed={saved}
        onClick={onHeart}
        onAnimationEnd={() => setPop(false)}
      >
        <IconHeart className="icon" filled={saved || showRemove} />
      </button>
      {showRemove ? (
        <div className="movie-card-meta" style={{ paddingTop: 0 }}>
          <button type="button" className="remove-link" onClick={() => removeFavorite(movie.id)}>
            Remove favorite
          </button>
        </div>
      ) : null}
    </article>
  );
}

export default memo(MovieCard);
