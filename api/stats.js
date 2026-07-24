import { getStats } from "./_lib/db.js";

export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }
  try {
    const stats = await getStats();
    res.setHeader("Cache-Control", "s-maxage=30, stale-while-revalidate=300");
    res.status(200).json(stats);
  } catch (err) {
    console.error("stats failed:", err);
    // The comparison feature is optional — degrade to an empty dataset.
    res.status(200).json({ total: 0, counts: {} });
  }
}
