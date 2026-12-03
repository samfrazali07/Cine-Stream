import { Route, Routes, useLocation } from 'react-router-dom';
import AppRouter from './components/AppRouter';
import BackToTop from './components/BackToTop';
import ErrorBoundary from './components/ErrorBoundary';
import Footer from './components/Footer';
import Navbar from './components/Navbar';
import ScrollManager from './components/ScrollManager';
import { FavoritesProvider } from './context/FavoritesContext';
import Favorites from './pages/Favorites';
import Home from './pages/Home';
import MovieDetailsPage from './pages/MovieDetailsPage';
import Movies from './pages/Movies';
import NotFound from './pages/NotFound';

/** Shared page frame: navbar, the current route, footer. */
function Layout() {
  const { pathname } = useLocation();

  const skipToContent = (event) => {
    // Handled in JS so it also works with hash-based routing.
    event.preventDefault();
    document.getElementById('main-content')?.focus();
  };

  return (
    <div className="app">
      <a className="skip-link" href="#main-content" onClick={skipToContent}>
        Skip to content
      </a>

      <ScrollManager />
      <Navbar />

      <main id="main-content" className="app__main" tabIndex={-1}>
        {/* The key restarts the fade-in animation whenever the page changes. */}
        <div key={pathname} className="page-transition">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/movies" element={<Movies />} />
            <Route path="/favorites" element={<Favorites />} />
            <Route path="/movie/:id" element={<MovieDetailsPage />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </div>
      </main>

      <Footer />
      <BackToTop />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppRouter>
        <FavoritesProvider>
          <Layout />
        </FavoritesProvider>
      </AppRouter>
    </ErrorBoundary>
  );
}
