/**
 * Mood matcher talks to Google Gemini.
 * This static build calls Gemini directly with VITE_GEMINI_API_KEY so the feature
 * works without a serverless host. /api/mood remains the server path when deployed.
 */

const FALLBACK_MODELS = ["gemini-3.5-flash-lite", "gemini-3.8-flash", "gemini-flash-latest"];

export function isGeminiConfigured() {
  return Boolean(String(import.meta.env.VITE_GEMINI_API_KEY || "").trim());
}

export function cleanMovieTitle(raw) {
  const firstLine = String(raw || "")
    .split("\n")
    .map((line) => line.trim())
    .find((line) => line && !line.startsWith("```"));
  if (!firstLine) return "";

  return firstLine
    .replace(/^["'`*]+|["'`*]+$/g, "")
    .replace(/^(movie\s*title\s*:\s*|title\s*:\s*|recommendation\s*:\s*)/i, "")
    .replace(/\s*\(\d{4}\)\s*$/, "")
    .replace(/[.!?]+$/, "")
    .trim();
}

function isValidTitle(title) {
  if (!title || title.length < 2 || title.length > 80) return false;
  const words = title.split(/\s+/).filter(Boolean);
  if (!words.length || words.length > 10) return false;
  if (/https?:|```|sorry|as an ai|i cannot/i.test(title)) return false;
  return true;
}

function moodPrompt(mood) {
  return [
    "You are a film programmer for a private cinema.",
    "Suggest exactly one real, released movie title that fits the mood.",
    "Reply with only the title. No quotes, year, punctuation, or explanation.",
    `Mood: ${mood}`,
  ].join("\n");
}

function modelList() {
  const preferred = String(import.meta.env.VITE_GEMINI_MODEL || "").trim();
  return [...new Set([preferred, ...FALLBACK_MODELS].filter(Boolean))];
}

function extractText(payload) {
  const parts = payload?.candidates?.[0]?.content?.parts;
  if (!Array.isArray(parts)) return "";
  return parts.map((part) => part?.text || "").join("\n");
}

async function suggestDirect(mood, signal) {
  const apiKey = String(import.meta.env.VITE_GEMINI_API_KEY || "").trim();
  if (!apiKey) {
    const missing = new Error("Gemini API key is missing. Add VITE_GEMINI_API_KEY to .env.");
    missing.code = "NOT_CONFIGURED";
    throw missing;
  }

  let lastMessage = "Gemini could not suggest a title.";
  for (const model of modelList()) {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
      {
        method: "POST",
        signal,
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: moodPrompt(mood) }] }],
          generationConfig: { temperature: 0.4, maxOutputTokens: 60 },
        }),
      }
    );

    const payload = await response.json().catch(() => null);
    if (response.status === 404 || response.status === 503) {
      lastMessage = payload?.error?.message || `${model} is unavailable right now.`;
      continue;
    }
    if (!response.ok) {
      const failed = new Error(payload?.error?.message || "Gemini rejected the mood request.");
      failed.code = response.status === 401 || response.status === 403 ? "NOT_CONFIGURED" : "AI_ERROR";
      throw failed;
    }

    const title = cleanMovieTitle(extractText(payload));
    if (!isValidTitle(title)) {
      const invalid = new Error("Gemini returned an invalid movie title. Try rephrasing your mood.");
      invalid.code = "INVALID_TITLE";
      throw invalid;
    }
    return title;
  }

  const busy = new Error(lastMessage);
  busy.code = "AI_ERROR";
  throw busy;
}

async function suggestViaServer(mood, signal) {
  let response;
  try {
    response = await fetch("/api/mood", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mood }),
      signal,
    });
  } catch (error) {
    if (error?.name === "AbortError") throw error;
    const unreachable = new Error("The AI mood service is unreachable.");
    unreachable.code = "NOT_CONFIGURED";
    throw unreachable;
  }

  const contentType = response.headers.get("content-type") || "";
  const payload = contentType.includes("application/json") ? await response.json().catch(() => null) : null;

  if (response.status === 404 || response.status === 503 || payload?.configured === false || !payload) {
    const missing = new Error(payload?.error || "Gemini is not configured.");
    missing.code = "NOT_CONFIGURED";
    throw missing;
  }
  if (!response.ok) {
    const failed = new Error(payload?.error || "The AI mood service failed.");
    failed.code = "AI_ERROR";
    throw failed;
  }

  const title = cleanMovieTitle(payload.title);
  if (!isValidTitle(title)) {
    const invalid = new Error("The AI returned an invalid movie title. Try rephrasing your mood.");
    invalid.code = "INVALID_TITLE";
    throw invalid;
  }
  return title;
}

export async function suggestMovieFromMood(mood, signal) {
  if (isGeminiConfigured()) return suggestDirect(mood, signal);
  return suggestViaServer(mood, signal);
}
