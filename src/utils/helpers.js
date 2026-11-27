export const IMAGE_BASE = "https://image.tmdb.org/t/p";

export const PHOTOS = {
  emptySeats:
    "https://images.pexels.com/photos/7991398/pexels-photo-7991398.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=900&w=1400",
  vintageHouse:
    "https://images.pexels.com/photos/109669/pexels-photo-109669.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=800&w=1600",
  moodLights:
    "https://images.pexels.com/photos/9016330/pexels-photo-9016330.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=900&w=1400",
  projector:
    "https://images.pexels.com/photos/39587241/pexels-photo-39587241.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=1000&w=1600",
  aisle:
    "https://images.pexels.com/photos/7991486/pexels-photo-7991486.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=900&w=1400",
};

export const PLACEHOLDER_POSTER = `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="500" height="750" viewBox="0 0 500 750"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#171c2c"/><stop offset="100%" stop-color="#090c14"/></linearGradient></defs><rect width="500" height="750" fill="url(#g)"/><rect x="36" y="36" width="428" height="678" rx="28" fill="none" stroke="#E50914" stroke-opacity="0.45" stroke-width="3"/><text x="250" y="390" text-anchor="middle" fill="#f4efe8" font-family="Georgia,serif" font-size="28">Poster unavailable</text></svg>`
)}`;

export const CATEGORIES = [
  { id: "popular", label: "Popular" },
  { id: "top_rated", label: "Top Rated" },
  { id: "now_playing", label: "In Theaters" },
  { id: "upcoming", label: "Upcoming" },
];

export const BROWSE_GENRES = [
  { id: 28, name: "Action" },
  { id: 35, name: "Comedy" },
  { id: 18, name: "Drama" },
  { id: 27, name: "Horror" },
  { id: 10749, name: "Romance" },
  { id: 878, name: "Sci-Fi" },
  { id: 53, name: "Thriller" },
  { id: 16, name: "Animation" },
  { id: 9648, name: "Mystery" },
  { id: 14, name: "Fantasy" },
];

export const MOOD_PRESETS = [
  { label: "Sad, but action", text: "I am feeling sad but want an action movie." },
  { label: "Cozy comedy", text: "Cozy night in. Something funny and warm." },
  { label: "Mind-bending", text: "I want a mind-bending science fiction puzzle." },
  { label: "Gently scary", text: "I want to be scared, but not traumatized." },
  { label: "Hopeful", text: "Feeling low and need something hopeful and human." },
];

const LANGUAGE_NAMES = {
  en: "English",
  es: "Spanish",
  fr: "French",
  de: "German",
  it: "Italian",
  ja: "Japanese",
  ko: "Korean",
  zh: "Chinese",
  hi: "Hindi",
  pt: "Portuguese",
  ru: "Russian",
  ar: "Arabic",
  te: "Telugu",
  ta: "Tamil",
  tr: "Turkish",
  sv: "Swedish",
  pl: "Polish",
  nl: "Dutch",
};

const MOOD_RULES = [
  { test: /sad|cry|heartbreak|lonely|melanchol|grief|blue|depress|tear/i, genres: [18], label: "drama" },
  { test: /action|adrenaline|fight|explosive|chase|intense|punch/i, genres: [28], label: "action" },
  { test: /funny|laugh|comedy|hilarious|joke|silly/i, genres: [35], label: "comedy" },
  { test: /scare|horror|spook|terrif|creep|ghost|haunted/i, genres: [27], label: "horror" },
  { test: /romanc|love|date night|crush/i, genres: [10749], label: "romance" },
  { test: /sci-?fi|space|future|alien|cyber/i, genres: [878], label: "science fiction" },
  { test: /fantasy|magic|myth|dragon|wizard/i, genres: [14], label: "fantasy" },
  { test: /thriller|suspense|twist|tense/i, genres: [53], label: "thriller" },
  { test: /mystery|puzzle|whodunit|detective|mind-bend|mind bend/i, genres: [9648], label: "mystery" },
  { test: /family|kids|child|wholesome/i, genres: [10751], label: "family" },
  { test: /animat|cartoon|pixar/i, genres: [16], label: "animation" },
  { test: /war|soldier|battle/i, genres: [10752], label: "war" },
  { test: /crime|heist|gangster|noir|mob/i, genres: [80], label: "crime" },
  { test: /cozy|comfort|warm|chill|relax/i, genres: [35], label: "comfort" },
  { test: /hope|uplift|inspir|motiv/i, genres: [18], label: "uplifting drama" },
  { test: /adventure|quest|journey|epic/i, genres: [12], label: "adventure" },
];

export function posterUrl(path, size = "w500") {
  if (!path) return PLACEHOLDER_POSTER;
  return `${IMAGE_BASE}/${size}${path}`;
}

export function backdropUrl(path, size = "w1280") {
  if (!path) return "";
  return `${IMAGE_BASE}/${size}${path}`;
}

export function profileUrl(path) {
  if (!path) return "";
  return `${IMAGE_BASE}/w185${path}`;
}

export function movieTitle(movie) {
  return movie?.title || movie?.name || "Untitled";
}

export function yearFromDate(date) {
  if (!date || String(date).length < 4) return "TBA";
  return String(date).slice(0, 4);
}

export function formatDate(date) {
  if (!date) return "Unknown";
  const parsed = new Date(`${date}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return "Unknown";
  return parsed.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export function formatRuntime(minutes) {
  const value = Number(minutes);
  if (!value) return "Unknown";
  const hours = Math.floor(value / 60);
  const mins = value % 60;
  if (!hours) return `${mins}m`;
  if (!mins) return `${hours}h`;
  return `${hours}h ${mins}m`;
}

