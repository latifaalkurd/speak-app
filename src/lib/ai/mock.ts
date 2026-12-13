import { AIProvider, ChatMessage } from "./types";

// Canned answers so the app can be tried without any API key (AI_PROVIDER=mock).
const LINES = [
  "That sounds great! Can you tell me a little more?",
  "Nice! And what do you usually do after that?",
  "I see. How do you feel about it?",
  "Good idea! Is there anything else you want to add?",
  "Thank you, it was really nice talking with you. See you soon!",
];

export function mockProvider(): AIProvider {
  return {
    name: "mock",
    async chat(_system: string, history: ChatMessage[]) {
      const turns = history.filter((m) => m.role === "user").length;
      return LINES[Math.min(turns - 1, LINES.length - 1)] ?? LINES[0];
    },
    async json<T>(prompt: string) {
      if (prompt.includes('"praise"'))
        return {
          praise: "حكيت جمل كاملة وما وقفت، وهذا إشي كبير. استمر!",
          fixes: [{ said: "I go to school yesterday", better: "I went to school yesterday", why: "لما نحكي عن الماضي بنستعمل went." }],
          words: ["nice", "thank you"],
          tip: "جرّب المرة الجاية تسأل زقزوق سؤال كمان.",
        } as T;
      return { ar: "احكي إشي بسيط عن حالك، جملة وحدة بتكفي.", en: "I like reading and playing football." } as T;
    },
    async text() {
      return "(ترجمة تجريبية) هاي جملة زقزوق بالعربي.";
    },
  };
}
