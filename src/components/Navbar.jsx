import { useEffect, useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import Logo from "./Logo.jsx";
import SearchBar from "./SearchBar.jsx";
import Poster from "./Poster.jsx";
import { IconClose, IconHeart, IconMenu, IconMoon, IconSearch, IconSun } from "./Icons.jsx";
import { useTheme } from "../context/ThemeContext.jsx";
import { useFavorites } from "../context/FavoritesContext.jsx";
import { searchMovies } from "../services/tmdbApi.js";
import { movieTitle, sanitizeMovies, yearFromDate } from "../utils/helpers.js";

const LINKS = [
  { to: "/", label: "Home", end: true },
  { to: "/movies", label: "Movies" },
  { to: "/favorites", label: "My Favorites" },
];

const RECENT_KEY = "cine-stream-recent";

function readRecent() {
  try {
    const parsed = JSON.parse(localStorage.getItem(RECENT_KEY) || "[]");
    return Array.isArray(parsed) ? parsed.filter((item) => typeof item === "string").slice(0, 6) : [];
  } catch {
    return [];
  }
}

function saveRecent(query) {
  const value = query.trim();
  if (value.length < 2) return;
  const next = [value, ...readRecent().filter((item) => item.toLowerCase() !== value.toLowerCase())].slice(0, 6);
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify(next));
  } catch {
    /* ignore */
  }
}

export default function Navbar() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const { favorites } = useFavorites();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [recent, setRecent] = useState(readRecent);

  const immersive = pathname === "/" || pathname.startsWith("/movie/");
  const solid = scrolled || !immersive || menuOpen || searchOpen;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = menuOpen || searchOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen, searchOpen]);

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === "Escape") {
        setSearchOpen(false);
        setMenuOpen(false);
      }
      if (event.key === "/" && !event.metaKey && !event.ctrlKey && !event.altKey) {
        const tag = document.activeElement?.tagName;
        if (tag === "INPUT" || tag === "TEXTAREA") return;
        event.preventDefault();
        setMenuOpen(false);
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (!searchOpen) return undefined;
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResults([]);
      setSearching(false);
      setSearchError("");
      return undefined;
    }

    const controller = new AbortController();
    setSearching(true);
    setSearchError("");
    searchMovies(trimmed, 1, controller.signal)
      .then((data) => {
        setResults(sanitizeMovies(data.results).slice(0, 8));
        setSearching(false);
      })
      .catch((error) => {
        if (error?.name === "AbortError") return;
        setSearchError(error.message || "Search failed.");
        setResults([]);
        setSearching(false);
      });

    return () => controller.abort();
  }, [query, searchOpen]);

  function openSearch() {
    setQuery("");
    setResults([]);
    setSearchError("");
    setSearching(false);
    setRecent(readRecent());
    setMenuOpen(false);
    setSearchOpen(true);
  }

  function goToMovie(id) {
    saveRecent(query);
    setSearchOpen(false);
    navigate(`/movie/${id}`);
  }

  function browseAll() {
    const trimmed = query.trim();
    if (trimmed.length < 2) return;
    saveRecent(trimmed);
    setSearchOpen(false);
    navigate(`/movies?q=${encodeURIComponent(trimmed)}`);
  }

  const count = favorites.length;

  return (
    <>
      <a className="skip-link" href="#content">
        Skip to content
      </a>
      <header className={`nav ${solid ? "is-solid" : "is-clear"}`}>
        <div className="nav-inner">
          <Logo />
          <nav className="nav-links" aria-label="Primary">
            {LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={({ isActive }) => `nav-link ${isActive ? "is-active" : ""}`}
              >
                {link.label}
                {link.to === "/favorites" && count > 0 ? ` (${count})` : ""}
              </NavLink>
            ))}
          </nav>
          <div className="nav-actions">
            <button type="button" className="icon-btn" aria-label="Search movies" onClick={openSearch}>
              <IconSearch className="icon" />
            </button>
            <button
              type="button"
              className="icon-btn theme-toggle"
              aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
              onClick={toggleTheme}
            >
              {theme === "dark" ? <IconSun className="icon" /> : <IconMoon className="icon" />}
            </button>
            <NavLink to="/favorites" className="icon-btn" aria-label={`My Favorites, ${count} saved`}>
              <IconHeart className="icon" filled={count > 0} />
              {count > 0 ? <span className="badge">{count > 99 ? "99+" : count}</span> : null}
            </NavLink>
            <button
              type="button"
              className="icon-btn nav-burger"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              onClick={() => {
                setSearchOpen(false);
                setMenuOpen((open) => !open);
              }}
            >
              {menuOpen ? <IconClose className="icon" /> : <IconMenu className="icon" />}
            </button>
          </div>
        </div>
      </header>

      {menuOpen ? (
        <div className="mobile-menu" id="mobile-menu">
          <nav aria-label="Mobile">
            {LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={({ isActive }) => (isActive ? "is-active" : "")}
                onClick={() => setMenuOpen(false)}
              >
                {link.label}
              </NavLink>
            ))}
          </nav>
          <div className="mobile-tools">
            <button type="button" className="btn btn-line" onClick={openSearch}>
              <IconSearch className="icon" /> Search
            </button>
            <button type="button" className="btn btn-line" onClick={toggleTheme}>
              {theme === "dark" ? "Light mode" : "Dark mode"}
            </button>
          </div>
        </div>
      ) : null}

      {searchOpen ? (
        <div className="search-overlay" role="dialog" aria-modal="true" aria-label="Search movies">
          <div className="search-panel">
            <div className="search-panel-head">
              <SearchBar
                autoFocus
                isLoading={searching}
                onDebouncedChange={setQuery}
                placeholder="Search by title — pauses 500ms"
              />
              <button type="button" className="icon-btn" aria-label="Close search" onClick={() => setSearchOpen(false)}>
                <IconClose className="icon" />
              </button>
            </div>
            <div className="search-results" aria-live="polite">
              {query.trim().length === 1 ? <p className="fine" style={{ padding: "0.6rem 0.8rem" }}>Type at least 2 characters.</p> : null}
              {query.trim().length < 2 && recent.length > 0 ? (
                <div style={{ padding: "0.4rem 0.7rem 0.8rem" }}>
                  <p className="fine">Recent searches</p>
                  <div className="chip-row" style={{ marginTop: "0.55rem" }}>
                    {recent.map((item) => (
                      <button
                        key={item}
                        type="button"
                        className="chip"
                        onClick={() => {
                          setSearchOpen(false);
                          navigate(`/movies?q=${encodeURIComponent(item)}`);
                        }}
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}
              {searchError ? <p className="fine" style={{ padding: "0.7rem" }}>{searchError}</p> : null}
              {!searching && query.trim().length >= 2 && !searchError && results.length === 0 ? (
                <p className="fine" style={{ padding: "0.8rem" }}>
                  No movies found for “{query.trim()}”.
                </p>
              ) : null}
              {results.map((movie) => (
                <button key={movie.id} type="button" className="search-hit" onClick={() => goToMovie(movie.id)}>
                  <Poster path={movie.poster_path} title={movieTitle(movie)} />
                  <span>
                    <strong>{movieTitle(movie)}</strong>
                    <span>{yearFromDate(movie.release_date)}</span>
                  </span>
                  <span>★ {Number(movie.vote_average || 0).toFixed(1)}</span>
                </button>
              ))}
              {query.trim().length >= 2 ? (
                <div style={{ padding: "0.6rem" }}>
                  <button type="button" className="btn btn-line" onClick={browseAll}>
                    Browse all results
                  </button>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
