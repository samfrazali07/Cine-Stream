import { searchMovies } from './tmdbApi';

/**
 * Sends a mood prompt to the backend /api/mood-match serverless endpoint,
 * receives a single movie title from Gemini, and looks it up on TMDB.
 */
export async function matchMovieByMood(mood, signal) {
  const trimmed = typeof mood === 'string' ? mood.trim() : '';
  if (!trimmed) {
    throw new Error('Please enter how you are feeling first.');
  }

  const response = await fetch('/api/mood-match', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ mood: trimmed }),
    signal,
  });

  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    const configErr = new Error(
      'AI Mood Matcher backend (/api/mood-match) is not active in static Vite dev mode. Deploy to Vercel with GEMINI_API_KEY or run `vercel dev` to enable it.'
    );
    configErr.isNotConfigured = true;
    throw configErr;
  }

  const payload = await response.json();

  if (!response.ok) {
    const err = new Error(payload?.error || 'Could not match a movie to your mood.');
    if (response.status === 503 || payload?.configured === false) {
      err.isNotConfigured = true;
    }
    throw err;
  }

  const suggestedTitle = typeof payload?.title === 'string' ? payload.title.trim() : '';
  if (!suggestedTitle) {
    throw new Error('AI did not return a valid movie title. Please try rephrasing your mood.');
  }

  const searchResult = await searchMovies(suggestedTitle, 1, signal);
  const matchedMovie = searchResult.results?.[0] || null;

  if (!matchedMovie) {
    throw new Error(`AI suggested "${suggestedTitle}", but no matching movie was found on TMDB.`);
  }

  return {
    suggestedTitle,
    movie: matchedMovie,
  };
}
