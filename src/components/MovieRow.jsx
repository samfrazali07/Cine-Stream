import { useRef } from "react";
import MovieCard from "./MovieCard.jsx";
import { IconChevron } from "./Icons.jsx";

export default function MovieRow({ title, kicker, movies = [], loading = false, error = "" }) {
  const scrollerRef = useRef(null);
  if (!loading && !error && movies.length === 0) return null;

  function scrollByDir(direction) {
    const node = scrollerRef.current;
    if (!node) return;
    node.scrollBy({ left: direction * node.clientWidth * 0.82, behavior: "smooth" });
  }

  return (
    <section className="section" aria-label={title}>
      <div className="wrap">
        <div className="section-head">
          <div>
            {kicker ? <p className="kicker">{kicker}</p> : null}
            <h2>{title}</h2>
          </div>
        </div>
        {error ? <p className="fine">{error}</p> : null}
        {loading ? (
          <div className="row-scroller" aria-hidden="true">
            {Array.from({ length: 6 }, (_, index) => (
              <div className="row-card" key={index}>
                <div className="skeleton-card" />
              </div>
            ))}
          </div>
        ) : null}
        {!loading && movies.length > 0 ? (
          <div className="row-wrap">
            <button type="button" className="row-arrow left" aria-label={`Scroll ${title} left`} onClick={() => scrollByDir(-1)}>
              <IconChevron className="icon" direction="left" />
            </button>
            <div className="row-scroller" ref={scrollerRef}>
              {movies.map((movie) => (
                <div className="row-card" key={movie.id}>
                  <MovieCard movie={movie} />
                </div>
              ))}
            </div>
            <button type="button" className="row-arrow right" aria-label={`Scroll ${title} right`} onClick={() => scrollByDir(1)}>
              <IconChevron className="icon" />
            </button>
          </div>
        ) : null}
      </div>
    </section>
  );
}
