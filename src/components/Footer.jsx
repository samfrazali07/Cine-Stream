import { Link } from "react-router-dom";
import Logo from "./Logo.jsx";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="wrap footer-grid">
        <div>
          <Logo />
          <p className="legal" style={{ marginTop: "0.8rem" }}>
            Programmed for late nights. Cine-Stream is a discovery desk — trailers play from YouTube, posters come from TMDB, and favorites stay on this device.
          </p>
          <p className="legal">
            This product uses the TMDB API but is not endorsed or certified by TMDB.{" "}
            <a href="https://www.themoviedb.org/" target="_blank" rel="noreferrer">
              themoviedb.org
            </a>
          </p>
        </div>
        <div>
          <div className="footer-links">
            <Link to="/">Home</Link>
            <Link to="/movies">Movies</Link>
            <Link to="/favorites">My Favorites</Link>
            <a href="https://www.themoviedb.org/documentation/api" target="_blank" rel="noreferrer">
              TMDB API
            </a>
            <a href="https://www.pexels.com" target="_blank" rel="noreferrer">
              House photography via Pexels
            </a>
          </div>
          <p className="legal" style={{ marginTop: "0.8rem" }}>
            Theater stills by Tima Miroshnichenko, Donald Tong, and Uday Veeru. Mood lights by HamZa NOUASRIA.
          </p>
        </div>
      </div>
    </footer>
  );
}
