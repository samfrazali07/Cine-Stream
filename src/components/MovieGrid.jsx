import MovieCard from "./MovieCard.jsx";
import Loading, { EmptyState, ErrorState, SkeletonGrid } from "./Loading.jsx";
import { useInfiniteScroll } from "../hooks/useInfiniteScroll.js";

export default function MovieGrid({
  movies = [],
  loading = false,
  loadingMore = false,
  error = "",
  hasMore = false,
  onLoadMore,
  onRetry,
  emptyTitle = "No titles in this aisle",
  emptyText = "Try another search or come back when the program changes.",
  showRemove = false,
}) {
  const sentinelRef = useInfiniteScroll(onLoadMore || (() => {}), {
    enabled: Boolean(hasMore && onLoadMore && !loading && !loadingMore && !error),
  });

  if (loading && movies.length === 0) return <SkeletonGrid />;

  if (error && movies.length === 0) {
    return <ErrorState message={error} onRetry={onRetry} />;
  }

  if (!loading && movies.length === 0) {
    return <EmptyState title={emptyTitle} text={emptyText} />;
  }

  return (
    <div>
      <div className="movie-grid" role="list">
        {movies.map((movie) => (
          <div role="listitem" key={movie.id}>
            <MovieCard movie={movie} showRemove={showRemove} />
          </div>
        ))}
      </div>
      {hasMore ? <div ref={sentinelRef} className="sentinel" aria-hidden="true" /> : null}
      {loadingMore ? <Loading label="Loading more movies" /> : null}
      {error && movies.length > 0 ? (
        <div style={{ marginTop: "1rem" }}>
          <ErrorState message={error} onRetry={onRetry} />
        </div>
      ) : null}
      {!hasMore && !loading && !loadingMore && movies.length > 0 ? (
        <p className="end-note">You’ve reached the end of this reel.</p>
      ) : null}
    </div>
  );
}
