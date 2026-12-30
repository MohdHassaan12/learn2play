const fs = require("fs");
const path = require("path");

// Talks to the Python AI service (Learn2Play-ai).
const AI_URL = (process.env.AI_SERVICE_URL || "http://localhost:8001").replace(/\/$/, "");
const headers = () => (process.env.AI_INTERNAL_KEY ? { "X-Internal-Key": process.env.AI_INTERNAL_KEY } : {});

class AiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

async function call(pathname, init = {}, timeoutMs = 120000) {
  let res;
  try {
    res = await fetch(AI_URL + pathname, { ...init, headers: { ...headers(), ...(init.headers || {}) }, signal: AbortSignal.timeout(timeoutMs) });
  } catch (e) {
    throw new AiError("The AI service is not reachable. Start it with: cd Learn2Play-ai && uvicorn app.main:app --port 8001", 503);
  }
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new AiError(body.detail || `AI service error (${res.status})`, res.status);
  return body;
}

async function analyzeVideo(filePath, { sport, drill, kickingFoot }) {
  const form = new FormData();
  const buf = await fs.promises.readFile(filePath);
  form.append("video", new Blob([buf]), path.basename(filePath));
  form.append("sport", sport || "football");
  form.append("drill", drill || "shot");
  if (kickingFoot) form.append("kickingFoot", kickingFoot);
  return call("/analyze", { method: "POST", body: form }, 300000);
}

const coachChat = (studentId, message, history) =>
  call("/coach/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ studentId, message, history }) });

const recommendations = (studentId) => call(`/recommend/${studentId}`, {}, 30000);

const health = () => call("/health", {}, 5000);

module.exports = { analyzeVideo, coachChat, recommendations, health, AiError };
