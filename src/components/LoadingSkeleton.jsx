/**
 * Loading skeletons. Each one mirrors the layout of the real content, so the
 * page does not jump when the data arrives.
 */

export function MovieCardSkeleton() {
  return (
    <div className="movie-card movie-card--skeleton">
      <div className="skeleton skeleton--poster" />
      <div className="movie-card__body">
        <div className="skeleton skeleton--line" />
        <div className="skeleton skeleton--line skeleton--short" />
      </div>
    </div>
  );
}

export function MovieGridSkeleton({ count = 12 }) {
  return (
    <div role="status" aria-label="Loading movies">
      <ul className="movie-grid" role="list" aria-hidden="true">
        {Array.from({ length: count }, (_, index) => (
          <li key={index} className="movie-grid__item">
            <MovieCardSkeleton />
          </li>
        ))}
      </ul>
    </div>
  );
}

export function MovieRowSkeleton({ count = 8 }) {
  return (
    <div className="row__viewport" role="status" aria-label="Loading movies">
      <ul className="row__track row__track--static" role="list" aria-hidden="true">
        {Array.from({ length: count }, (_, index) => (
          <li key={index} className="row__item">
            <MovieCardSkeleton />
          </li>
        ))}
      </ul>
    </div>
  );
}

export function HeroSkeleton() {
  return (
    <section className="hero hero--skeleton" role="status" aria-label="Loading featured movie">
      <div className="hero__shade" aria-hidden="true" />
      <div className="container hero__inner" aria-hidden="true">
        <div className="hero__content">
          <div className="skeleton skeleton--chip" />
          <div className="skeleton skeleton--heading" />
          <div className="skeleton skeleton--line" style={{ width: '55%' }} />
          <div className="skeleton skeleton--text" />
          <div className="skeleton skeleton--text" />
          <div className="skeleton skeleton--text skeleton--short" />
          <div className="hero__actions">
            <div className="skeleton skeleton--button" />
            <div className="skeleton skeleton--button" />
          </div>
        </div>
        <div className="hero__poster">
          <div className="skeleton skeleton--poster" />
        </div>
      </div>
    </section>
  );
}

export function MovieDetailsSkeleton() {
  return (
    <div className="details__layout" role="status" aria-label="Loading movie details">
      <div className="details__poster" aria-hidden="true">
        <div className="skeleton skeleton--poster" />
      </div>
      <div className="details__info" aria-hidden="true">
        <div className="skeleton skeleton--chip" />
        <div className="skeleton skeleton--heading" />
        <div className="skeleton skeleton--line" style={{ width: '60%' }} />
        <div className="details__actions">
          <div className="skeleton skeleton--button" />
          <div className="skeleton skeleton--button" />
        </div>
        <div className="skeleton skeleton--text" />
        <div className="skeleton skeleton--text" />
        <div className="skeleton skeleton--text" />
        <div className="skeleton skeleton--text skeleton--short" />
        <div className="facts">
          {Array.from({ length: 6 }, (_, index) => (
            <div key={index} className="skeleton skeleton--fact" />
          ))}
        </div>
      </div>
    </div>
  );
}

/** Convenience wrapper: <LoadingSkeleton variant="grid" count={12} /> */
export default function LoadingSkeleton({ variant = 'grid', count }) {
  if (variant === 'row') return <MovieRowSkeleton count={count} />;
  if (variant === 'hero') return <HeroSkeleton />;
  if (variant === 'details') return <MovieDetailsSkeleton />;
  return <MovieGridSkeleton count={count} />;
}
