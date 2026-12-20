const MODEL = process.env.GEMINI_MODEL || "gemini-3.8-flash";

export const generateGeminiResponse = async ({ prompt, systemInstruction, apikey }) => {
  if (!apikey) throw new Error("Gemini API key missing");
  if (typeof prompt !== "string" || !prompt.trim()) {
    throw new Error("Gemini prompt is required");
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 25000);

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(MODEL)}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apikey,
        },
        body: JSON.stringify({
          ...(systemInstruction ? {
            systemInstruction: { parts: [{ text: systemInstruction }] },
          } : {}),
          contents: [{ role: "user", parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.4, maxOutputTokens: 180 },
        }),
        signal: controller.signal,
      }
    );

    if (!response.ok) {
      const details = await response.text();
      const error = new Error(`Gemini request failed with status ${response.status}: ${details.slice(0, 500)}`);
      if ([401, 403].includes(response.status)) {
        error.geminiStatus = "invalid";
      } else if (response.status === 429) {
        error.geminiStatus = "quota_exceeded";
      } else if (response.status === 400) {
        error.geminiStatus = "request_error";
      }
      throw error;
    }

    const data = await response.json();
    const text = data.candidates?.[0]?.content?.parts
      ?.map((part) => typeof part.text === "string" ? part.text : "")
      .join("")
      .trim();

    if (!text) throw new Error("Gemini returned an empty response");
    return { text, geminiStatus: "active" };
  } finally {
    clearTimeout(timeout);
  }
};
