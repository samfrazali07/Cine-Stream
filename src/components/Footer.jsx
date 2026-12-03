import { Link } from 'react-router-dom';
import Brand from './Brand';

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="container footer__inner">
        <div className="footer__brand">
          <Brand />
          <p>
            A Netflix-inspired movie explorer. Search, discover and save the films you love.
          </p>
        </div>

        <nav className="footer__column" aria-label="Footer">
          <h2 className="footer__heading">Explore</h2>
          <ul role="list">
            <li>
              <Link to="/">Home</Link>
            </li>
            <li>
              <Link to="/movies">Movies</Link>
            </li>
            <li>
              <Link to="/favorites">My Favorites</Link>
            </li>
          </ul>
        </nav>

        <div className="footer__column">
          <h2 className="footer__heading">Data</h2>
          <p>
            Movie data and posters are provided by the{' '}
            <a href="https://www.omdbapi.com/" target="_blank" rel="noopener noreferrer">
              OMDb API
            </a>
            .
          </p>
          <p>Trailers open a YouTube search — OMDb does not include trailer links.</p>
        </div>
      </div>

      <div className="container footer__bottom">
        <p>© {year} Cine-Stream · Built with React + Vite as a learning project.</p>
        <p>Not affiliated with Netflix, IMDb or OMDb.</p>
      </div>
    </footer>
  );
}
