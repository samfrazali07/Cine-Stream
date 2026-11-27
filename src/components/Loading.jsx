export default function Loading({ label = "Loading movies" }) {
  return (
    <div className="loader" role="status" aria-live="polite">
      <span className="loader-ring" />
      <span>{label}</span>
    </div>
  );
}

export function SkeletonGrid({ count = 10 }) {
  return (
    <div className="movie-grid" aria-hidden="true">
      {Array.from({ length: count }, (_, index) => (
        <div className="skeleton-card" key={index} />
      ))}
    </div>
  );
}

export function ErrorState({ title = "The reel snapped", message, onRetry }) {
  return (
    <div className="state-card" role="alert">
      <p className="kicker">Signal lost</p>
      <h3>{title}</h3>
      <p>{message || "The catalog could not be reached. Check the connection and try again."}</p>
      {onRetry ? (
        <div style={{ marginTop: "0.9rem" }}>
          <button type="button" className="btn btn-primary" onClick={onRetry}>
            Try again
          </button>
        </div>
      ) : null}
    </div>
  );
}

export function EmptyState({ kicker = "Nothing queued", title, text, action }) {
  return (
    <div className="state-card">
      <p className="kicker">{kicker}</p>
      <h3>{title}</h3>
      {text ? <p>{text}</p> : null}
      {action ? <div style={{ marginTop: "0.9rem" }}>{action}</div> : null}
    </div>
  );
}
