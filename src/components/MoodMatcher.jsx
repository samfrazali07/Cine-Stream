import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import Poster from "./Poster.jsx";
import Loading from "./Loading.jsx";
import { isGeminiConfigured, suggestMovieFromMood } from "../services/geminiApi.js";
import { discoverMovies, searchMovies } from "../services/tmdbApi.js";
import {
  PHOTOS,
  MOOD_PRESETS,
  bestTitleMatch,
  formatRating,
  interpretMood,
  movieTitle,
  sanitizeMovies,
  yearFromDate,
} from "../utils/helpers.js";

export default function MoodMatcher() {
  const [mood, setMood] = useState(MOOD_PRESETS[0].text);
  const [status, setStatus] = useState("idle");
  const [message, setMessage] = useState("");
  const [configNote, setConfigNote] = useState("");
  const [source, setSource] = useState("");
  const [match, setMatch] = useState(null);
  const [alternates, setAlternates] = useState([]);
  const [suggestedTitle, setSuggestedTitle] = useState("");
  const requestRef = useRef(0);
  const abortRef = useRef(null);

  useEffect(() => () => abortRef.current?.abort(), []);

  const geminiReady = isGeminiConfigured();
  const canSubmit = mood.trim().length >= 3 && status !== "loading";
  const labels = useMemo(() => (match ? interpretMood(mood).labels : []), [match, mood]);

  async function runLocalMatch(text, signal) {
    const interpretation = interpretMood(text);
    let data = await discoverMovies({ genres: interpretation.query, page: 1 }, signal);
    let results = sanitizeMovies(data.results);
    if (!results.length && interpretation.genres.length > 1) {
      data = await discoverMovies({ genres: interpretation.genres.join("|"), page: 1 }, signal);
      results = sanitizeMovies(data.results);
    }
    if (!results.length && interpretation.genres.length) {
      const primary = interpretation.genres[interpretation.genres.length - 1];
      data = await discoverMovies({ genres: String(primary), page: 1 }, signal);
      results = sanitizeMovies(data.results);
    }
    if (!results.length) {
      data = await searchMovies(text, 1, signal);
      results = sanitizeMovies(data.results);
    }
    return { interpretation, results };
  }

  async function onSubmit(event) {
    event.preventDefault();
    const text = mood.trim();
    if (text.length < 3) {
      setStatus("error");
      setMessage("Tell the booth how you feel — at least a few words.");
      return;
    }

    const requestId = ++requestRef.current;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setStatus("loading");
    setMessage("");
    setConfigNote("");
    setMatch(null);
    setAlternates([]);
    setSuggestedTitle("");
    setSource("");

    try {
      let title = "";
      let usedGemini = false;
      try {
        title = await suggestMovieFromMood(text, controller.signal);
        usedGemini = true;
      } catch (error) {
        if (error?.name === "AbortError") return;
        if (error?.code === "NOT_CONFIGURED") {
          setConfigNote(
            "Gemini is not configured for this deployment. The AI key stays on the server — add GEMINI_API_KEY and deploy api/mood.js. A local TMDB mood match is shown so the feature still works."
          );
        } else if (error?.code === "INVALID_TITLE" || error?.code === "AI_ERROR") {
          setConfigNote(error.message);
        } else {
          setConfigNote(error.message || "The AI matcher could not answer. Falling back to TMDB.");
        }
      }

      if (requestId !== requestRef.current) return;

      if (usedGemini && title) {
        const search = await searchMovies(title, 1, controller.signal);
        if (requestId !== requestRef.current) return;
        const found = bestTitleMatch(search.results, title);
        if (!found) {
          setStatus("error");
          setMessage(`Gemini suggested “${title}”, but TMDB didn’t return a match. Try another mood.`);
          setSuggestedTitle(title);
          return;
        }
        setMatch(found);
        setSuggestedTitle(title);
        setSource("gemini");
        setAlternates([]);
        setStatus("ready");
        return;
      }

      const local = await runLocalMatch(text, controller.signal);
      if (requestId !== requestRef.current) return;
      if (!local.results.length) {
        setStatus("error");
        setMessage("No TMDB title fit that mood. Try naming a genre, like action, comedy, or horror.");
        return;
      }
      setMatch(local.results[0]);
      setAlternates(local.results.slice(1, 5));
      setSource("local");
      setMessage(
        local.interpretation.fallback
          ? "No specific genre was detected, so this is a popular drama."
          : `Matched toward ${local.interpretation.labels.join(" + ")}.`
      );
      setStatus("ready");
    } catch (error) {
      if (error?.name === "AbortError" || requestId !== requestRef.current) return;
      setStatus("error");
      setMessage(error.message || "The mood matcher failed.");
    }
  }

  return (
    <section className="mood" aria-labelledby="mood-heading">
      <div className="wrap">
        <div className="mood-panel">
          <div className="mood-visual" style={{ "--mood-image": `url("${PHOTOS.moodLights}")` }} />
          <div className="mood-body">
            <p className="kicker">AI mood matcher</p>
            <h2 id="mood-heading">Tell the booth how you feel.</h2>
            <p className="fine">
              {geminiReady
                ? "Google Gemini names one real film for your mood. TMDB then finds the poster, rating, and details."
                : "Add a Gemini key to let Google pick the title. Until then, Cine-Stream matches your words on TMDB."}
            </p>
            <p className="fine">{geminiReady ? "Gemini connected" : "Gemini key missing"}</p>
            <form className="mood-form" onSubmit={onSubmit}>
              <label className="sr-only" htmlFor="mood-input" style={{ position: "absolute", width: 1, height: 1, overflow: "hidden" }}>
                Describe your mood
              </label>
              <textarea
                id="mood-input"
                value={mood}
                maxLength={400}
                onChange={(event) => setMood(event.target.value)}
                placeholder="I am feeling sad but want an action movie."
              />
              <div className="chip-row">
                {MOOD_PRESETS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    className={`chip ${mood === preset.text ? "is-on" : ""}`}
                    onClick={() => setMood(preset.text)}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
              <div className="mood-actions">
                <button type="submit" className="btn btn-primary" disabled={!canSubmit}>
                  {status === "loading" ? "Matching…" : "Find my movie"}
                </button>
                <span className="fine">{mood.trim().length}/400</span>
              </div>
            </form>

            {status === "loading" ? <Loading label={geminiReady ? "Asking Gemini" : "Matching on TMDB"} /> : null}
            {configNote ? (
              <div className="notice" role="status">
                <strong>Gemini configuration</strong>
                <p>{configNote}</p>
              </div>
            ) : null}
            {status === "error" ? (
              <div className="notice" role="alert">
                <strong>No clean match</strong>
                <p>
                  {message}
                  {suggestedTitle ? ` Suggested title: ${suggestedTitle}.` : ""}
                </p>
              </div>
            ) : null}
            {status === "ready" && match ? (
              <article className="match-card">
                <Poster path={match.poster_path} title={movieTitle(match)} />
                <div>
                  <span className="badge-soft">{source === "gemini" ? "Gemini pick" : "Local TMDB match"}</span>
                  <h3 style={{ margin: "0.45rem 0 0.2rem", fontSize: "1.25rem" }}>{movieTitle(match)}</h3>
                  <p className="fine">
                    {yearFromDate(match.release_date)} · ★ {formatRating(match.vote_average)}
                    {source === "gemini" && suggestedTitle ? ` · AI title “${suggestedTitle}”` : ""}
                    {source === "local" && labels.length ? ` · ${message}` : ""}
                  </p>
                  <p className="fine">{match.overview || "No overview published."}</p>
                  <div className="btn-row" style={{ marginTop: "0.8rem" }}>
                    <Link className="btn btn-primary" to={`/movie/${match.id}`}>
                      More info
                    </Link>
                  </div>
                </div>
              </article>
            ) : null}
            {alternates.length > 0 ? (
              <div style={{ marginTop: "0.9rem" }}>
                <p className="fine">Also fits this mood</p>
                <div className="chip-row" style={{ marginTop: "0.45rem" }}>
                  {alternates.map((movie) => (
                    <Link key={movie.id} className="chip" to={`/movie/${movie.id}`}>
                      {movieTitle(movie)}
                    </Link>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
