/**
 * Server-only mood matcher.
 * GEMINI_API_KEY is read from the host environment and is never returned to the browser.
 * Deploy on Vercel (or run `vercel dev`) so /api/mood is available.
 */

function cleanTitle(raw) {
  const firstLine = String(raw || "")
    .split("\n")
    .map((line) => line.trim())
    .find(Boolean);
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
  if (words.length === 0 || words.length > 10) return false;
  if (/https?:|```|sorry|as an ai|i cannot/i.test(title)) return false;
  return true;
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed." });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(503).json({
      configured: false,
      error:
        "Gemini is not configured. Set GEMINI_API_KEY on the server. Do not put it in frontend code.",
    });
  }

  let mood = "";
  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body;
    mood = String(body?.mood || "").trim();
  } catch {
    return res.status(400).json({ error: "Send a JSON body with a mood field." });
  }

  if (mood.length < 3 || mood.length > 400) {
    return res.status(400).json({ error: "Describe your mood in 3 to 400 characters." });
  }

  const models = [
    process.env.GEMINI_MODEL,
    "gemini-3.5-flash-lite",
    "gemini-3.8-flash",
    "gemini-flash-latest",
  ].filter((model, index, list) => model && list.indexOf(model) === index);
  const prompt = [
    "You are a film programmer for a private cinema.",
    "Suggest exactly one real, released movie title that fits the mood.",
    "Reply with only the title. No quotes, year, punctuation, or explanation.",
    `Mood: ${mood}`,
  ].join("\n");

  let lastMessage = "Gemini could not suggest a title.";
  try {
    for (const model of models) {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": apiKey,
          },
          body: JSON.stringify({
            contents: [{ role: "user", parts: [{ text: prompt }] }],
            generationConfig: {
              temperature: 0.4,
              maxOutputTokens: 60,
            },
          }),
        }
      );

      const payload = await response.json().catch(() => null);
      if (response.status === 404 || response.status === 503) {
        lastMessage = payload?.error?.message || `${model} is unavailable.`;
        continue;
      }
      if (!response.ok) {
        return res.status(502).json({ error: payload?.error?.message || lastMessage });
      }

      const raw = payload?.candidates?.[0]?.content?.parts?.map((part) => part.text || "").join("\n");
      const title = cleanTitle(raw);
      if (!isValidTitle(title)) {
        return res.status(502).json({
          error: "The AI returned an invalid movie title. Try rephrasing your mood.",
        });
      }
      return res.status(200).json({ title, model });
    }

    return res.status(502).json({ error: lastMessage });
  } catch {
    return res.status(502).json({ error: "The AI mood service could not be reached." });
  }
}
