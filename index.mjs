#!/usr/bin/env node
/**
 * Zero-dependency MCP stdio-to-Streamable-HTTP bridge for FAIR Appraisers.
 * Reads newline-delimited JSON-RPC 2.0 messages from stdin, forwards them to
 * FAIR_MCP_URL (default: https://mcp.fairappraisers.org/mcp), and writes
 * JSON-RPC responses as single-line JSON frames to stdout.
 */

const MCP_URL = process.env.FAIR_MCP_URL || "https://mcp.fairappraisers.org/mcp";
const USER_AGENT = "fair-appraisers-mcp-stdio/1.1.2";

let sessionId = null;
let buffer = "";
let queue = Promise.resolve();

function writeFrame(obj) {
  process.stdout.write(`${JSON.stringify(obj)}\n`);
}

function writeJsonRpcError(id, code, message) {
  writeFrame({
    jsonrpc: "2.0",
    id,
    error: { code, message },
  });
}

function emitParsedPayload(payload) {
  if (Array.isArray(payload)) {
    for (const item of payload) {
      if (item && typeof item === "object") {
        writeFrame(item);
      }
    }
    return;
  }
  if (payload && typeof payload === "object") {
    writeFrame(payload);
  }
}

function emitSseBody(text) {
  const lines = text.split(/\r?\n/);
  let dataLines = [];

  const flushEvent = () => {
    if (dataLines.length === 0) return;
    const raw = dataLines.join("\n").trim();
    dataLines = [];
    if (!raw || raw === "[DONE]") return;
    try {
      emitParsedPayload(JSON.parse(raw));
    } catch {
      // Ignore non-JSON SSE keepalive/comment payloads.
    }
  };

  for (const line of lines) {
    if (line === "") {
      flushEvent();
      continue;
    }
    if (line.startsWith(":")) continue;
    if (line.startsWith("data:")) {
      dataLines.push(line.slice(5).trimStart());
    }
  }
  flushEvent();
}

async function handleLine(line) {
  const trimmed = line.trim();
  if (!trimmed) return;

  let msg;
  try {
    msg = JSON.parse(trimmed);
  } catch (err) {
    writeJsonRpcError(null, -32700, `Parse error: ${err?.message || "Invalid JSON"}`);
    return;
  }

  const isNotification =
    msg &&
    typeof msg === "object" &&
    !Array.isArray(msg) &&
    typeof msg.method === "string" &&
    !Object.prototype.hasOwnProperty.call(msg, "id");

  const hasId =
    msg &&
    typeof msg === "object" &&
    !Array.isArray(msg) &&
    Object.prototype.hasOwnProperty.call(msg, "id") &&
    msg.id !== undefined;

  const headers = {
    "Content-Type": "application/json",
    Accept: "application/json, text/event-stream",
    "User-Agent": USER_AGENT,
  };
  if (sessionId) {
    headers["Mcp-Session-Id"] = sessionId;
  }

  let response;
  try {
    response = await fetch(MCP_URL, {
      method: "POST",
      headers,
      body: JSON.stringify(msg),
    });
  } catch (err) {
    if (hasId) {
      writeJsonRpcError(msg.id, -32603, `Upstream network error: ${err?.message || String(err)}`);
    }
    return;
  }

  const nextSessionId = response.headers.get("mcp-session-id");
  if (nextSessionId) {
    sessionId = nextSessionId;
  }

  if (isNotification) {
    // Drain body cleanly without emitting an invalid id-less frame to stdout.
    try {
      await response.text();
    } catch {
      // ignore
    }
    return;
  }

  const contentType = (response.headers.get("content-type") || "").toLowerCase();
  const bodyText = await response.text();

  if (!response.ok) {
    if (hasId) {
      let detail = `HTTP ${response.status}`;
      if (bodyText.trim()) {
        try {
          const parsed = JSON.parse(bodyText);
          if (parsed && parsed.jsonrpc === "2.0" && parsed.error) {
            writeFrame({ ...parsed, id: parsed.id ?? msg.id });
            return;
          }
          detail = parsed?.error?.message || parsed?.message || detail;
        } catch {
          detail = `${detail}: ${bodyText.trim().slice(0, 200)}`;
        }
      }
      writeJsonRpcError(msg.id, -32603, `Upstream MCP request failed (${detail})`);
    }
    return;
  }

  if (response.status === 202 || response.status === 204 || !bodyText.trim()) {
    return;
  }

  if (contentType.includes("text/event-stream")) {
    emitSseBody(bodyText);
    return;
  }

  if (contentType.includes("application/json")) {
    try {
      emitParsedPayload(JSON.parse(bodyText));
    } catch (err) {
      if (hasId) {
        writeJsonRpcError(msg.id, -32603, `Invalid JSON from upstream: ${err?.message || String(err)}`);
      }
    }
    return;
  }

  // Fallback: attempt JSON parsing if upstream omitted standard Content-Type.
  try {
    emitParsedPayload(JSON.parse(bodyText));
  } catch {
    if (hasId) {
      writeJsonRpcError(msg.id, -32603, `Unexpected upstream Content-Type: ${contentType || "unknown"}`);
    }
  }
}

function enqueueLine(line) {
  queue = queue.then(() => handleLine(line)).catch((err) => {
    process.stderr.write(`fair-appraisers-mcp fatal error: ${err?.stack || err}\n`);
  });
}

process.stdin.setEncoding("utf8");
process.stdin.on("data", (chunk) => {
  buffer += chunk;
  let newlineIndex;
  while ((newlineIndex = buffer.indexOf("\n")) !== -1) {
    const line = buffer.slice(0, newlineIndex);
    buffer = buffer.slice(newlineIndex + 1);
    enqueueLine(line);
  }
});

process.stdin.on("end", () => {
  if (buffer.trim()) {
    enqueueLine(buffer);
    buffer = "";
  }
  queue.catch((err) => {
    process.stderr.write(`fair-appraisers-mcp fatal error: ${err?.stack || err}\n`);
    process.exitCode = 1;
  });
});

process.stdin.on("error", (err) => {
  process.stderr.write(`fair-appraisers-mcp stdin error: ${err?.message || err}\n`);
  process.exitCode = 1;
});
