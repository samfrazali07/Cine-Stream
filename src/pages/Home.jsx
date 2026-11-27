import { useCallback, useEffect, useState } from "react";
import Hero from "../components/Hero.jsx";
import MoodMatcher from "../components/MoodMatcher.jsx";
import MovieRow from "../components/MovieRow.jsx";
import MovieGrid from "../components/MovieGrid.jsx";
import { getMoviesByCategory, getPopularMovies, getTrendingMovies } from "../services/tmdbApi.js";
import { usePagedMovies } from "../hooks/usePagedMovies.js";
import { sanitizeMovies } from "../utils/helpers.js";

export default function Home() {
  const [trending, setTrending] = useState([]);
  const [topRated, setTopRated] = useState([]);
  const [spotlightStatus, setSpotlightStatus] = useState("loading");
  const [spotlightError, setSpotlightError] = useState("");
  const [topStatus, setTopStatus] = useState("loading");
  const [topError, setTopError] = useState("");

  const loadSpotlight = useCallback(async (signal) => {
    setSpotlightStatus("loading");
    setSpotlightError("");
    try {
      const data = await getTrendingMovies(signal);
      const movies = sanitizeMovies(data.results);
      setTrending(movies);
      setSpotlightStatus(movies.length ? "ready" : "empty");
    } catch (error) {
      if (error?.name === "AbortError") return;
      setSpotlightError(error.message || "Featured titles could not be loaded.");
      setSpotlightStatus("error");
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadSpotlight(controller.signal);
    setTopStatus("loading");
    setTopError("");
    getMoviesByCategory("top_rated", 1, controller.signal)
      .then((data) => {
        setTopRated(sanitizeMovies(data.results).slice(0, 16));
        setTopStatus("ready");
      })
      .catch((error) => {
        if (error?.name === "AbortError") return;
        setTopError(error.message || "Top rated titles could not be loaded.");
        setTopStatus("error");
      });
    return () => controller.abort();
  }, [loadSpotlight]);

  const fetchPopular = useCallback((page, signal) => getPopularMovies(page, signal), []);
  const popular = usePagedMovies(fetchPopular, "home-popular");

  useEffect(() => {
    document.title = "Cine-Stream — Movie Discovery";
  }, []);

  const featured = trending.filter((movie) => movie.backdrop_path).slice(0, 6);

  return (
    <>
      <Hero
        movies={featured}
        loading={spotlightStatus === "loading"}
        error={spotlightError}
        onRetry={() => loadSpotlight()}
      />
      <MoodMatcher />
      <MovieRow
        kicker="This week"
        title="Trending"
        movies={trending.slice(0, 16)}
        loading={spotlightStatus === "loading"}
        error={spotlightError}
      />
      <MovieRow
        kicker="Critics' aisle"
        title="Top rated"
        movies={topRated}
        loading={topStatus === "loading"}
        error={topError}
      />
      <section className="section" aria-labelledby="popular-heading">
        <div className="wrap">
          <div className="section-head">
            <div>
              <p className="kicker">Keep scrolling</p>
              <h2 id="popular-heading">Popular movies</h2>
              <p className="fine">Live from TMDB. New pages arrive when you reach the bottom — no pager, no duplicates.</p>
            </div>
            <p className="fine" aria-live="polite">
              {popular.movies.length ? `${popular.movies.length} titles loaded` : ""}
            </p>
          </div>
          <MovieGrid
            movies={popular.movies}
            loading={popular.loading}
            loadingMore={popular.loadingMore}
            error={popular.error}
            hasMore={popular.hasMore}
            onLoadMore={popular.loadMore}
            onRetry={popular.reload}
            emptyTitle="Popular aisle is empty"
            emptyText="TMDB didn’t return popular titles. Retry in a moment."
          />
        </div>
      </section>
    </>
  );
}
