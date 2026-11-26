import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import { matchMovieByMood } from '../services/geminiApi';
import MovieCard from './MovieCard';

const MOOD_PRESETS = [
  'I am feeling sad but want an action movie.',
  'Cozy rainy night mystery',
  'Mind-bending sci-fi thriller',
  'Feel-good comedy adventure',
];

export default function MoodMatcher() {
  const [mood, setMood] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [configNotice, setConfigNotice] = useState('');
  const [result, setResult] = useState(null);
  const abortRef = useRef(null);

  useEffect(() => {
    return () => {
      if (abortRef.current) {
        abortRef.current.abort();
      }
    };
  }, []);

  const runMoodMatch = async (promptText) => {
    const query = promptText.trim();
    if (!query) {
      setError('Please describe your mood first.');
      return;
    }

    if (abortRef.current) {
      abortRef.current.abort();
    }
    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    setError('');
    setConfigNotice('');
    setResult(null);

    try {
      const matched = await matchMovieByMood(query, controller.signal);
      setResult(matched);
    } catch (err) {
      if (err?.name === 'AbortError') return;
      if (err?.isNotConfigured) {
        setConfigNotice(err.message);
      } else {
        setError(err?.message || 'Unable to match a movie right now.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    runMoodMatch(mood);
  };

  return (
    <section className="mood-matcher" aria-label="AI Mood Matcher">
      <div className="mood-matcher__header">
        <div className="mood-matcher__title-wrap">
          <span className="mood-matcher__badge">
            <Sparkles size={13} />
            AI Mood Matcher
          </span>
          <h2 className="mood-matcher__title">
            Not sure what to watch? Match a movie to your mood
          </h2>
        </div>
      </div>

      <p className="mood-matcher__subtitle">
        Describe how you feel or what vibe you want, and Gemini AI will pick one
        tailored movie and fetch it from TMDB.
      </p>

      <form className="mood-matcher__form" onSubmit={handleSubmit}>
        <input
          type="text"
          className="mood-matcher__input"
          value={mood}
          onChange={(e) => setMood(e.target.value)}
          placeholder='e.g. "I am feeling sad but want an action movie."'
          aria-label="Describe your mood"
          maxLength={300}
        />
        <button type="submit" className="btn btn--primary" disabled={loading}>
          <Sparkles size={17} />
          {loading ? 'Matching...' : 'Match Movie'}
        </button>
      </form>

      <div className="mood-matcher__chips">
        {MOOD_PRESETS.map((preset) => (
          <button
            key={preset}
            type="button"
            className="mood-chip"
            onClick={() => {
              setMood(preset);
              runMoodMatch(preset);
            }}
          >
            {preset}
          </button>
        ))}
      </div>

      {configNotice && (
        <div className="mood-matcher__notice" role="status">
          <strong>Configuration Info:</strong> {configNotice}
        </div>
      )}

      {error && (
        <p
          style={{ marginTop: '14px', color: '#FCA5A5', fontSize: '0.92rem' }}
          role="alert"
        >
          {error}
        </p>
      )}

      {result?.movie && (
        <div className="mood-matcher__result">
          <div className="mood-matcher__result-card">
            <MovieCard movie={result.movie} />
          </div>
          <div className="mood-matcher__result-info">
            <span className="mood-matcher__badge" style={{ marginBottom: '10px' }}>
              AI Recommended Pick
            </span>
            <h3
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '1.45rem',
                fontWeight: 700,
                marginBottom: '8px',
              }}
            >
              {result.movie.title}
            </h3>
            <p
              style={{
                color: 'var(--text-secondary)',
                marginBottom: '16px',
                fontSize: '0.95rem',
              }}
            >
              {result.movie.overview || 'Click below to view full movie details.'}
            </p>
            <Link to={`/movie/${result.movie.id}`} className="btn btn--primary">
              View Movie Details
            </Link>
          </div>
        </div>
      )}
    </section>
  );
}
