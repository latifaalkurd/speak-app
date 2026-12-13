import { AIError, AIProvider, ChatMessage, parseJson } from "./types";

// Ready for later: set AI_PROVIDER=openai and OPENAI_API_KEY to use OpenAI instead of Gemini.
export function openaiProvider(): AIProvider {
  const key = process.env.OPENAI_API_KEY;
  const model = process.env.OPENAI_MODEL || "gpt-5-mini";
  if (!key) throw new AIError("OPENAI_API_KEY is missing", 503);

  async function call(messages: { role: string; content: string }[], json = false): Promise<string> {
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${key}` },
      body: JSON.stringify({ model, messages, ...(json ? { response_format: { type: "json_object" } } : {}) }),
    });
    if (res.status === 429) throw new AIError("rate_limited", 429);
    if (!res.ok) throw new AIError(`OpenAI error ${res.status}: ${await res.text()}`, 502);
    const data = await res.json();
    const text: string | undefined = data?.choices?.[0]?.message?.content;
    if (!text) throw new AIError("Empty answer from OpenAI", 502);
    return text.trim();
  }

  return {
    name: "openai",
    chat: (system: string, history: ChatMessage[]) => call([{ role: "system", content: system }, ...history]),
    json: async <T,>(prompt: string) => parseJson<T>(await call([{ role: "user", content: prompt }], true)),
    text: (prompt: string) => call([{ role: "user", content: prompt }]),
  };
}
