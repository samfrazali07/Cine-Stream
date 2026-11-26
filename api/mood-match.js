/**
 * Vercel Serverless Function: /api/mood-match
 * Proxies mood-based movie recommendation requests to Google Gemini API
 * so that GEMINI_API_KEY is never exposed in frontend code.
 */
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST']);
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || !apiKey.trim() || apiKey === 'your_gemini_api_key_here') {
    return res.status(503).json({
      configured: false,
      error:
        'AI Mood Matcher is not configured. Set GEMINI_API_KEY in your server environment variables (e.g., Vercel Environment Variables or .env with vercel dev).',
    });
  }

  const mood = typeof req.body?.mood === 'string' ? req.body.mood.trim() : '';
  if (!mood) {
    return res.status(400).json({ error: 'Please describe your mood or what you feel like watching.' });
  }

  if (mood.length > 300) {
    return res.status(400).json({ error: 'Mood description is too long (max 300 characters).' });
  }

  const prompt = [
    'You are a movie recommendation assistant.',
    'Based on the user mood below, suggest EXACTLY ONE real, well-known feature film title.',
    'Rules:',
    '- Respond with ONLY the movie title.',
    '- Do NOT include the release year, quotes, markdown, punctuation, or explanation.',
    `User mood: "${mood}"`,
  ].join('\n');

  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(
      apiKey.trim()
    )}`;

    const geminiRes = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 30,
        },
      }),
    });

    if (!geminiRes.ok) {
      const errText = await geminiRes.text();
      return res.status(502).json({
        error: 'Gemini API request failed.',
        details: errText.slice(0, 200),
      });
    }

    const data = await geminiRes.json();
    const rawTitle = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    const cleanedTitle = rawTitle
      .replace(/[\r\n]+/g, ' ')
      .replace(/^["'`*]+|["'`*.]+$/g, '')
      .trim();

    if (!cleanedTitle) {
      return res.status(502).json({
        error: 'Gemini returned an empty or invalid movie title. Please try again.',
      });
    }

    return res.status(200).json({ title: cleanedTitle });
  } catch (error) {
    return res.status(500).json({
      error: error?.message || 'Unexpected error while contacting Gemini API.',
    });
  }
}
