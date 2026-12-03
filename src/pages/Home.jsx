import { TriangleAlert } from 'lucide-react';
import ApiKeyNotice from '../components/ApiKeyNotice';
import Hero from '../components/Hero';
import MovieRow from '../components/MovieRow';
import PopularSearches from '../components/PopularSearches';
import StatusMessage from '../components/StatusMessage';
import useAsyncData from '../hooks/useAsyncData';
import useDocumentTitle from '../hooks/useDocumentTitle';
import {
  OMDB_ERROR,
  describeError,
  getMovieByTitle,
  isApiKeyConfigured,
  isServiceBlocked,
} from '../services/omdb';
import { HERO_TITLES, HOME_SECTIONS } from '../utils/constants';

// Picked once per page load, so the hero stays the same while you browse around.
const featuredTitle = HERO_TITLES[Math.floor(Math.random() * HERO_TITLES.length)];

const [firstSection, ...otherSections] = HOME_SECTIONS;

export default function Home() {
  useDocumentTitle('');

  // Hero: a real movie looked up by title (GET ?t=<title>).
  const hero = useAsyncData(isApiKeyConfigured ? `hero:${featuredTitle}` : null, (signal) =>
    getMovieByTitle(featuredTitle, { signal }),
  );

  // Invalid key or daily limit reached → one clear message instead of four failing rows.
  const isBlocked = isServiceBlocked(hero.error);
  const canLoadMovies = isApiKeyConfigured && !isBlocked;

  let serviceMessage = null;
  if (!isApiKeyConfigured) {
    serviceMessage = <ApiKeyNotice />;
  } else if (hero.error?.code === OMDB_ERROR.INVALID_API_KEY) {
    serviceMessage = <ApiKeyNotice reason="invalid" />;
  } else if (isBlocked) {
    const { title, message } = describeError(hero.error);
    serviceMessage = (
      <StatusMessage compact tone="error" icon={TriangleAlert} title={title} message={message} />
    );
  }

  return (
    <>
      <Hero movie={hero.data} isLoading={isApiKeyConfigured && hero.isLoading} />

      <div className="container home__content">
        {serviceMessage}

        {/* The first row loads right away; the others wait until they are scrolled near. */}
        {canLoadMovies && <MovieRow section={firstSection} eager />}

        <PopularSearches />

        {canLoadMovies &&
          otherSections.map((section) => <MovieRow key={section.id} section={section} />)}
      </div>
    </>
  );
}
