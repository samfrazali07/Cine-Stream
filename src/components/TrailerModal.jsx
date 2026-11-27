import { useEffect } from "react";
import Loading from "./Loading.jsx";
import { safeYoutubeKey } from "../utils/helpers.js";

export default function TrailerModal({ title, status, youtubeKey, onClose }) {
  const safeKey = safeYoutubeKey(youtubeKey);

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [onClose]);

  return (
    <div className="modal" role="dialog" aria-modal="true" aria-label={`${title} trailer`}>
      <div className="modal-card">
        <button type="button" className="modal-close" onClick={onClose}>
          Close
        </button>
        {status === "loading" ? <Loading label="Cueing trailer" /> : null}
        {status === "missing" ? (
          <div className="modal-message">
            <h3>No trailer on file</h3>
            <p className="muted">TMDB doesn’t have a YouTube trailer for {title} yet.</p>
          </div>
        ) : null}
        {status === "error" ? (
          <div className="modal-message">
            <h3>Trailer unavailable</h3>
            <p className="muted">The video service didn’t respond. Try again in a moment.</p>
          </div>
        ) : null}
        {status === "ready" && safeKey ? (
          <div className="modal-frame">
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${safeKey}?autoplay=1&rel=0`}
              title={`${title} trailer`}
              allow="autoplay; encrypted-media; picture-in-picture"
              allowFullScreen
            />
          </div>
        ) : null}
      </div>
    </div>
  );
}
