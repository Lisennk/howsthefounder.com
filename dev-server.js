// Local stand-in for Vercel's serverless runtime. Not used in production.
// Loads .env, parses JSON bodies, and routes /api/* to the handlers in ./api.

import http from "node:http";
import fs from "node:fs";

// Minimal .env loader (avoids a dotenv dependency).
try {
  for (const line of fs.readFileSync(".env", "utf8").split("\n")) {
    const match = line.match(/^([A-Z_][A-Z0-9_]*)=(.*)$/);
    if (match && !process.env[match[1]]) process.env[match[1]] = match[2].trim();
  }
} catch {
  // no .env — rely on the environment
}

const routes = {
  "/api/stats": () => import("./api/stats.js"),
  "/api/submit": () => import("./api/submit.js"),
  "/api/advice": () => import("./api/advice.js"),
};

function enhance(res) {
  res.status = (code) => ((res.statusCode = code), res);
  res.json = (data) => {
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify(data));
  };
  return res;
}

const server = http.createServer(async (req, res) => {
  const path = new URL(req.url, "http://localhost").pathname;
  const route = routes[path];
  if (!route) {
    enhance(res).status(404).json({ error: "Not found" });
    return;
  }

  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const raw = Buffer.concat(chunks).toString("utf8");
  try {
    req.body = raw ? JSON.parse(raw) : undefined;
  } catch {
    req.body = undefined;
  }

  try {
    const { default: handler } = await route();
    await handler(req, enhance(res));
  } catch (err) {
    console.error(err);
    enhance(res).status(500).json({ error: "Internal error" });
  }
});

server.listen(3001, () => console.log("API dev server on http://localhost:3001"));
