import { findPayloadArray } from "./markdown.js";

// Browser calls go to the Supabase Edge Function. It keeps the n8n site key
// server-side and forwards only requests from the Infinite Learning origin.
export const N8N_WEBHOOK_URL = "https://jwpnnttqquvatjmjreql.supabase.co/functions/v1/mai-agent";
export const N8N_PROGRESS_URL = "";
export const N8N_HEALTH_URL = `${N8N_WEBHOOK_URL}?health=1`;
export const N8N_REQUEST_TIMEOUT_MS = 45_000;
const REPLY_FIELDS = ["reply", "output", "response", "answer", "text", "message", "content"];

function cleanAssistantReply(value) {
  const cleaned = String(value ?? "")
    .replace(/<\s*\/?\s*think\s*>/gi, "")
    .replace(/<\|(?:im_start|im_end|fim_prefix|fim_middle|fim_suffix|ghissue|ghreview|analysis|final)\|>/gi, "")
    .replace(/\r\n?/g, "\n")
    .replace(/[\t ]+\n/g, "\n")
    .trim();
  if (!cleaned) return "";

  const blocks = cleaned.split(/\n\s*\n+/);
  const uniqueBlocks = [];
  for (const block of blocks) {
    const normalized = block.trim();
    if (!normalized) continue;
    const previous = uniqueBlocks.at(-1);
    if (previous && previous.replace(/\s+/g, " ").trim() === normalized.replace(/\s+/g, " ").trim()) continue;
    uniqueBlocks.push(normalized);
  }
  return uniqueBlocks.join("\n\n");
}

export async function getAgentReply(response) {
  const raw = await response.text();
  if (!response.ok) throw new Error(`n8n returned HTTP ${response.status}: ${raw.slice(0, 300)}`);
  if (!raw.trim()) throw new Error("n8n returned an empty response.");

  let data;
  try {
    data = JSON.parse(raw);
  } catch {
    return { reply: cleanAssistantReply(raw), activities: [], sources: [] };
  }

  const activities = findPayloadArray(data, ["activities", "steps", "toolevents"]);
  const sources = findPayloadArray(data, ["sources", "references", "citations", "results", "searchresults", "search_results", "webresults", "web_results"]);

  for (let depth = 0; depth < 5; depth++) {
    if (typeof data === "string") {
      const value = cleanAssistantReply(data);
      if (value) return { reply: value, activities, sources };
      break;
    }
    if (Array.isArray(data)) {
      data = data[0];
      continue;
    }
    if (!data || typeof data !== "object") break;
    if (data.json && typeof data.json === "object") {
      data = data.json;
      continue;
    }
    if (data.body && typeof data.body === "object") {
      data = data.body;
      continue;
    }
    const reply = REPLY_FIELDS.map((field) => data[field]).find((value) => typeof value === "string" && value.trim());
    if (reply) {
      return { reply: cleanAssistantReply(reply), activities, sources };
    }
    break;
  }

  throw new Error("n8n response must include a text field such as output, response, or message.");
}

function extractStreamText(event, depth = 0) {
  if (depth > 5 || event == null) return "";
  if (typeof event === "string") return event;
  if (Array.isArray(event)) return event.map((part) => extractStreamText(part, depth + 1)).join("");
  if (typeof event !== "object") return "";
  const type = String(event.type || event.event || "").toLowerCase();
  if (["begin", "start", "end", "done", "metadata", "error"].includes(type)) return "";
  for (const key of ["delta", "token", "chunk", "content", "text", "output", "reply", "response"]) {
    if (typeof event[key] === "string") return event[key];
  }
  for (const key of ["data", "item", "message", "result"]) {
    if (event[key] && typeof event[key] === "object") {
      const text = extractStreamText(event[key], depth + 1);
      if (text) return text;
    }
  }
  return "";
}

export async function readN8nResponse(response, onChunk) {
  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`n8n returned HTTP ${response.status}: ${detail.slice(0, 300)}`);
  }
  const contentType = (response.headers.get("content-type") || "").toLowerCase();
  if (!response.body?.getReader || !(contentType.includes("text/event-stream") || contentType.includes("ndjson") || contentType.startsWith("text/plain"))) {
    return { ...(await getAgentReply(response)), streamed: false };
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  const isSse = contentType.includes("text/event-stream");
  const isNdjson = contentType.includes("ndjson");
  let pending = "";
  let sseData = [];
  let reply = "";
  let receivedChunks = false;
  const emit = (value) => {
    if (!value) return;
    reply += value;
    receivedChunks = true;
    onChunk(value);
  };
  const processRecord = (record) => {
    const data = isSse
      ? record.split(/\r?\n/).filter((line) => line.startsWith("data:")).map((line) => line.slice(5).replace(/^ /, "")).join("\n")
      : record.trim();
    if (!data || data === "[DONE]") return;
    try { emit(extractStreamText(JSON.parse(data))); }
    catch { emit(data); }
  };
  const processTextPlain = (text) => emit(text);
  while (true) {
    const { value, done } = await reader.read();
    pending += decoder.decode(value || new Uint8Array(), { stream: !done });
    if (!isSse && !isNdjson) {
      if (pending) processTextPlain(pending);
      pending = "";
    } else {
      const delimiter = isSse ? /\r?\n\r?\n/ : /\r?\n/;
      let match;
      while ((match = delimiter.exec(pending))) {
        const record = pending.slice(0, match.index);
        pending = pending.slice(match.index + match[0].length);
        processRecord(record);
      }
    }
    if (done) break;
  }
  if (pending.trim()) processRecord(pending);
  if (!receivedChunks) throw new Error("n8n returned an empty response.");
  return { reply: cleanAssistantReply(reply), activities: [], sources: [], streamed: true };
}

