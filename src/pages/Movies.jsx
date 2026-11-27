import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import SearchBar from "../components/SearchBar.jsx";
import MovieGrid from "../components/MovieGrid.jsx";
import { discoverMovies, getMoviesByCategory, searchMovies } from "../services/tmdbApi.js";
import { usePagedMovies } from "../hooks/usePagedMovies.js";
import { BROWSE_GENRES, CATEGORIES, PHOTOS } from "../utils/helpers.js";

export default function Movies() {
  const [searchParams, setSearchParams] = useSearchParams();
  const urlQuery = searchParams.get("q") || "";
  const urlGenre = searchParams.get("genre") || "";
  const urlName = searchParams.get("name") || "";
  const urlCategory = CATEGORIES.some((item) => item.id === searchParams.get("cat"))
    ? searchParams.get("cat")
    : "popular";

  const [query, setQuery] = useState(urlQuery);
  const [category, setCategory] = useState(urlCategory);
  const [genre, setGenre] = useState(urlGenre);
  const [genreName, setGenreName] = useState(urlName);
  const [searchSeed, setSearchSeed] = useState(0);

  useEffect(() => {
    setQuery(urlQuery);
  }, [urlQuery]);

  useEffect(() => {
    setCategory(urlCategory);
    setGenre(urlGenre);
    setGenreName(urlName);
  }, [urlCategory, urlGenre, urlName]);

  useEffect(() => {
    document.title = query ? `Search “${query}” · Cine-Stream` : "Movies · Cine-Stream";
  }, [query]);

  const isSearching = query.trim().length >= 2;
  const activeGenre = !isSearching ? genre : "";
  const resetKey = isSearching ? `search:${query.trim()}` : activeGenre ? `genre:${activeGenre}` : `cat:${category}`;

  const fetcher = useCallback(
    (page, signal) => {
      if (query.trim().length >= 2) return searchMovies(query.trim(), page, signal);
      if (genre) return discoverMovies({ genres: genre, page }, signal);
      return getMoviesByCategory(category, page, signal);
    },
    [query, genre, category]
  );

  const feed = usePagedMovies(fetcher, resetKey);
  const activeCategory = CATEGORIES.find((item) => item.id === category) || CATEGORIES[0];
  const heading = isSearching
    ? `Results for “${query.trim()}”`
    : activeGenre
      ? genreName || "Genre"
      : activeCategory.label;

  function selectCategory(next) {
    const params = new URLSearchParams(searchParams);
    params.set("cat", next);
    params.delete("genre");
    params.delete("name");
    params.delete("q");
    setSearchParams(params, { replace: true });
  }

  function selectGenre(next) {
    const params = new URLSearchParams(searchParams);
    params.set("genre", String(next.id));
    params.set("name", next.name);
    params.delete("q");
    setSearchParams(params, { replace: true });
  }

  function clearFilters() {
    setQuery("");
    setSearchSeed((value) => value + 1);
    setSearchParams({}, { replace: true });
  }

  return (
    <>
      <section className="page-hero">
        <img src={PHOTOS.vintageHouse} alt="" />
        <div className="hero-scrim" />
        <div className="wrap">
          <p className="kicker" style={{ color: "#ffb4b7" }}>The library</p>
          <h1 className="page-title">Movies</h1>
          <p className="fine" style={{ color: "rgba(255,255,255,0.8)" }}>
            Search waits 500ms after you pause. Scroll to load the next page.
          </p>
        </div>
      </section>
      <section className="page-block">
        <div className="wrap">
          <SearchBar
            key={`${urlQuery}-${searchSeed}`}
            defaultValue={urlQuery}
            isLoading={isSearching && (feed.loading || feed.loadingMore)}
            onDebouncedChange={(value) => setQuery(value.trim())}
            placeholder="Search by title"
          />
          <p className="fine">Requests fire after a 500ms pause, not on every keystroke. One character is not enough.</p>
          {query.trim().length === 1 ? <p className="fine">Type one more character to search.</p> : null}

          {!isSearching ? (
            <div className="filters">
              <div className="filter-row" role="tablist" aria-label="Collections">
                {CATEGORIES.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className={`filter-btn ${!activeGenre && category === item.id ? "is-on" : ""}`}
                    onClick={() => selectCategory(item.id)}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
              <div className="filter-row" aria-label="Genres">
                {BROWSE_GENRES.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className={`filter-btn ${activeGenre === String(item.id) ? "is-on" : ""}`}
                    onClick={() => selectGenre(item)}
                  >
                    {item.name}
                  </button>
                ))}
                {activeGenre || urlQuery ? (
                  <button type="button" className="filter-btn" onClick={clearFilters}>
                    Clear
                  </button>
                ) : null}
              </div>
            </div>
          ) : (
            <div className="filters">
              <button type="button" className="filter-btn" onClick={clearFilters}>
                Clear search
              </button>
            </div>
          )}

          <div className="section-head">
            <div>
              <p className="kicker">{isSearching ? "Search" : "Now playing the aisle"}</p>
              <h2>{heading}</h2>
            </div>
            <p className="fine" aria-live="polite">
              {feed.movies.length ? `${feed.movies.length} titles` : ""}
            </p>
          </div>
          <MovieGrid
            movies={feed.movies}
            loading={feed.loading}
            loadingMore={feed.loadingMore}
            error={feed.error}
            hasMore={feed.hasMore}
            onLoadMore={feed.loadMore}
            onRetry={feed.reload}
            emptyTitle={isSearching ? "No movies found" : "This collection is empty"}
            emptyText={
              isSearching
                ? `Nothing matched “${query.trim()}”. Check the spelling or try a shorter title.`
                : "TMDB returned an empty page for this filter."
            }
          />
        </div>
      </section>
    </>
  );
}
