import Anthropic from "@anthropic-ai/sdk";
import { isValidAnswerSet } from "../shared/questions.js";
import { SYSTEM_PROMPT, buildUserMessage, OUTPUT_SCHEMA } from "./_lib/prompt.js";

const client = new Anthropic();

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }
  const answers = req.body?.answers;
  if (!isValidAnswerSet(answers)) {
    res.status(400).json({ error: "Invalid answer set" });
    return;
  }

  try {
    // Stream internally to avoid HTTP timeouts on long generations;
    // the client receives the finished, validated JSON.
    const stream = client.messages.stream({
      model: "claude-opus-4-8",
      max_tokens: 16000,
      thinking: { type: "adaptive" },
      system: SYSTEM_PROMPT,
      output_config: { format: { type: "json_schema", schema: OUTPUT_SCHEMA } },
      messages: [{ role: "user", content: buildUserMessage(answers) }],
    });
    const message = await stream.finalMessage();

    if (message.stop_reason === "refusal") {
      res.status(502).json({ error: "The model declined this request. Please try again." });
      return;
    }
    const text = message.content.find((block) => block.type === "text")?.text;
    if (!text) throw new Error(`No text block in response (stop_reason: ${message.stop_reason})`);

    res.status(200).json({ plan: JSON.parse(text) });
  } catch (err) {
    console.error("advice failed:", err);
    res.status(502).json({ error: "Couldn't generate your plan. Please try again." });
  }
}
