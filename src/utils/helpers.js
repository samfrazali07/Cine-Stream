export const TMDB_IMAGE_BASE = 'https://image.tmdb.org/t/p/w500';
export const TMDB_BACKDROP_BASE = 'https://image.tmdb.org/t/p/original';

/**
 * Returns the full TMDB poster URL or local SVG placeholder.
 */
export function getPosterUrl(posterPath) {
  if (!posterPath) return '/placeholder.svg';
  return `${TMDB_IMAGE_BASE}${posterPath}`;
}

/**
 * Returns the full TMDB backdrop URL or null if missing.
 */
export function getBackdropUrl(backdropPath) {
  if (!backdropPath) return null;
  return `${TMDB_BACKDROP_BASE}${backdropPath}`;
}

/**
 * Extracts the 4-digit release year from a YYYY-MM-DD date string.
 */
export function getReleaseYear(releaseDate) {
  if (!releaseDate || typeof releaseDate !== 'string') return 'N/A';
  const year = releaseDate.split('-')[0];
  return /^\d{4}$/.test(year) ? year : 'N/A';
}

/**
 * Formats a YYYY-MM-DD date string into a readable date.
 */
export function formatDate(releaseDate) {
  if (!releaseDate) return 'Release TBA';
  const parsed = new Date(releaseDate);
  if (Number.isNaN(parsed.getTime())) return releaseDate;
  return parsed.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

/**
 * Formats TMDB vote_average to 1 decimal place.
 */
export function formatRating(voteAverage) {
  if (typeof voteAverage !== 'number' || Number.isNaN(voteAverage) || voteAverage <= 0) {
    return 'NR';
  }
  return voteAverage.toFixed(1);
}

/**
 * Formats runtime in minutes into "Xh Ym".
 */
export function formatRuntime(minutes) {
  if (typeof minutes !== 'number' || minutes <= 0) return 'N/A';
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hrs === 0) return `${mins}m`;
  if (mins === 0) return `${hrs}h`;
  return `${hrs}h ${mins}m`;
}

/**
 * Deduplicates an array of movie objects by their numeric ID while preserving order.
 */
export function dedupeMovies(movies) {
  if (!Array.isArray(movies)) return [];
  const seen = new Set();
  return movies.filter((movie) => {
    if (!movie || typeof movie.id !== 'number' || seen.has(movie.id)) {
      return false;
    }
    seen.add(movie.id);
    return true;
  });
}

/**
 * Selects the best YouTube trailer from TMDB videos results.
 */
export function pickBestTrailer(videos) {
  if (!Array.isArray(videos) || videos.length === 0) return null;
  const youtubeVideos = videos.filter(
    (v) => v && v.site === 'YouTube' && typeof v.key === 'string' && v.key.length > 0
  );
  if (youtubeVideos.length === 0) return null;

  return (
    youtubeVideos.find((v) => v.type === 'Trailer' && v.official) ||
    youtubeVideos.find((v) => v.type === 'Trailer') ||
    youtubeVideos.find((v) => v.type === 'Teaser') ||
    youtubeVideos[0]
  );
}
