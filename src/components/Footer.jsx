import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__inner">
        <div>
          <span className="footer__brand">Cine-Stream</span> — Powered by TMDB API
        </div>
        <div style={{ display: 'flex', gap: '20px' }}>
          <Link to="/">Home</Link>
          <Link to="/favorites">My Favorites</Link>
        </div>
      </div>
    </footer>
  );
}
