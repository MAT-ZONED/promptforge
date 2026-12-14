import { GOALS, LENGTHS, TARGET_AIS, TONES, labelFor } from "@/lib/options";
import type { ImproveRequest } from "@/lib/schemas";

/** Builds the user turn sent to the model from a validated request. Pure, so it's easy to test. */
export function buildUserMessage(req: ImproveRequest): string {
  const settings = [
    ["Target AI", labelFor(TARGET_AIS, req.targetAI)],
    ["Goal", labelFor(GOALS, req.goal)],
    ["Tone", labelFor(TONES, req.tone)],
    ["Answer length", labelFor(LENGTHS, req.length)],
  ]
    .map(([name, value]) => `${name}: ${value ?? "not specified"}`)
    .join("\n");

  const parts = [`<user_prompt>\n${req.prompt}\n</user_prompt>`, `<settings>\n${settings}\n</settings>`];

  if (req.previousImproved) {
    parts.push(`<previous_improved_prompt>\n${req.previousImproved}\n</previous_improved_prompt>`);
  }

  if (req.followUpAnswers?.length) {
    const qa = req.followUpAnswers.map((a) => `Q: ${a.question}\nA: ${a.answer}`).join("\n\n");
    parts.push(`<follow_up_answers>\n${qa}\n</follow_up_answers>`);
  }

  return parts.join("\n\n");
}