export function formatRating(value) {
  const number = Number(value);
  if (!number) return "NR";
  return number.toFixed(1);
}

export function formatCount(value) {
  const number = Number(value);
  if (!number) return "0";
  return number.toLocaleString("en-US");
}

export function formatMoney(value) {
  const number = Number(value);
  if (!number) return null;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(number);
}

export function truncate(text, max = 180) {
  const value = String(text || "").trim();
  if (value.length <= max) return value;
  return `${value.slice(0, max).trim()}…`;
}

export function languageName(movie) {
  const spoken = movie?.spoken_languages?.map((item) => item.english_name).filter(Boolean);
  if (spoken?.length) return spoken.join(", ");
  const code = movie?.original_language;
  return LANGUAGE_NAMES[code] || (code ? String(code).toUpperCase() : "Unknown");
}

export function sanitizeMovies(list) {
  if (!Array.isArray(list)) return [];
  return list.filter((movie) => movie && typeof movie.id === "number" && movie.adult !== true);
}

export function uniqueById(list) {
  const seen = new Set();
  const unique = [];
  for (const item of list) {
    if (!item || item.id == null || seen.has(item.id)) continue;
    seen.add(item.id);
    unique.push(item);
  }
  return unique;
}

export function toFavorite(movie) {
  return {
    id: movie.id,
    title: movieTitle(movie),
    poster_path: movie.poster_path || null,
    backdrop_path: movie.backdrop_path || null,
    release_date: movie.release_date || movie.first_air_date || "",
    vote_average: Number(movie.vote_average) || 0,
    overview: movie.overview || "",
  };
}

export function safeYoutubeKey(key) {
  return typeof key === "string" && /^[\w-]{6,20}$/.test(key) ? key : null;
}

export function pickTrailer(videos) {
  if (!Array.isArray(videos)) return null;
  const youtube = videos.filter((video) => video?.site === "YouTube" && safeYoutubeKey(video.key));
  return (
    youtube.find((video) => video.type === "Trailer" && video.official) ||
    youtube.find((video) => video.type === "Trailer") ||
    youtube.find((video) => video.type === "Teaser") ||
    youtube[0] ||
    null
  );
}

export function safeHttpUrl(url) {
  try {
    const parsed = new URL(url);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") return parsed.toString();
  } catch {
    return null;
  }
  return null;
}

export function bestTitleMatch(results, title) {
  const list = sanitizeMovies(results);
  if (!list.length) return null;
  const norm = (value) => String(value || "").toLowerCase().replace(/[^a-z0-9]+/g, "");
  const target = norm(title);
  return (
    list.find((movie) => norm(movie.title) === target) ||
    list.find((movie) => {
      const current = norm(movie.title);
      return current.includes(target) || target.includes(current);
    }) ||
    list[0]
  );
}

export function interpretMood(text) {
  const mood = String(text || "").trim();
  const matches = MOOD_RULES.filter((rule) => rule.test.test(mood));
  const genres = [];
  const labels = [];
  matches.forEach((rule) => {
    labels.push(rule.label);
    rule.genres.forEach((id) => {
      if (!genres.includes(id)) genres.push(id);
    });
  });
  if (!genres.length) {
    return { genres: [18], labels: ["drama"], fallback: true, query: genresToQuery([18]) };
  }
  return { genres, labels, fallback: false, query: genresToQuery(genres) };
}

export function genresToQuery(ids) {
  if (!ids?.length) return "18";
  if (ids.length <= 2) return ids.join(",");
  return ids.slice(0, 3).join("|");
}

export function ratingTone(value) {
  const number = Number(value) || 0;
  if (!number) return "neutral";
  if (number >= 7) return "good";
  if (number >= 5) return "mid";
  return "low";
}
