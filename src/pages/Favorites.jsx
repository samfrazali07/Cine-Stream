import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import MovieGrid from "../components/MovieGrid.jsx";
import { useFavorites } from "../context/FavoritesContext.jsx";
import { PHOTOS } from "../utils/helpers.js";

export default function Favorites() {
  const { favorites, clearFavorites } = useFavorites();
  const [sort, setSort] = useState("recent");
  const [filter, setFilter] = useState("");
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    document.title = "My Favorites · Cine-Stream";
  }, []);

  useEffect(() => {
    if (!favorites.length) setArmed(false);
  }, [favorites.length]);

  const visible = useMemo(() => {
    const needle = filter.trim().toLowerCase();
    const filtered = needle
      ? favorites.filter((movie) => movie.title.toLowerCase().includes(needle))
      : favorites;
    const copy = [...filtered];
    if (sort === "rating") copy.sort((a, b) => (b.vote_average || 0) - (a.vote_average || 0));
    if (sort === "title") copy.sort((a, b) => a.title.localeCompare(b.title));
    if (sort === "year") copy.sort((a, b) => String(b.release_date).localeCompare(String(a.release_date)));
    return copy;
  }, [favorites, filter, sort]);

  return (
    <section className="page-block" style={{ paddingTop: "6.5rem" }}>
      <div className="wrap">
        <p className="kicker">Saved on this device</p>
        <div className="section-head">
          <h1 className="page-title">My Favorites</h1>
          <p className="fine" aria-live="polite">
            {favorites.length === 0 ? "The house is empty" : `${favorites.length} saved`}
          </p>
        </div>

        {favorites.length === 0 ? (
          <div className="empty-hero">
            <img src={PHOTOS.emptySeats} alt="Empty red cinema seats waiting for a saved list" />
            <div className="state-card">
              <p className="kicker">Private list</p>
              <h3>Your private list is still dark.</h3>
              <p>Tap the heart on any poster. It stays here after a refresh — stored in this browser, not an account.</p>
              <div style={{ marginTop: "0.9rem" }}>
                <Link to="/movies" className="btn btn-primary">
                  Browse movies
                </Link>
              </div>
            </div>
          </div>
        ) : (
          <>
            <div className="filters">
              <div className="search-bar">
                <input
                  value={filter}
                  onChange={(event) => setFilter(event.target.value)}
                  placeholder="Filter saved titles"
                  aria-label="Filter saved titles"
                />
              </div>
              <div className="filter-row">
                {[
                  ["recent", "Recently saved"],
                  ["rating", "Highest rated"],
                  ["title", "A–Z"],
                  ["year", "Newest year"],
                ].map(([id, label]) => (
                  <button key={id} type="button" className={`filter-btn ${sort === id ? "is-on" : ""}`} onClick={() => setSort(id)}>
                    {label}
                  </button>
                ))}
                <button type="button" className="btn btn-danger" onClick={() => (armed ? clearFavorites() : setArmed(true))}>
                  {armed ? "Confirm clear" : "Clear all"}
                </button>
                {armed ? (
                  <button type="button" className="filter-btn" onClick={() => setArmed(false)}>
                    Cancel
                  </button>
                ) : null}
              </div>
            </div>
            <MovieGrid
              movies={visible}
              showRemove
              emptyTitle="No saved title matches"
              emptyText="Clear the filter or save another movie."
            />
          </>
        )}
      </div>
    </section>
  );
}
