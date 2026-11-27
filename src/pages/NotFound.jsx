import { useEffect } from "react";
import { Link } from "react-router-dom";
import { PHOTOS } from "../utils/helpers.js";

export default function NotFound() {
  useEffect(() => {
    document.title = "Not found · Cine-Stream";
  }, []);

  return (
    <section className="page-hero" style={{ minHeight: "100vh" }}>
      <img src={PHOTOS.projector} alt="Empty cinema screen with a projector beam" />
      <div className="hero-scrim" />
      <div className="wrap">
        <p className="kicker" style={{ color: "#ffb4b7" }}>404</p>
        <h1 className="page-title">This screening was cancelled.</h1>
        <p className="fine" style={{ color: "rgba(255,255,255,0.82)" }}>
          That aisle doesn’t exist. The lobby is still open.
        </p>
        <div className="btn-row" style={{ marginTop: "1rem" }}>
          <Link to="/" className="btn btn-primary">
            Back home
          </Link>
          <Link to="/movies" className="btn btn-glass">
            Browse movies
          </Link>
        </div>
      </div>
    </section>
  );
}
