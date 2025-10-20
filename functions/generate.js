// functions/generate.js
// CommonJS export (works on Netlify by default)
exports.handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: "Method not allowed" };
  }

  // --- Parse input ---
  let text = "";
  try {
    const body = JSON.parse(event.body || "{}");
    text = (body.text || "").toString();
  } catch {
    return { statusCode: 400, body: "Invalid JSON" };
  }

  const lines = text
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);

  if (!lines.length) {
    return json({ bullets: ["Please paste a few raw points first."] });
  }

  // --- Env var ---
  const API_KEY = process.env.OPENAI_API_KEY;
  if (!API_KEY) {
    // Helpful message straight to UI
    return { statusCode: 500, body: "Missing OPENAI_API_KEY. Set it with: netlify env:set OPENAI_API_KEY \"sk-...\"" };
  }

  // --- Prompts ---
  const systemPrompt = `
You are an expert resume writer.
Rewrite each input line into ONE professional, quantified bullet in XYZ format:
"Accomplished [X] by doing [Y], resulting in [Z]".
Guidelines:
- Use strong, varied action verbs.
- Add measurable impact or scope when possible (approximate with "~" if unknown).
- Keep concise and professional (20–25 words).
- Output only bullets, each starting with "• ".
  `.trim();

  const userPrompt = `Convert the following raw points:\n${lines.map((l, i) => `${i + 1}. ${l}`).join("\n")}`;

  try {
    const r = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        temperature: 0.4,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
      }),
    });

    // ❗ handle non-OK responses explicitly
    if (!r.ok) {
      const errText = await r.text();
      console.error("OpenAI error:", r.status, errText);
      return { statusCode: r.status, body: `OpenAI error: ${errText}` };
    }

    const data = await r.json();
    const raw = (data?.choices?.[0]?.message?.content || "").trim();

    // Normalize to bullet lines
    const bullets = raw
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean)
      // strip leading numbers/dashes if present
      .map((s) => s.replace(/^\d+\.\s*/, "").replace(/^[-*]\s*/, ""))
      // ensure every line starts with •
      .map((s) => (s.startsWith("•") ? s : `• ${s}`));

    if (bullets.length === 0) {
      return json({
        bullets: ["• (No content returned — try rephrasing your points or add a bit more context.)"],
      });
    }

    return json({ bullets });
  } catch (e) {
    console.error("Function exception:", e);
    return { statusCode: 500, body: e.message || "Server error" };
  }
};

// helper
function json(obj) {
  return { statusCode: 200, headers: { "Content-Type": "application/json" }, body: JSON.stringify(obj) };
}
