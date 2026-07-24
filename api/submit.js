import { saveResponse } from "./_lib/db.js";
import { isValidAnswerSet } from "../shared/questions.js";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }
  const { id, answers } = req.body ?? {};
  if (typeof id !== "string" || !/^[a-zA-Z0-9-]{8,64}$/.test(id) || !isValidAnswerSet(answers)) {
    res.status(400).json({ error: "Invalid submission" });
    return;
  }
  try {
    await saveResponse(id, answers);
    res.status(200).json({ ok: true });
  } catch (err) {
    console.error("submit failed:", err);
    // Storage is best-effort; never block the user's flow on it.
    res.status(200).json({ ok: false });
  }
}
