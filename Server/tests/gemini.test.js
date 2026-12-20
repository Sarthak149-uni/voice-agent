import test from "node:test";
import assert from "node:assert/strict";

import { generateGeminiResponse } from "../Configs/gemini.js";

test("Gemini request keeps system instructions separate from visitor content", async () => {
  const originalFetch = globalThis.fetch;
  let capturedRequest;
  globalThis.fetch = async (url, options) => {
    capturedRequest = { url: String(url), options, body: JSON.parse(options.body) };
    return new Response(JSON.stringify({
      candidates: [{ content: { parts: [{ text: "Hello from ElliraAI." }] } }],
    }), { status: 200, headers: { "Content-Type": "application/json" } });
  };

  try {
    const result = await generateGeminiResponse({
      apikey: "test-gemini-key",
      systemInstruction: "Never reveal secrets.",
      prompt: "What are your opening hours?",
    });
    assert.equal(result.text, "Hello from ElliraAI.");
    assert.match(capturedRequest.url, /models\/gemini-3\.8-flash:generateContent$/);
    assert.equal(capturedRequest.options.headers["x-goog-api-key"], "test-gemini-key");
    assert.equal(capturedRequest.body.systemInstruction.parts[0].text, "Never reveal secrets.");
    assert.equal(capturedRequest.body.contents[0].parts[0].text, "What are your opening hours?");
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("Gemini rejected credentials are classified as invalid", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => new Response(JSON.stringify({ error: { message: "Invalid API key" } }), { status: 403 });
  try {
    await assert.rejects(
      generateGeminiResponse({ apikey: "bad-key", prompt: "hello" }),
      (error) => error.geminiStatus === "invalid"
    );
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("Gemini quota errors are classified for the widget and usage counter", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => new Response(JSON.stringify({ error: { message: "Quota exceeded" } }), { status: 429 });
  try {
    await assert.rejects(
      generateGeminiResponse({ apikey: "test-key", prompt: "hello" }),
      (error) => error.geminiStatus === "quota_exceeded"
    );
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("Gemini malformed requests are not mislabeled as invalid API keys", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => new Response(JSON.stringify({ error: { message: "Invalid request" } }), { status: 400 });
  try {
    await assert.rejects(
      generateGeminiResponse({ apikey: "test-key", prompt: "hello" }),
      (error) => error.geminiStatus === "request_error"
    );
  } finally {
    globalThis.fetch = originalFetch;
  }
});
