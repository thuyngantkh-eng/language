export default async function handler(request, response) {
  if (request.method !== "POST") {
    response.setHeader("Allow", "POST");
    return response.status(405).json({ error: "Method not allowed" });
  }
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return response.status(503).json({ error: "AI service is not configured" });
  const { question, data } = request.body || {};
  if (typeof question !== "string" || !question.trim()) return response.status(400).json({ error: "Question is required" });
  if (!data || typeof data !== "object") return response.status(400).json({ error: "Learning data is required" });
  const safeData = JSON.stringify({
    languages: data.languages,
    vocabulary: data.vocabulary,
    learningEntries: data.learningEntries,
    preferences: data.preferences,
    goals: data.goals
  }).slice(0, 30000);
  try {
    const result = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-4o-mini",
        temperature: 0.3,
        messages: [
          { role: "system", content: "You are a concise language-learning coach. Use only the supplied tracking data. Never invent sessions, scores, completion, or statistics. If data is insufficient, say so and ask for the missing information." },
          { role: "user", content: `Question: ${question}\n\nUser data: ${safeData}` }
        ]
      })
    });
    if (!result.ok) throw new Error(`AI provider returned ${result.status}`);
    const payload = await result.json();
    const answer = payload.choices?.[0]?.message?.content?.trim();
    if (!answer) throw new Error("AI provider returned no answer");
    return response.status(200).json({ answer });
  } catch (error) {
    console.error("AI coach request failed:", error);
    return response.status(502).json({ error: "AI service unavailable" });
  }
}
