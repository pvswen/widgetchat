export const DEFAULT_GEMINI_MODEL = "gemini-2.5-flash";

export function getGeminiModel() {
  return process.env.GEMINI_MODEL ?? DEFAULT_GEMINI_MODEL;
}
