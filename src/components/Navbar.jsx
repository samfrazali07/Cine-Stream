import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Film, Heart, Menu, Moon, Search, Sun, X } from 'lucide-react';
import { useFavorites } from '../hooks/useFavorites';

export default function Navbar({ theme, onToggleTheme, onSearchTrigger }) {
  const { favoriteCount } = useFavorites();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const handleMoviesClick = (e) => {
    e.preventDefault();
    setMobileOpen(false);
    if (location.pathname !== '/') {
      navigate('/', { state: { scrollTo: 'popular-movies' } });
      return;
    }
    const el = document.getElementById('popular-movies');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSearchClick = () => {
    setMobileOpen(false);
    if (location.pathname !== '/') {
      navigate('/', { state: { focusSearch: true } });
      return;
    }
    if (onSearchTrigger) {
      onSearchTrigger();
    } else {
      const input = document.getElementById('movie-search-input');
      if (input) {
        input.scrollIntoView({ behavior: 'smooth', block: 'center' });
        input.focus();
      }
    }
  };

  return (
    <>
      <header className={`navbar ${scrolled ? 'navbar--scrolled' : ''}`}>
        <div className="container navbar__inner">
          <Link to="/" className="navbar__brand" aria-label="Cine-Stream Home">
            <span className="navbar__logo-mark" aria-hidden="true">
              <Film size={20} />
            </span>
            <span>
              Cine<span className="navbar__brand-accent">-Stream</span>
            </span>
          </Link>

          <nav className="navbar__links" aria-label="Primary navigation">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                `navbar__link ${isActive ? 'navbar__link--active' : ''}`
              }
            >
              Home
            </NavLink>
            <a
              href="/#popular-movies"
              onClick={handleMoviesClick}
              className="navbar__link"
            >
              Movies
            </a>
            <NavLink
              to="/favorites"
              className={({ isActive }) =>
                `navbar__link ${isActive ? 'navbar__link--active' : ''}`
              }
            >
              <Heart size={16} />
              <span>My Favorites</span>
              {favoriteCount > 0 && (
                <span className="navbar__badge" aria-label={`${favoriteCount} favorites`}>
                  {favoriteCount}
                </span>
              )}
            </NavLink>
          </nav>

          <div className="navbar__actions">
            <button
              type="button"
              className="icon-btn"
              onClick={handleSearchClick}
              aria-label="Search movies"
              title="Search movies"
            >
              <Search size={18} />
            </button>

            <button
              type="button"
              className="icon-btn"
              onClick={onToggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
              title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            >
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            <button
              type="button"
              className="icon-btn navbar__mobile-toggle"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </header>

      {mobileOpen && (
        <nav className="navbar__mobile-menu" aria-label="Mobile navigation">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `navbar__link ${isActive ? 'navbar__link--active' : ''}`
            }
          >
            Home
          </NavLink>
          <a
            href="/#popular-movies"
            onClick={handleMoviesClick}
            className="navbar__link"
          >
            Movies
          </a>
          <NavLink
            to="/favorites"
            className={({ isActive }) =>
              `navbar__link ${isActive ? 'navbar__link--active' : ''}`
            }
          >
            <Heart size={16} />
            <span>My Favorites</span>
            {favoriteCount > 0 && (
              <span className="navbar__badge">{favoriteCount}</span>
            )}
          </NavLink>
        </nav>
      )}
    </>
  );
}
