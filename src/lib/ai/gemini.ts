import { AIError, AIProvider, ChatMessage, parseJson } from "./types";

const BASE = "https://generativelanguage.googleapis.com/v1beta/models";

type Part = { text: string };
type Content = { role: "user" | "model"; parts: Part[] };

export function geminiProvider(): AIProvider {
  const key = process.env.GEMINI_API_KEY;
  const model = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
  if (!key) throw new AIError("GEMINI_API_KEY is missing", 503);

  async function call(body: object): Promise<string> {
    const res = await fetch(`${BASE}/${model}:generateContent`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-goog-api-key": key! },
      body: JSON.stringify(body),
    });
    if (res.status === 429) throw new AIError("rate_limited", 429);
    if (!res.ok) throw new AIError(`Gemini error ${res.status}: ${await res.text()}`, 502);
    const data = await res.json();
    const text: string | undefined = data?.candidates?.[0]?.content?.parts
      ?.map((p: Part) => p.text ?? "")
      .join("");
    if (!text) throw new AIError("Empty answer from Gemini", 502);
    return text.trim();
  }

  return {
    name: "gemini",
    async chat(system: string, history: ChatMessage[]) {
      const contents: Content[] = history.map((m) => ({
        role: m.role === "assistant" ? "model" : "user",
        parts: [{ text: m.content }],
      }));
      // Gemini wants the conversation to start with the user.
      if (contents[0]?.role !== "user") contents.unshift({ role: "user", parts: [{ text: "(Start the role-play.)" }] });
      return call({
        systemInstruction: { parts: [{ text: system }] },
        contents,
        generationConfig: { temperature: 0.8, maxOutputTokens: 200 },
      });
    },
    async json<T>(prompt: string) {
      const raw = await call({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.4, responseMimeType: "application/json" },
      });
      return parseJson<T>(raw);
    },
    async text(prompt: string) {
      return call({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.2, maxOutputTokens: 200 },
      });
    },
  };
}
